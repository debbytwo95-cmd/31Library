import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const endpoint = '/__31library/file-clipboard';
const maxBytes = 64 * 1024 * 1024;
const powershell = `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Windows.Forms
$files = New-Object System.Collections.Specialized.StringCollection
[void]$files.Add($env:LIBRARY_CLIPBOARD_FILE)
[System.Windows.Forms.Clipboard]::SetFileDropList($files)
if (-not [System.Windows.Forms.Clipboard]::ContainsFileDropList()) { throw 'File clipboard unavailable' }
`;

export async function copyDocumentFile({ filename, content }) {
  if (process.platform !== 'win32') throw new Error('Windows file clipboard required');
  if (!/^[a-z][a-z0-9-]{0,159}\.md$/.test(filename) || typeof content !== 'string' || !content || Buffer.byteLength(content) > maxBytes) throw new Error('Invalid code document');
  // Each copy keeps its own file alive for a later paste. Never execute document content.
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), '31library-code-'));
  const file = path.join(directory, filename);
  await fs.writeFile(file, content, 'utf8');
  await execute('powershell.exe', ['-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', Buffer.from(powershell, 'utf16le').toString('base64')], {
    windowsHide: true, timeout: 15000, env: { ...process.env, LIBRARY_CLIPBOARD_FILE: file },
  });
  return file;
}

function localRequest(request) {
  const peer = request.socket.remoteAddress;
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer)) return false;
  try {
    const host = new URL('http://' + request.headers.host);
    return ['127.0.0.1', 'localhost', '[::1]'].includes(host.hostname);
  } catch { return false; }
}

export function fileClipboardMiddleware({ token, copy = copyDocumentFile }) {
  let pending = false;
  return async (request, response, next) => {
    if (request.url?.split('?')[0] !== endpoint) return next();
    function reply(status, body) {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(JSON.stringify(body));
    }
    const origin = request.headers.origin;
    const sameOrigin = origin === 'http://' + request.headers.host || origin === 'https://' + request.headers.host;
    if (!localRequest(request) || !sameOrigin || request.headers['x-library-clipboard'] !== token) return reply(403, { error: 'Local page required' });
    if (request.method !== 'POST') return reply(405, { error: 'POST required' });
    if (!request.headers['content-type']?.startsWith('application/json')) return reply(415, { error: 'JSON required' });
    if (pending) return reply(409, { error: 'Clipboard busy' });
    pending = true;
    try {
      const chunks = []; let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > maxBytes) { reply(413, { error: 'Document too large' }); return; }
        chunks.push(chunk);
      }
      let data;
      try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return reply(400, { error: 'Invalid JSON' }); }
      if (!data || !/^[a-z][a-z0-9-]{0,159}\.md$/.test(data.filename) || typeof data.content !== 'string' || !data.content) return reply(400, { error: 'Invalid code document' });
      await copy({ filename: data.filename, content: data.content });
      reply(200, { copied: true });
    } catch { if (!response.writableEnded) reply(500, { error: 'File clipboard unavailable' }); }
    finally { pending = false; }
  };
}

export function fileClipboardPlugin() {
  const token = randomBytes(32).toString('hex');
  const attrs = { name: 'library-file-clipboard', content: endpoint, 'data-token': token };
  const meta = `<meta name="${attrs.name}" content="${endpoint}" data-token="${token}">`;
  let config;
  return {
    name: 'library-file-clipboard',
    configResolved(value) { config = value; },
    transformIndexHtml(html, context) {
      if (process.platform === 'win32' && context.server) return [{ tag: 'meta', attrs, injectTo: 'head' }];
    },
    configureServer(server) {
      if (process.platform === 'win32') server.middlewares.use(fileClipboardMiddleware({ token }));
    },
    configurePreviewServer(server) {
      if (process.platform !== 'win32') return;
      server.middlewares.use(fileClipboardMiddleware({ token }));
      // Preview serves the unchanged build with a local-only capability marker.
      // Deployed HTML contains no token, endpoint or dependency on a local helper.
      server.middlewares.use(async (request, response, next) => {
        if (!['GET', 'HEAD'].includes(request.method) || !localRequest(request)) return next();
        try {
          let relative = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
          const base = config.base.startsWith('/') ? config.base : '/';
          if (!relative.startsWith(base)) return next();
          relative = relative.slice(base.length);
          if (relative.endsWith('/') || !relative) relative += 'index.html';
          if (!relative.endsWith('.html')) return next();
          const outDir = path.resolve(config.root, config.build.outDir);
          const file = path.resolve(outDir, relative);
          const inside = path.relative(outDir, file);
          if (inside.startsWith('..') || path.isAbsolute(inside)) return next();
          const html = await fs.readFile(file, 'utf8');
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          response.end(request.method === 'HEAD' ? undefined : html.replace('</head>', meta + '</head>'));
        } catch { next(); }
      });
    },
  };
}
