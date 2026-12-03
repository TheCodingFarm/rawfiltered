import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createCMSStore } from './lib/cms-store.js';
import { createRouter } from './lib/router.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USER_PORTAL_DIR = path.resolve(__dirname, '../UserPortal');
const USER_ASSETS_DIR = path.join(USER_PORTAL_DIR, 'src/assets');
const PORT = Number(process.env.ADMIN_PORT ?? 4789);

const store = createCMSStore(path.join(__dirname, 'data', 'cms.json'));
let previewProcess = null;

const routes = createRouter({
  store,
  userAssetsDir: USER_ASSETS_DIR,
  userPortalDir: USER_PORTAL_DIR,
  getPreviewProcess: () => previewProcess,
  setPreviewProcess: (proc) => {
    previewProcess = proc;
  },
});

const server = http.createServer(async (req, res) => {
  try {
    await routes.handle(req, res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: err.message }));
  }
});

server.listen(PORT, () => {
  console.log(`Raw Filtered Admin Portal → http://localhost:${PORT}`);
  console.log(`User Portal assets path: ${USER_ASSETS_DIR}`);
  if (!fs.existsSync(USER_ASSETS_DIR)) {
    console.warn('Warning: assets directory missing — create stories via CMS after first sync.');
  }
});