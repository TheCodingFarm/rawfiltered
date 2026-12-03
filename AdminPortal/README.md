# Raw Filtered Admin Portal

Node.js local CMS for non-technical editors on **Windows 10**.

## Run

```bash
cd AdminPortal
npm start
```

Open `http://localhost:4789`.

## Features (v0.1)

- JSON file CMS store under `data/cms.json` with one-click backup
- Read/list `../UserPortal/src/assets`
- Start/stop User Portal preview (`npm run dev` in UserPortal)
- Build User Portal for Cloudflare Pages (`npm run build`)

## Next steps

- GUI forms for stories, indexes, and trending sync from Firebase RTDB
- Wrangler-based one-click publish
- Optional `better-sqlite3` when native build tools are available on Windows