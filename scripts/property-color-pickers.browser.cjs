/* Build first. Parameter colors reuse the collected Color Picker rather than an OS dialog. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..'), dist = path.join(root, 'dist'), output = path.join(root, 'output/property-color-pickers');
const report = { checks: [], errors: [], badResponses: [] };
const pass = value => { report.checks.push(value); console.log('PASS:', value); };
let browser, server;

async function main() {
  await fs.mkdir(output, { recursive: true });
  const window = {};
  vm.runInNewContext(await fs.readFile(path.join(root, 'assets/catalog-data.js'), 'utf8'), { window });
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
  server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (!url.pathname.startsWith('/31Library/')) throw Error('Unknown path');
      const file = path.resolve(dist, decodeURIComponent(url.pathname.slice('/31Library/'.length)) || 'index.html');
      if (!file.startsWith(dist + path.sep)) throw Error('Outside build');
      const data = await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); response.end(data);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/31Library/';
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
  const ready = async url => { await page.goto(url); await page.locator('body[data-library-ready="true"]').waitFor(); };
  const popup = page.locator('.library-property-picker .cp-panel');
  const closed = () => page.waitForFunction(() => !document.querySelector('.library-property-picker:popover-open'));
  const panelReady = () => page.waitForFunction(() => {
    const panel = document.querySelector('.library-property-picker .cp-panel');
    if (!panel) return false;
    const clip = getComputedStyle(panel).clipPath.split('round')[0];
    const edges = [...clip.matchAll(/([\d.]+)px/g)].map(match => Number(match[1]));
    return Number(getComputedStyle(panel.querySelector('.cp-body')).opacity) > .99 && edges.every(value => value < 1);
  });
  async function setColor(value) {
    await popup.locator('.cp-input').fill(value); await popup.locator('.cp-input').press('Enter');
  }
  const colorPages = [];
  for (const item of window.LibraryCatalog) {
    await ready(new URL(item.href, base).href);
    const count = await page.locator('.settings input[type=color]').count();
    if (!count) continue;
    colorPages.push(item);
    assert.equal(await page.locator('.library-property-color-trigger').count(), count, item.id + ': every field enhanced');
    const trigger = page.locator('.library-property-color-trigger:visible').first();
    const row = trigger.locator('..');
    const control = row.locator('input[type=color]'), hex = row.locator('.library-property-hex');
    const original = await control.inputValue();
    await trigger.click(); await popup.waitFor({ state: 'visible' });
    const before = await popup.evaluate(node => getComputedStyle(node).clipPath);
    await page.waitForTimeout(650);
    const after = await popup.evaluate(node => getComputedStyle(node).clipPath);
    assert.notEqual(before, after, item.id + ': actual panel expansion');
    assert.equal(await popup.locator('.cp-alpha').isVisible(), false, item.id + ': opaque parameter');
    await setColor('#2468AC');
    assert.equal(await control.inputValue(), '#2468ac'); assert.equal(await hex.inputValue(), '#2468AC');
    await popup.locator('.cp-format').click();
    assert.match(await popup.locator('.cp-input').inputValue(), /^rgb\(/);
    await page.keyboard.press('Escape'); await closed();
    assert.equal(await trigger.evaluate(node => node === document.activeElement), true, item.id + ': focus restored');
    await hex.fill('#bad'); assert.equal(await control.inputValue(), '#2468ac', item.id + ': invalid draft preserved');
    await hex.press('Tab'); assert.equal(await hex.inputValue(), '#2468AC');
    await hex.fill('#13579B'); await hex.press('Tab'); assert.equal(await control.inputValue(), '#13579b');
    await trigger.click(); await popup.waitFor({ state: 'visible' });
    await panelReady();
    assert.equal(await page.locator('.library-property-picker').getAttribute('data-value'), '#13579B');
    await popup.locator('.cp-input').fill('rgba(255, 0, 0, 0.5)'); await popup.locator('.cp-input').press('Enter');
    assert.equal(await control.inputValue(), '#ff0000', item.id + ': parameter never becomes eight-digit or black through alpha');
    const area = await popup.locator('.cp-area').boundingBox();
    await page.mouse.move(area.x + area.width * .2, area.y + area.height * .3); await page.mouse.down();
    await page.mouse.move(area.x + area.width * .8, area.y + area.height * .5, { steps: 5 }); await page.mouse.up();
    assert.notEqual(await control.inputValue(), '#ff0000', item.id + ': real pad drag updates original parameter');
    await popup.locator('.cp-done').click(); await closed();
    await page.locator('#reset').click(); assert.equal(await control.inputValue(), original, item.id + ': reset syncs original value');
    await trigger.click(); await popup.waitFor({ state: 'visible' });
    assert.equal((await page.locator('.library-property-picker').getAttribute('data-value')).toLowerCase(), original);
    await page.keyboard.press('Escape'); await closed();
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.getElementById('source-code').textContent.length > 100);
    assert.ok(!(await page.locator('#source-code').textContent()).includes('library-property-picker'));
    pass(item.id + ': all fields, animated shared panel, format/drag, hex/drafts, opaque values, reset/focus and isolated export');
  }
  await ready(base + 'single-web/components/button/download-button-studio/index.html');
  const swatch = page.locator('.library-property-color-trigger');
  await page.setViewportSize({ width: 390, height: 844 });
  await swatch.click(); await popup.waitFor({ state: 'visible' });
  await swatch.click(); await closed();
  await swatch.click(); await popup.waitFor({ state: 'visible' }); await page.waitForTimeout(650);
  const bounds = await popup.boundingBox();
  assert.ok(bounds.x >= 15 && bounds.x + bounds.width <= 391 && bounds.y >= 15 && bounds.y + bounds.height <= 845, JSON.stringify(bounds));
  await popup.screenshot({ path: path.join(output, 'mobile-panel.png') });
  await page.keyboard.press('Escape'); await closed();
  await page.setViewportSize({ width: 1280, height: 1000 });
  await swatch.click(); await popup.waitFor({ state: 'visible' }); await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(output, 'download-panel.png') });
  await page.locator('#successColor').evaluate(node => { node.disabled = true; });
  await closed(); assert.equal(await swatch.isDisabled(), true);
  await page.locator('#successColor').evaluate(node => { node.disabled = false; });
  await swatch.click(); await popup.waitFor({ state: 'visible' });
  await page.evaluate(() => document.body.__vue_app__.unmount());
  assert.equal(await page.locator('.library-property-picker').count(), 0);
  pass('mobile viewport placement, disabled fields and unmount cleanup');
  await ready(base + 'single-web/components/input/color-picker-studio/index.html');
  await page.locator('#color-picker .cp-trigger').click();
  assert.equal(await page.locator('#color-picker .cp-alpha').isVisible(), true, 'standalone picker keeps alpha');
  await page.locator('.library-property-color-trigger').click();
  assert.equal(await page.locator('[id]').evaluateAll(nodes => new Set(nodes.map(node => node.id)).size === nodes.length), true, 'no duplicate panel IDs');
  await page.keyboard.press('Escape'); await closed();
  await page.locator('#color-picker .cp-trigger').click();
  await page.locator('#color-picker .cp-input').fill('#12345680'); await page.locator('#color-picker .cp-input').press('Enter');
  assert.equal(await page.locator('#color-picker').getAttribute('data-value'), '#12345680');
  assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
  pass('standalone Color Picker retains alpha and unique IDs; no page errors or missing resources');
  report.pages = colorPages.length;
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  await fs.mkdir(output, { recursive: true }); await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  await browser?.close(); await new Promise(resolve => server ? server.close(resolve) : resolve());
});
