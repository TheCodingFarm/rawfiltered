import fs from 'node:fs';
import path from 'node:path';

/**
 * File-backed CMS store (Lowdb-style JSON).
 * Swap to better-sqlite3 when optional dependency is installed.
 */
export function createCMSStore(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(
      filePath,
      JSON.stringify(
        {
          version: 1,
          drafts: [],
          publishLog: [],
          backups: [],
        },
        null,
        2
      )
    );
  }

  function read() {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  }

  function write(data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  return {
    path: filePath,
    read,
    write,
    backup() {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(path.dirname(filePath), `cms-backup-${stamp}.json`);
      fs.copyFileSync(filePath, backupPath);
      const data = read();
      data.backups.push({ file: backupPath, at: new Date().toISOString() });
      write(data);
      return backupPath;
    },
    appendDraft(draft) {
      const data = read();
      data.drafts.push({ ...draft, id: `draft-${Date.now()}`, createdAt: new Date().toISOString() });
      write(data);
      return data.drafts.at(-1);
    },
  };
}