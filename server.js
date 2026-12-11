import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Prevent exposing server/project metadata files as static assets
const blockedPaths = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/supabase.sql',
  '/README.md',
]);

app.use((req, res, next) => {
  if (
    blockedPaths.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/.')
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

// Redirect /admin and /admin/ to /admin.html so relative asset links resolve from root
app.get(['/admin', '/admin/'], (_req, res) => {
  res.redirect('/admin.html');
});

app.use(express.static(__dirname, { index: 'index.html' }));

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
