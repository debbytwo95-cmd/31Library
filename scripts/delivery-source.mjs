import fs from 'node:fs/promises';
import path from 'node:path';

// Delivery reads component sources with fetch(). Vite's dev server answers such a
// request for CSS, TSX and other compiled types with a JavaScript module, and appends
// an inline source map to plain scripts, so documents exported during `npm run dev`
// carried module code instead of the files. Requests marked by assets/delivery.js get
// the file itself, byte for byte, exactly as static hosting of the build serves it.
export const sourceMarker = 'library-source';

const directories = new Set(['assets', 'single-web']);
const excluded = new Set(['node_modules', 'verification']);
const types = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.ts': 'text/plain; charset=utf-8', '.tsx': 'text/plain; charset=utf-8',
};

export function deliverySourceMiddleware({ root }) {
  const base = path.resolve(root);
  return async (request, response, next) => {
    if (!['GET', 'HEAD'].includes(request.method)) return next();
    let url;
    try { url = new URL(request.url, 'http://localhost'); } catch { return next(); }
    if (url.searchParams.get(sourceMarker) !== 'raw') return next();
    function reply(status, headers = {}, body) {
      response.writeHead(status, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
      response.end(request.method === 'HEAD' ? undefined : body);
    }
    try {
      const parts = decodeURIComponent(url.pathname).split('/').filter(Boolean);
      const file = path.resolve(base, ...parts);
      const inside = path.relative(base, file);
      // Only the directories the build copies for delivery; never dotfiles or dependencies.
      if (!directories.has(parts[0]) || parts.some(part => part.startsWith('.') || excluded.has(part) || /[\\:]/.test(part))
        || inside.startsWith('..') || path.isAbsolute(inside)) return reply(404);
      if (!(await fs.stat(file)).isFile()) return reply(404);
      const data = await fs.readFile(file);
      reply(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': data.length }, data);
    } catch { if (!response.headersSent) reply(404); }
  };
}
