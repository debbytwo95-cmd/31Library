import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deliverySourceMiddleware, sourceMarker } from './delivery-source.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const component = 'single-web/components/background/sequin-orrery-studio/component.css';

async function serve(handler) {
  const server = http.createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { origin: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(resolve => server.close(resolve)) };
}

test('marked delivery reads receive the file itself; everything else is left to the dev server', async () => {
  const middleware = deliverySourceMiddleware({ root });
  const server = await serve((req, res) => middleware(req, res, () => { res.writeHead(299); res.end('next'); }));
  const get = (pathname, query = `?${sourceMarker}=raw&library-build=test`, options) => fetch(server.origin + '/' + pathname + query, options);
  try {
    const css = await get(component);
    assert.equal(css.status, 200);
    assert.equal(css.headers.get('content-type'), 'text/css; charset=utf-8');
    assert.equal(css.headers.get('cache-control'), 'no-store');
    assert.deepEqual(Buffer.from(await css.arrayBuffer()), await fs.readFile(path.join(root, component)), 'byte for byte');
    const font = await get('assets/fonts/inter-600.ttf');
    assert.deepEqual(Buffer.from(await font.arrayBuffer()), await fs.readFile(path.join(root, 'assets/fonts/inter-600.ttf')), 'binary resources stay intact');
    const head = await get(component, undefined, { method: 'HEAD' });
    assert.equal(head.status, 200); assert.equal(await head.text(), '');

    assert.equal((await get(component, '')).status, 299, 'unmarked requests keep their normal handling');
    assert.equal((await get(component, `?${sourceMarker}=other`)).status, 299);
    assert.equal((await get(component, undefined, { method: 'POST' })).status, 299);

    for (const pathname of ['package.json', 'vite.config.js', 'scripts/check.mjs', '.git/config', 'assets/.hidden', 'assets/missing.css',
      'assets/%2e%2e/package.json', 'assets/..%5Cpackage.json', 'single-web/%2e%2e/%2e%2e/secret.txt', 'node_modules/vue/package.json', 'assets/node_modules/x.js', 'assets/fonts', 'assets/%E0%A4%A']) {
      assert.equal((await get(pathname)).status, 404, pathname);
    }
  } finally { await server.close(); }
});

test('the real dev server no longer returns a compiled module for a delivery CSS read', async () => {
  const { createServer } = await import('vite');
  // An isolated cache keeps this from invalidating a dev server that is already running.
  const cacheDir = await fs.mkdtemp(path.join(os.tmpdir(), '31library-vite-'));
  const vite = await createServer({
    root, configFile: path.join(root, 'vite.config.js'), cacheDir, logLevel: 'silent', appType: 'custom',
    server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] },
  });
  const server = await serve(vite.middlewares);
  try {
    const source = await fs.readFile(path.join(root, component), 'utf8');
    const compiled = await (await fetch(`${server.origin}/${component}?library-build=test`)).text();
    assert.match(compiled, /__vite__css|createHotContext/, 'reproduces the defect: a plain fetch receives module code');
    const delivered = await (await fetch(`${server.origin}/${component}?${sourceMarker}=raw&library-build=test`)).text();
    assert.equal(delivered, source);
    assert.doesNotMatch(delivered, /__vite__|import\.meta/);
  } finally {
    await server.close(); await vite.close();
    await fs.rm(cacheDir, { recursive: true, force: true });
  }
});
