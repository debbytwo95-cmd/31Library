/* Run npm run build first; this serves only real build files under a repository subpath. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..'), dist = path.join(root, 'dist');
const output = path.join(root, 'output/stage-fullscreen');
const report = { checks: [], errors: [], badResponses: [] };
const pass = value => { report.checks.push(value); console.log('PASS:', value); };
let browser, server;

async function main() {
  await fs.mkdir(output, { recursive: true });
  const window = {};
  vm.runInNewContext(await fs.readFile(path.join(root, 'assets/catalog-data.js'), 'utf8'), { window });
  const entries = window.LibraryCatalog.filter(item => item.category === 'background');
  const prefix = '/31Library/';
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
  server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (!url.pathname.startsWith(prefix)) throw new Error('Unknown prefix');
      const file = path.resolve(dist, decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html');
      if (!file.startsWith(dist + path.sep)) throw new Error('Outside build');
      const data = await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
      response.end(data);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + prefix;
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    for (const api of [CanvasRenderingContext2D, WebGLRenderingContext, WebGL2RenderingContext]) {
      for (const name of ['fillText', 'drawImage', 'drawArrays', 'drawElements']) {
        const original = api.prototype[name];
        if (original) api.prototype[name] = function(...args) {
          this.canvas.dataset.fullscreenDraws = String(Number(this.canvas.dataset.fullscreenDraws || 0) + 1);
          return original.apply(this, args);
        };
      }
    }
  });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
  const ready = async url => { await page.goto(url); await page.locator('body[data-library-ready="true"]').waitFor(); await page.evaluate(() => document.fonts.ready); };
  const expanded = () => page.waitForFunction(() => document.getElementById('preview-panel').hasAttribute('data-stage-fullscreen'));
  const collapsed = () => page.waitForFunction(() => !document.fullscreenElement && !document.getElementById('preview-panel').hasAttribute('data-stage-fullscreen'));
  async function fillsViewport() {
    try { await page.waitForFunction(() => {
      const stage = document.getElementById('preview-panel').getBoundingClientRect();
      const effect = document.querySelector('#preview-panel > .field > *').getBoundingClientRect();
      return Math.abs(stage.width - innerWidth) < 2 && Math.abs(stage.height - innerHeight) < 2 && Math.abs(effect.width - innerWidth) < 2 && Math.abs(effect.height - innerHeight) < 2;
    }, null, { timeout: 5000 }); } catch (error) {
      console.log(await page.evaluate(() => ({ fullscreen: document.fullscreenElement?.id, viewport: [innerWidth, innerHeight], boxes: ['#preview-panel', '#preview-panel > .field', '#preview-panel > .field > *'].map(selector => { const node = document.querySelector(selector), rect = node.getBoundingClientRect(), style = getComputedStyle(node); return { selector, width: rect.width, height: rect.height, cssHeight: style.height, flex: style.flex, padding: style.padding, aspect: style.aspectRatio }; }) })));
      await page.screenshot({ path: path.join(output, 'size-failure.png') });
      throw error;
    }
  }
  for (const item of entries) {
    await ready(base + 'single-web/components/index.html?category=background&q=' + encodeURIComponent(item.title.split(' · ')[0]));
    const card = page.locator('[data-project="' + item.id + '"]');
    await card.scrollIntoViewIfNeeded();
    const frame = page.frameLocator('[data-project="' + item.id + '"] iframe');
    await frame.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await frame.locator('.stage-fullscreen').count(), 0, item.id + ': no cover control');
    await card.locator('.card-info').click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    const button = page.locator('.stage-fullscreen'), stage = page.locator('#preview-panel');
    assert.equal(await button.count(), 1);
    await button.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const placement = await button.evaluate(node => {
      const b = node.getBoundingClientRect(), s = node.closest('.stage').getBoundingClientRect();
      const theme = node.closest('.stage').querySelector('.stage-themes')?.getBoundingClientRect();
      return { width: b.width, height: b.height, left: b.left - s.left, top: b.top - s.top, themeOffset: theme ? b.top - theme.top : 0, mask: getComputedStyle(node, '::before').maskImage };
    });
    assert.equal(placement.width, 40); assert.equal(placement.height, 40);
    assert.ok(Math.abs(placement.left - 20) < 1 && Math.abs(placement.top - 20) < 1 && Math.abs(placement.themeOffset) < 1, JSON.stringify(placement));
    assert.notEqual(placement.mask, 'none');
    const range = page.locator('.settings input[type=range]').first();
    await range.evaluate(node => { node.value = String((Number(node.min) + Number(node.max)) / 2); node.dispatchEvent(new Event('input', { bubbles: true })); });
    const value = await range.inputValue();
    await page.evaluate(() => { window.fullscreenOriginalEffect = document.querySelector('#preview-panel > .field > *').libraryComponent; });
    if (item.id === 'sequin-orrery-studio') await stage.screenshot({ path: path.join(output, 'orrery-normal.png') });
    await button.click(); await expanded(); await fillsViewport();
    assert.equal(await page.evaluate(() => document.fullscreenElement?.id), 'preview-panel', item.id + ': native fullscreen');
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    const effect = page.locator('#preview-panel > .field > *'), canvas = effect.locator('canvas').first();
    const draws = Number(await canvas.getAttribute('data-fullscreen-draws'));
    const box = await effect.boundingBox();
    await page.mouse.move(box.width * .52, box.height * .65);
    await page.mouse.down(); await page.mouse.move(box.width * .7, box.height * .6, { steps: 8 });
    await page.waitForTimeout(180); await page.mouse.up();
    assert.ok(Number(await canvas.getAttribute('data-fullscreen-draws')) > draws, item.id + ': actual rendering responds while fullscreen');
    if (['sequin-orrery-studio', 'light-bloom-studio', 'data-pixel-arc-studio'].includes(item.id)) assert.equal(await effect.getAttribute('data-motion'), 'active');
    await button.hover();
    if (item.id === 'sequin-orrery-studio') await stage.screenshot({ path: path.join(output, 'orrery-fullscreen.png') });
    await button.click(); await collapsed();
    assert.equal(await range.inputValue(), value, item.id + ': parameter retained');
    assert.equal(await page.evaluate(() => document.querySelector('#preview-panel > .field > *').libraryComponent === window.fullscreenOriginalEffect), true, item.id + ': same effect instance');
    assert.equal(await button.evaluate(node => node === document.activeElement), true, item.id + ': focus restored');
    await button.click(); await expanded(); await page.keyboard.press('Escape'); await collapsed();
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.getElementById('source-code').textContent.length > 100);
    assert.ok(!(await page.locator('#source-code').textContent()).includes('stage-fullscreen'), item.id + ': toolbar excluded from export');
    pass(item.id + ': index/cover, 40px/20px alignment, native enter/exit/Esc, canvas resize/real input, state/focus and isolated export');
  }
  const orrery = entries.find(item => item.id === 'sequin-orrery-studio');
  await ready(new URL(orrery.href, base).href);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.getElementById('preview-panel').requestFullscreen = async () => { throw new Error('Fullscreen unavailable'); }; });
  const overflow = await page.evaluate(() => [document.documentElement.style.overflow, document.body.style.overflow]);
  await page.locator('.stage-fullscreen').click(); await expanded(); await fillsViewport();
  assert.equal(await page.locator('#preview-panel').getAttribute('data-stage-fullscreen'), 'fallback');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); assert.ok(await page.evaluate(() => document.getElementById('preview-panel').contains(document.activeElement))); }
  await page.keyboard.press('Escape'); await collapsed();
  assert.deepEqual(await page.evaluate(() => [document.documentElement.style.overflow, document.body.style.overflow]), overflow);
  await page.locator('.stage-fullscreen').click(); await expanded();
  await page.evaluate(() => document.body.__vue_app__.unmount());
  assert.deepEqual(await page.evaluate(() => [document.documentElement.style.overflow, document.body.style.overflow]), overflow);
  pass('mobile fallback fills viewport; Tab stays inside, Esc and unmount restore scrolling');
  await ready(base + 'single-web/components/button/magnetic-button-studio/index.html');
  assert.equal(await page.locator('.stage-fullscreen').count(), 0);
  assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
  pass('other categories unchanged; no page errors or missing resources');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});
