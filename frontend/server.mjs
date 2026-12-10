import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, 'dist');
const port = Number(process.env.PORT) || 4173;
const host = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

const serveFile = async (res, filePath, isHtml = false, headOnly = false) => {
  const data = await fs.readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Content-Length': String(data.length),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=31536000, immutable',
  };
  res.writeHead(200, headers);
  res.end(headOnly ? undefined : data);
};

const server = http.createServer(async (req, res) => {
  try {
    const headOnly = req.method === 'HEAD';
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    let decodedPath = '/';
    try {
      decodedPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      decodedPath = '/';
    }
    const relativePath = decodedPath.replace(/^\/+/, '');
    const candidatePath = path.resolve(distDir, relativePath || 'index.html');

    if (candidatePath.startsWith(distDir + path.sep)) {
      try {
        const stat = await fs.stat(candidatePath);
        if (stat.isFile()) {
          await serveFile(res, candidatePath, path.extname(candidatePath).toLowerCase() === '.html', headOnly);
          return;
        }
      } catch {
        // Fallback to index.html for SPA routes
      }
    }

    await serveFile(res, path.join(distDir, 'index.html'), true, headOnly);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(err?.message || 'Internal Server Error');
  }
});

server.listen(port, host, () => {
  console.log(`Frontend server listening on http://${host}:${port}`);
});
