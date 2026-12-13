/* Run after npm run build. Exercises the real toolbar and effect runtime. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const { preview } = await import('vite');
  const server = await preview({ base: '/31Library/', preview: { host: '127.0.0.1', port: 0, open: false } });
  const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/31Library/';
    await page.goto(base + 'single-web/components/index.html?category=background&q=Heater%20Logo');
    await page.locator('body[data-library-ready=true]').waitFor();
    await page.locator('[data-project=heater-logo-studio] .card-info').click();
    await page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#heater'), play = page.getByRole('button', { name: '重新播放当前动画', exact: true });
    await page.waitForFunction(() => document.querySelector('#heater').dataset.asset === 'ready' && document.querySelector('#heater').dataset.motion === 'idle');
    assert.equal(await root.getAttribute('data-renderer'), 'WebGL');
    assert.equal(await page.locator('.demo-toolbar #replay-animation').count(), 1);
    assert.equal(await page.locator('.settings #opening').count(), 0);
    await page.locator('#lines').fill('37');
    await page.locator('#entryDuration').fill('900');
    await page.locator('[data-stage-theme=light]').click();
    await page.locator('#code-tab').click();
    const config = await root.evaluate(node => node.libraryComponent.getConfig());
    await play.click();
    assert.equal(await page.locator('#preview-panel').isVisible(), true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'light');
    assert.deepEqual(await root.evaluate(node => node.libraryComponent.getConfig()), config);
    await page.waitForFunction(() => document.querySelector('#heater').dataset.motion === 'opening' && Number(document.querySelector('#heater').dataset.entrance) > .3);
    await play.click();
    assert.ok(Number(await root.getAttribute('data-entrance')) < .2, 'click during playback restarts from the beginning');
    await page.waitForFunction(() => document.querySelector('#heater').dataset.motion === 'idle');
    assert.equal(await root.getAttribute('data-entrance'), '1.000');
    const frame = await root.getAttribute('data-frame');
    await page.waitForTimeout(200);
    assert.equal(await root.getAttribute('data-frame'), frame, 'finished animation stops rendering');
    await play.press('Enter');
    await page.waitForFunction(() => document.querySelector('#heater').dataset.motion === 'opening');
    await page.locator('#reset').click();
    assert.equal(await root.getAttribute('data-motion'), 'idle');
    assert.equal(await page.locator('#lines').inputValue(), '20');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await play.click();
    assert.equal(await root.getAttribute('data-entrance'), '1.000');
    assert.equal(await root.getAttribute('data-motion'), 'idle');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => {
      const toolbar = document.querySelector('.demo-toolbar').getBoundingClientRect();
      const play = document.querySelector('#replay-animation').getBoundingClientRect();
      return document.documentElement.scrollWidth <= innerWidth && play.width === 40 && play.height === 40 && play.right <= toolbar.right + 1;
    }), 'mobile replay fits the toolbar without horizontal overflow');
    assert.deepEqual(errors, []);
    console.log('PASS: real index entry; toolbar replay restarts current animation, preserves parameters/theme, returns from code, ends idle, supports repeated click/keyboard/reset/reduced motion and mobile layout');
  } finally {
    await browser.close();
    await server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
