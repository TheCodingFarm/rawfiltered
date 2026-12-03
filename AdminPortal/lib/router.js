import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const UI_HTML = fs.readFileSync(
  new URL('../public/index.html', import.meta.url),
  'utf-8'
);

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function runCommand(cwd, command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, shell: true, stdio: 'inherit' });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited ${code}`))));
  });
}

export function createRouter(ctx) {
  return {
    async handle(req, res) {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const { pathname } = url;

      if (req.method === 'GET' && pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(UI_HTML);
        return;
      }

      if (req.method === 'GET' && pathname === '/api/health') {
        json(res, 200, { ok: true, assets: fs.existsSync(ctx.userAssetsDir) });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/assets/list') {
        const rel = url.searchParams.get('path') ?? '';
        const target = path.join(ctx.userAssetsDir, rel);
        if (!target.startsWith(ctx.userAssetsDir)) {
          json(res, 400, { error: 'Invalid path' });
          return;
        }
        const entries = fs.existsSync(target)
          ? fs.readdirSync(target, { withFileTypes: true }).map((d) => ({
              name: d.name,
              dir: d.isDirectory(),
            }))
          : [];
        json(res, 200, { path: rel, entries });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/preview/start') {
        if (ctx.getPreviewProcess()) {
          json(res, 200, { status: 'already-running' });
          return;
        }
        const child = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173'], {
          cwd: ctx.userPortalDir,
          shell: true,
          stdio: 'inherit',
        });
        ctx.setPreviewProcess(child);
        child.on('exit', () => ctx.setPreviewProcess(null));
        json(res, 200, { status: 'started', url: 'http://127.0.0.1:5173' });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/preview/stop') {
        const proc = ctx.getPreviewProcess();
        if (proc) proc.kill();
        ctx.setPreviewProcess(null);
        json(res, 200, { status: 'stopped' });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/publish') {
        ctx.store.backup();
        await runCommand(ctx.userPortalDir, 'npm', ['run', 'build']);
        json(res, 200, {
          status: 'built',
          dist: path.join(ctx.userPortalDir, 'dist'),
          note: 'Configure CLOUDFLARE_API_TOKEN and CLOUDFLARE_PAGES_PROJECT in .env for automatic wrangler deploy.',
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/cms/backup') {
        const backupPath = ctx.store.backup();
        json(res, 200, { status: 'backed-up', path: backupPath });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/cms/draft') {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
        const draft = ctx.store.appendDraft(body);
        json(res, 201, draft);
        return;
      }

      json(res, 404, { error: 'Not found' });
    },
  };
}