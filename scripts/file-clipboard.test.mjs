import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { fileClipboardMiddleware, copyDocumentFile, fileClipboardPlugin } from './file-clipboard.mjs';

test('only authenticated same-origin local requests may copy a Markdown attachment', async () => {
  const copied = [], middleware = fileClipboardMiddleware({ token: 'test-secret', copy: async document => copied.push(document) });
  const server = http.createServer((req, res) => middleware(req, res, () => { res.writeHead(404); res.end(); }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const headers = { Origin: origin, 'Content-Type': 'application/json', 'X-Library-Clipboard': 'test-secret' };
  const document = { filename: 'example-component.md', content: '# 当前参数\n\n```html\n<script>const a = `$(never execute)`;</script>\n```' };
  async function request(body = document, changes = {}, method = 'POST') {
    return fetch(origin + '/__31library/file-clipboard', { method, headers: { ...headers, ...changes }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) });
  }
  try {
    assert.equal((await request(document, { Origin: 'https://malicious.example' })).status, 403);
    assert.equal((await request(document, { Origin: '' })).status, 403);
    assert.equal((await request(document, { 'X-Library-Clipboard': 'old-token' })).status, 403);
    assert.equal((await request(document, {}, 'GET')).status, 405);
    assert.equal((await request(document, { 'Content-Type': 'text/plain' })).status, 415);
    assert.equal((await request('{ invalid json')).status, 400);
    for (const filename of ['../escape.md', 'C:\\unsafe.md', 'effect.ps1', 'foo.md.exe', '', null]) {
      assert.equal((await request({ ...document, filename })).status, 400, String(filename));
    }
    assert.equal((await request({ ...document, content: '' })).status, 400);
    assert.equal((await request(null)).status, 400);
    assert.equal(copied.length, 0, 'rejected requests never touch the system clipboard');
    const response = await request();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { copied: true });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.deepEqual(copied, [document], 'code remains inert data');
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('clipboard failures never report success and the next request can retry', async () => {
  let calls = 0;
  const middleware = fileClipboardMiddleware({ token: 't', copy: async () => { if (++calls === 1) throw new Error('Clipboard locked'); } });
  const server = http.createServer((req, res) => middleware(req, res, () => res.end()));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const request = () => fetch(origin + '/__31library/file-clipboard', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Library-Clipboard': 't' }, body: JSON.stringify({ filename: 'example.md', content: 'example' }) });
  try {
    const failed = await request();
    assert.equal(failed.status, 500); assert.equal((await failed.json()).copied, undefined);
    assert.equal((await request()).status, 200);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('production HTML never contains a local clipboard token', () => {
  const plugin = fileClipboardPlugin();
  assert.equal(plugin.transformIndexHtml('<html></html>', {}), undefined);
});

test('native copy rejects filenames that could escape the temporary document directory', async () => {
  if (process.platform !== 'win32') return;
  for (const filename of ['../file.md', 'file.ps1', 'C:\\file.md']) {
    await assert.rejects(copyDocumentFile({ filename, content: 'inert code' }), /Invalid code document/);
  }
});
