const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const output = path.join(root, 'output/vue-migration');
const report = { checks: [], errors: [], badResponses: [], downloads: [] };
const pass = value => { report.checks.push(value); console.log('PASS:', value); };
const prefixes = ['/31Library/', '/another-repository/'];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
let browser, server;

async function main() {
  await fs.mkdir(output, { recursive: true });
  const window = {};
  vm.runInNewContext(await fs.readFile(path.join(root, 'assets/catalog-data.js'), 'utf8'), { window });
  const entries = window.LibraryCatalog;
  // Serve only real build files; deliberately provide no SPA/index fallback.
  server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      const prefix = prefixes.find(value => url.pathname.startsWith(value));
      if (!prefix) { response.writeHead(404); response.end(); return; }
      const relative = decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html';
      const file = path.resolve(dist, relative);
      if (!file.startsWith(dist + path.sep)) { response.writeHead(403); response.end(); return; }
      const data = await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(data);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const base = origin + prefixes[0];
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push({ url: page.url(), message: error.message }));
  page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
  async function ready(url) {
    const response = await page.goto(url);
    assert.equal(response.status(), 200, url);
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await page.locator('body[data-library-error]').count(), 0, url);
    assert.equal(await page.locator('.library-header').count(), 1, url);
    assert.equal(await page.locator('.library-footer').count(), 1, url);
  }
  for (const entry of ['index.html', 'single-web/components/index.html']) {
    await ready(base + entry);
    await page.locator('[data-category="gallery"]').click();
    await page.locator('#search').fill('Fan Gallery');
    await page.locator('[data-filter="hover"]').click();
    assert.equal(await page.locator('.card').count(), 1);
    const card = page.locator('[data-project="fan-gallery-studio"]');
    const cover = page.frameLocator('[data-project="fan-gallery-studio"] iframe');
    await cover.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await cover.locator('.library-header').isVisible(), false);
    assert.equal(await cover.locator('.stage-top').isVisible(), false);
    await card.locator('.card-info').click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    await page.locator('.breadcrumbs a').first().click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await page.locator('#search').inputValue(), 'Fan Gallery');
    assert.equal(new URL(page.url()).searchParams.get('filter'), 'hover');
    assert.equal(await page.locator('.card').count(), 1);
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('#search').evaluate(node => node === document.activeElement), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#search').inputValue(), '');
    await page.locator('.library-nav-item').filter({ hasText: '实验室' }).click();
    assert.equal(await page.locator('.card').count(), entries.filter(item => item.section === 'lab').length);
    await page.locator('.library-nav-item').filter({ hasText: '区块' }).click();
    assert.equal(await page.locator('.empty').count(), 1);
    await page.locator('.library-nav-item').filter({ hasText: '组件' }).click();
    assert.equal(await page.locator('h1').textContent(), '按钮');
    pass(entry + ': categories, search, filters, cover, detail/return, keyboard and sections');
  }
  await ready(base);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, 'catalog-desktop.png'), fullPage: true });
  for (const item of entries) {
    await ready(new URL(item.href, base).href);
    await page.locator('#preview-panel').waitFor({ state: 'visible' });
    const dark = page.locator('[data-stage-theme="dark"]');
    if (await dark.count()) await dark.click();
    const range = page.locator('.settings input[type="range"]').first();
    let changed;
    if (await range.count()) {
      changed = await range.evaluate(node => {
        const min = Number(node.min), max = Number(node.max), step = Number(node.step) || 1;
        const next = Math.min(max, min + Math.round((max - min) * 0.7 / step) * step);
        node.value = String(next); node.dispatchEvent(new Event('input', { bubbles: true }));
        return node.value;
      });
    }
    await page.locator('#preview-tab').focus();
    await page.keyboard.press('ArrowRight');
    await page.locator('#code-panel').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.getElementById('source-code').textContent.length > 100);
    const source = await page.locator('#source-code').textContent();
    assert.ok(!source.includes('资源读取失败'), item.id);
    assert.ok(!source.includes('class="library-header"'), item.id);
    if (changed) assert.ok(source.includes(changed), item.id + ': current range value in exported code');
    if (await page.locator('#reset').count()) {
      await page.locator('#reset').click();
      assert.equal(await page.locator('#code-panel').isVisible(), true, item.id + ': reset preserves tab');
      if (await dark.count()) assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'dark', item.id + ': reset preserves theme');
    }
    await page.locator('#copy-code').click();
    await page.waitForFunction(() => document.querySelector('.delivery-status')?.dataset.state === 'success');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(copied.includes('<!-- HTML'), item.id + ': copied component code');
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).length > 100, item.id + ': prompt');
    const downloadEvent = page.waitForEvent('download');
    await page.locator('#download').click();
    const download = await downloadEvent;
    assert.equal(await download.failure(), null, item.id);
    const file = await fs.readFile(await download.path());
    assert.ok(file.length > 100, item.id + ': downloaded example');
    report.downloads.push({ id: item.id, filename: download.suggestedFilename(), bytes: file.length });
    await page.locator('#code-tab').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#preview-panel').isVisible(), true);
    // Full-page deep links must survive an ordinary refresh.
    await page.reload();
    await page.locator('body[data-library-ready="true"]').waitFor();
    pass(item.id + ': direct URL, parameter/code, tabs, theme/reset, copy/prompt, download and refresh');
  }
  const magnetic = entries.find(item => item.id === 'magnetic-button-studio');
  await ready(new URL(magnetic.href, base).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, 'studio-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(output, 'studio-mobile.png'), fullPage: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile studio has no horizontal overflow');
  await ready(base);
  await page.screenshot({ path: path.join(output, 'catalog-mobile.png'), fullPage: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile catalog has no horizontal overflow');
  pass('desktop/mobile layouts and shared alignment');
  // Relative build URLs also work under an unrelated repository name.
  const otherBase = origin + prefixes[1];
  await ready(otherBase + 'single-web/components/index.html');
  const link = page.locator('[data-project="magnetic-button-studio"] .card-info');
  assert.ok((await link.getAttribute('href')).startsWith(otherBase));
  await link.click();
  await page.locator('body[data-library-ready="true"]').waitFor();
  assert.ok(page.url().startsWith(otherBase));
  pass('portable repository subpath without root-relative assets or SPA fallback');
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.badResponses, []);
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});
