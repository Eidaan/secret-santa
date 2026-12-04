// Local / traditional single-process entry: serves the API + the built SPA on one port.
// (Serverless deploys use api/index.js instead — see vercel.json.)
import './env.js';
import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import app, { ensureAdmin, startupInfo } from './app.js';
import { load } from './store.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4190;
const WEB_DIST = join(__dirname, '..', 'web', 'dist');

if (existsSync(WEB_DIST)) {
  app.use(express.static(WEB_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(join(WEB_DIST, 'index.html'));
  });
}

await load();
await ensureAdmin();

app.listen(PORT, () => {
  const info = startupInfo();
  console.log(`\n🎄 Dimexon Secret Santa on http://localhost:${PORT}  (store: ${info.backend})`);
  if (info.adminCode) console.log(`   🔑 Admin login code: ${info.adminCode}`);
  if (!existsSync(WEB_DIST)) console.log('   (web not built yet — run "npm run build:web")');
  console.log('');
});
