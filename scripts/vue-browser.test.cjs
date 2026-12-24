const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const readCodeDocument = require('./read-code-document.cjs');

const root = path.resolve(__dirname, '..');
const dist = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'dist');
const output = process.env.LIBRARY_BROWSER_OUTPUT || path.join(root, 'output/vue-migration');
const report = { checks: [], errors: [], badResponses: [], downloads: [], blockedExternalRequests: [] };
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
  browser = await chromium.launch({
    headless: true,
    args: ['--disable-background-networking', '--disable-component-update', '--disable-domain-reliability', '--metrics-recording-only', '--disable-sync', '--no-first-run', '--no-pings'],
    ...(process.platform === 'win32' ? { channel: 'msedge' } : {})
  });
  // All fixtures, assets and examples are local. Never send test-page data to
  // an external telemetry, analytics, CDN or other remote endpoint.
  async function localContext(options) {
    const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) || ['data:', 'blob:', 'about:'].includes(url.protocol)) return route.continue();
      report.blockedExternalRequests.push(url.origin);
      return route.abort('blockedbyclient');
    });
    return context;
  }
  const context = await localContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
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
    await page.waitForFunction(() => { const logo = document.querySelector('.library-logo img'); return logo?.complete && logo.naturalWidth === 800; });
    assert.match(await page.locator('.library-logo img').getAttribute('src'), /assets\/icons\/31logo\.svg$/);
    assert.match(await page.locator('link[rel="icon"]').getAttribute('href'), /31logo.*\.svg$/);
  }
  async function checkCatalogSpacing(entry) {
    const result = await page.evaluate(() => {
      const sidebar = document.querySelector('.catalog-sidebar');
      const content = document.querySelector('.catalog-content');
      const read = node => {
        const style = getComputedStyle(node);
        return [parseFloat(style.paddingTop), parseFloat(style.paddingBottom)];
      };
      const before = { sidebar: read(sidebar), content: read(content), outer: read(document.querySelector('main.main')) };
      const sidebarStyle = sidebar.style.cssText, contentStyle = content.style.cssText;
      sidebar.style.setProperty('--catalog-sidebar-space-top', before.sidebar[0] + 16 + 'px');
      sidebar.style.setProperty('--catalog-sidebar-space-bottom', before.sidebar[1] + 8 + 'px');
      const sidebarChanged = { sidebar: read(sidebar), content: read(content) };
      sidebar.style.cssText = sidebarStyle;
      content.style.setProperty('--catalog-content-space-top', before.content[0] + 24 + 'px');
      content.style.setProperty('--catalog-content-space-bottom', before.content[1] + 12 + 'px');
      const contentChanged = { sidebar: read(sidebar), content: read(content) };
      content.style.cssText = contentStyle;
      return { before, sidebarChanged, contentChanged };
    });
    assert.deepEqual(result.before.outer, [0, 0], entry + ': outer frame has no vertical padding');
    assert.deepEqual(result.sidebarChanged.sidebar, result.before.sidebar.map((value, i) => value + [16, 8][i]));
    assert.deepEqual(result.sidebarChanged.content, result.before.content, entry + ': index spacing leaves display spacing unchanged');
    assert.deepEqual(result.contentChanged.content, result.before.content.map((value, i) => value + [24, 12][i]));
    assert.deepEqual(result.contentChanged.sidebar, result.before.sidebar, entry + ': display spacing leaves index spacing unchanged');
    pass(entry + ': independently adjustable index/display top and bottom spacing');
  }
  async function checkCategoryHighlight() {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const relativeBox = locator => locator.evaluate(node => {
      const box = node.getBoundingClientRect(), list = node.closest('#categories').getBoundingClientRect();
      return { x: box.x - list.x, y: box.y - list.y, width: box.width, height: box.height };
    });
    const aligned = async target => {
      await page.waitForFunction(id => {
        const list = document.getElementById('categories'), pill = list.querySelector('.category-highlight').getBoundingClientRect();
        const row = [...list.querySelectorAll('.category')].find(node => node.dataset.category === id).getBoundingClientRect();
        return ['x', 'y', 'width', 'height'].every(key => Math.abs(pill[key] - row[key]) < .7);
      }, target);
    };
    for (const entry of ['index.html', 'single-web/components/index.html']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await ready(base + entry);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(850);
      await page.mouse.move(1, 1);
      const pill = page.locator('.category-highlight');
      const selected = page.locator('.category.active');
      const initial = await relativeBox(selected);
      const id = await selected.getAttribute('data-category');
      await aligned(id);
      const target = page.locator('.category[data-category="gallery"]');
      const destination = await relativeBox(target);
      await page.evaluate(() => {
        const start = performance.now();
        window.categoryHighlightRecording = new Promise(resolve => {
          const samples = [];
          function tick(now) {
            const pill = document.querySelector('.category-highlight'), list = pill.parentElement;
            samples.push({ t: now - start, y: pill.getBoundingClientRect().y - list.getBoundingClientRect().y });
            if (now - start >= 450) resolve(samples); else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      });
      await target.hover();
      const samples = await page.evaluate(() => window.categoryHighlightRecording);
      assert.ok(samples.some(sample => sample.y > initial.y + 1 && sample.y < destination.y - 1), entry + ': real hover produces intermediate sliding frames');
      assert.ok(samples.every(sample => sample.y >= initial.y - .7 && sample.y <= destination.y + .7), entry + ': glide stays between the two rows without bouncing');
      await aligned('gallery');
      assert.equal(await selected.getAttribute('data-category'), id, entry + ': hover does not filter content');
      await page.mouse.move(1, 1); await aligned(id);
      await target.click(); await aligned('gallery');
      assert.equal(await page.locator('.category.active').getAttribute('data-category'), 'gallery');
      await page.mouse.move(1, 1);
      await page.locator('.category[data-category="background"]').focus();
      await aligned('background');
      assert.equal(await page.locator('.category.active').getAttribute('data-category'), 'gallery', 'keyboard focus previews without selecting');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.category.active').getAttribute('data-category'), 'background');
      await page.locator('#search').focus(); await aligned('background');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('.category[data-category="text"]').hover(); await aligned('text');
      assert.ok((await relativeBox(pill)).width > 0, 'wrapped mobile categories keep a measured highlight');
      await page.mouse.move(1, 1); await aligned('background');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.locator('.category[data-category="card"]').hover();
      const reduced = await relativeBox(pill), row = await relativeBox(page.locator('.category[data-category="card"]'));
      assert.ok(Math.abs(reduced.x - row.x) < .7 && Math.abs(reduced.y - row.y) < .7, 'reduced motion positions immediately');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    pass('both indexes: Combobox-style sliding category highlight, return to selection, click/keyboard, wrapped layout and reduced motion');
  }
  async function checkCatalogScrolling() {
    await page.setViewportSize({ width: 1440, height: 420 });
    await ready(base);
    await page.evaluate(() => document.fonts.ready);
    const position = () => page.evaluate(() => ({
      sidebar: document.querySelector('.catalog-sidebar').scrollTop,
      content: document.querySelector('.catalog-content').scrollTop,
      page: scrollY
    }));
    const sidebar = await page.locator('.catalog-sidebar').boundingBox();
    await page.mouse.move(sidebar.x + sidebar.width / 2, sidebar.y + 40);
    await page.mouse.wheel(0, 180);
    await page.waitForFunction(() => document.querySelector('.catalog-sidebar').scrollTop > 0);
    const left = await position();
    assert.equal(left.content, 0); assert.equal(left.page, 0);
    const cover = page.locator('.card iframe').first();
    await page.frameLocator('.card iframe').first().locator('body[data-library-ready="true"]').waitFor();
    const frame = await cover.boundingBox(), content = await page.locator('.catalog-content').boundingBox();
    await page.mouse.move(frame.x + frame.width / 2, Math.min(frame.y + frame.height / 2, content.y + content.height - 16));
    await page.mouse.wheel(0, 240);
    await page.waitForFunction(() => document.querySelector('.catalog-content').scrollTop > 0);
    const right = await position();
    assert.equal(right.sidebar, left.sidebar); assert.equal(right.page, 0);
    await page.locator('.catalog-content').evaluate(node => { node.scrollTop = node.scrollHeight; });
    const bottom = await position();
    await page.mouse.move(content.x + content.width - 30, content.y + content.height - 16);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(120);
    assert.deepEqual(await position(), bottom, 'a wheel at the display boundary does not scroll the index or page');
    await page.locator('.catalog-sidebar').evaluate(node => { node.scrollTop = node.scrollHeight; });
    const leftBottom = await position();
    await page.mouse.move(sidebar.x + sidebar.width / 2, sidebar.y + sidebar.height - 20);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(120);
    assert.deepEqual(await position(), leftBottom, 'a wheel at the index boundary does not scroll the display or page');
    const link = page.locator('.card-info').first();
    await link.scrollIntoViewIfNeeded();
    const savedPosition = await position();
    await link.click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    await page.locator('.breadcrumbs a').first().click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    const restored = expected => page.waitForFunction(value =>
      Math.abs(document.querySelector('.catalog-sidebar').scrollTop - value.sidebar) < 2 &&
      Math.abs(document.querySelector('.catalog-content').scrollTop - value.content) < 2,
    expected, { timeout: 5000 });
    await restored(savedPosition);
    await page.reload();
    await page.locator('body[data-library-ready="true"]').waitFor();
    await restored(savedPosition);
    await page.locator('.card-info').first().scrollIntoViewIfNeeded();
    const backPosition = await position();
    await page.locator('.card-info').first().click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    await page.goBack();
    await page.locator('body[data-library-ready="true"]').waitFor();
    try { await restored(backPosition); } catch (error) {
      error.message += '\nExpected: ' + JSON.stringify(backPosition) + '\nActual: ' + JSON.stringify(await position()) + '\nNavigation: ' + await page.evaluate(() => performance.getEntriesByType('navigation')[0]?.type);
      throw error;
    }
    assert.equal((await position()).page, 0);
    pass('native wheel over index and cover, isolated scroll boundaries, return/reload/back restore both positions');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await ready(base);
  }
  for (const entry of ['index.html', 'single-web/components/index.html']) {
    await ready(base + entry);
    await checkCatalogSpacing(entry);
    await page.locator('[data-category="gallery"]').click();
    await page.locator('#search').fill('Fan Gallery');
    await page.locator('[data-filter="hover"]').click();
    assert.equal(await page.locator('.card').count(), 1);
    const card = page.locator('[data-project="fan-gallery-studio"]');
    const cover = page.frameLocator('[data-project="fan-gallery-studio"] iframe');
    await cover.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await cover.locator('.library-header').isVisible(), false);
    assert.equal(await cover.locator('.stage-top').isVisible(), false);
    const info = card.locator('.card-info');
    await page.mouse.move(0, 0);
    assert.equal(await info.evaluate(node => getComputedStyle(node).opacity), '0', entry + ': card title and attributes start hidden');
    const cardHeight = await card.evaluate(node => node.getBoundingClientRect().height);
    const overlay = await card.evaluate(node => {
      const card = node.getBoundingClientRect(), frame = node.querySelector('iframe').getBoundingClientRect();
      const info = node.querySelector('.card-info').getBoundingClientRect();
      return { extraHeight: card.height - frame.height, left: info.left - card.left, bottom: card.bottom - info.bottom,
        position: getComputedStyle(node.querySelector('.card-info')).position };
    });
    assert.ok(Math.abs(overlay.extraHeight) < 1, entry + ': no separate metadata area below the cover');
    assert.equal(overlay.position, 'absolute');
    assert.equal(overlay.left, 16); assert.equal(overlay.bottom, 16);
    await card.locator('iframe').hover();
    assert.equal(await info.evaluate(node => getComputedStyle(node).opacity), '1', entry + ': hovering the interactive cover reveals metadata');
    await page.mouse.move(0, 0);
    assert.equal(await info.evaluate(node => getComputedStyle(node).opacity), '0', entry + ': leaving hides metadata');
    await info.focus();
    assert.equal(await info.evaluate(node => getComputedStyle(node).opacity), '1', entry + ': keyboard focus reveals metadata');
    assert.equal(await card.evaluate(node => node.getBoundingClientRect().height), cardHeight, entry + ': metadata visibility does not shift the grid');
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
    assert.equal(await page.locator('.card').count(), entries.filter(item => item.section === 'blocks').length);
    assert.equal(await page.locator('.empty').count(), entries.some(item => item.section === 'blocks') ? 0 : 1);
    await page.getByRole('link', { name: '网站', exact: true }).click();
    assert.equal(await page.locator('.website').count(), 3);
    assert.equal(await page.locator('.catalog-sidebar').count(), 0);
    assert.deepEqual(await page.locator('.website .card-info p').allTextContents(), ['Web3', 'SaaS', 'AI']);
    const website = page.locator('.website').first();
    await website.hover();
    assert.equal(await website.locator('.card-info').evaluate(node => getComputedStyle(node).opacity), '1');
    await page.locator('h1').hover();
    assert.equal(await website.locator('.card-info').evaluate(node => getComputedStyle(node).opacity), '0');
    await page.locator('#search').fill('订阅收入');
    assert.equal(await page.locator('.website').count(), 1);
    await page.locator('#search').fill('');
    for (const id of ['web3-hero', 'saas-hero', 'ai-hero']) {
      await page.locator(`.website[data-project="${id}"]`).click();
      await page.waitForURL(base + 'single-web/websites/' + id + '/index.html');
      assert.equal(await page.locator('.library-header, .settings-scroll').count(), 0);
      await page.locator('html[lang="en"] #lang-switch').click();
      await page.locator('html[lang="zh-CN"] #lang-switch').click();
      await page.locator('html[lang="en"]').waitFor();
      await page.goBack();
      await page.locator('.website').first().waitFor();
    }
    await page.locator('.library-nav-item').filter({ hasText: '组件' }).click();
    assert.equal(await page.locator('h1').textContent(), '按钮');
    pass(entry + ': categories, search, filters, cover, detail/return, keyboard and sections');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ready(base + 'index.html?section=websites');
  await page.locator('.library-header, .title, .grid').evaluateAll(nodes => Promise.allSettled(nodes.flatMap(node => node.getAnimations().map(animation => animation.finished))));
  const typography = await page.locator('.website-intro').evaluate(node => {
    const title = node.querySelector('h1'), subtitle = node.querySelector('p');
    return [getComputedStyle(title).fontSize, getComputedStyle(subtitle).fontSize,
      Math.round(subtitle.getBoundingClientRect().top - title.getBoundingClientRect().bottom),
      Math.round(node.getBoundingClientRect().top - document.querySelector('.library-header').getBoundingClientRect().bottom),
      Math.round(document.querySelector('#grid').getBoundingClientRect().top - node.getBoundingClientRect().bottom)];
  });
  assert.deepEqual(typography, ['56px', '15px', 20, 0, 40]);
  assert.equal(await page.locator('.website-intro h1 span').count(), 2);
  assert.match(await page.locator('.website-intro h1 span').last().evaluate(node => getComputedStyle(node).backgroundImage), /linear-gradient/);
  const dots = page.locator('.website-intro canvas');
  const pixels = () => dots.evaluate(canvas => {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 3; i < data.length; i += 4) hash = Math.imul(hash ^ data[i], 16777619);
    return hash >>> 0;
  });
  assert.equal(await dots.getAttribute('aria-hidden'), 'true');
  assert.equal(await dots.evaluate(node => getComputedStyle(node).pointerEvents), 'none');
  await page.mouse.move(5, 20);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  // Warm Chromium's readback backend before comparing rasterized subpixel dots.
  // Otherwise its GPU-to-CPU switch changes antialiasing after the first read.
  await pixels(); await pixels(); await pixels();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(60);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(60);
  const restingDots = await pixels();
  await page.waitForTimeout(200);
  assert.notEqual(await pixels(), restingDots, 'hero background flows without pointer input');
  const heroBox = await page.locator('.website-intro').boundingBox();
  const patchAlpha = () => dots.evaluate(canvas => {
    const x = Math.round(canvas.width * .18), y = Math.round(canvas.height * .55);
    const side = Math.min(112, canvas.width, canvas.height);
    const data = canvas.getContext('2d').getImageData(Math.max(0, x - side / 2), Math.max(0, y - side / 2), side, side).data;
    let alpha = 0;
    for (let i = 3; i < data.length; i += 4) alpha += data[i];
    return alpha;
  });
  const calmPatch = await patchAlpha();
  await page.mouse.move(heroBox.x + heroBox.width * .18, heroBox.y + heroBox.height * .55);
  await page.waitForTimeout(250);
  const hoverPatch = await patchAlpha();
  assert.ok(hoverPatch > calmPatch * 1.15, 'real hover adds a clear local response over the ambient wave');
  await page.screenshot({ path: path.join(output, 'website-hero-hover.png') });
  await page.mouse.move(5, 20);
  await page.waitForTimeout(1400);
  assert.ok(await patchAlpha() < hoverPatch * .9, 'local hover response dissipates after leaving');
  const flowingDots = await pixels();
  await page.waitForTimeout(200);
  assert.notEqual(await pixels(), flowingDots, 'ambient wave continues after pointer departure');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(100);
  const staticDots = await pixels();
  await page.mouse.move(heroBox.x + 100, heroBox.y + 200);
  await page.waitForTimeout(200);
  assert.equal(await pixels(), staticDots, 'reduced motion keeps a static background');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  const mobileHero = await dots.evaluate(canvas => ({ width: canvas.getBoundingClientRect().width, buffer: canvas.width, overflow: document.documentElement.scrollWidth > innerWidth }));
  assert.ok(mobileHero.width > 250 && mobileHero.width <= 390 && mobileHero.buffer > 0);
  assert.equal(mobileHero.overflow, false, 'website intro fits the mobile viewport');
  await page.screenshot({ path: path.join(output, 'website-hero-mobile.png') });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  pass('website hero: spacious copy, ambient flow, local hover and recovery, reduced motion and mobile sizing');
  await page.getByRole('button', { name: '浏览网站' }).click();
  for (const card of await page.locator('.website').all()) {
    const preview = card.frameLocator('iframe');
    await preview.locator('html[lang="en"] .hero__bg').waitFor();
    await card.hover({ position: { x: 45, y: 90 } });
    await preview.locator('html[data-preview="active"] .hero__bg:is([data-motion="active"],[data-motion="playing"],[data-motion="autoplay"])').waitFor();
    await page.locator('h1').hover();
    await preview.locator('html[data-preview="idle"] .hero__bg[data-motion="idle"]').waitFor();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  pass('website typography and live English covers with hover and reset');
  for (const entry of ['index.html', 'single-web/components/index.html']) {
    for (const [width, columns] of [[1440, 3], [900, 2], [390, 1]]) {
      await page.setViewportSize({ width, height: 1000 });
      await ready(base + entry);
      const layout = await page.locator('#grid').evaluate(node => ({
        columns: getComputedStyle(node).gridTemplateColumns.split(' ').length,
        cards: [...node.querySelectorAll('.card')].map(node => {
          const card = node.getBoundingClientRect(), frame = node.querySelector('iframe').getBoundingClientRect();
          return { x: card.x, y: card.y, width: card.width, height: card.height, frameWidth: frame.width, frameHeight: frame.height };
        })
      }));
      assert.equal(layout.columns, columns, entry + ': responsive column count at ' + width);
      layout.cards.forEach((card, index) => {
        assert.ok(Math.abs(card.height - card.width * .75) < 1, entry + ': every card is 4:3');
        assert.ok(Math.abs(card.frameWidth - card.width) < 1 && Math.abs(card.frameHeight - card.height) < 1, entry + ': live frame fills the cover');
        if (index % columns) assert.ok(Math.abs(card.y - layout.cards[index - 1].y) < 1, entry + ': row tops align');
        if (index >= columns) {
          const above = layout.cards[index - columns];
          assert.ok(Math.abs(card.x - above.x) < 1 && Math.abs(card.y - above.y - above.height - 12) < 1, entry + ': row-major placement with 12px gutters');
        }
      });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  pass('both indexes: fixed 4:3 live covers, aligned row-major grids and 3/2/1 responsive columns');
  for (const [id, tone] of [...entries.filter(item => item.category === 'button').map(item => [item.id, ['shader-button-studio', 'pixel-button-studio'].includes(item.id) ? 'dark' : 'light']), ['heater-logo-studio', 'dark'], ['ascii-field', 'light'], ['light-bloom-studio', 'dark'], ['sequin-orrery-studio', 'dark'], ['trail-logo', 'dark'], ['fluid-glow', 'dark']]) {
    // Search by the registered title so the assertion covers both component and lab catalogs.
    const item = entries.find(item => item.id === id);
    await ready(base + 'index.html?section=' + item.section + '&category=' + (item.category || 'all') + '&q=' + encodeURIComponent(item.title));
    const card = page.locator('.card[data-project="' + id + '"]');
    await card.frameLocator('iframe').locator('body[data-library-ready="true"]').waitFor();
    if (['shader-button-studio', 'pixel-button-studio'].includes(id)) {
      assert.equal(await card.frameLocator('iframe').locator('#preview-panel').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(23, 23, 23)', id + ': requested dark cover background');
    }
    await page.waitForFunction(({ id, tone }) => document.querySelector('.card[data-project="' + id + '"]')?.dataset.coverTone === tone, { id, tone });
    const colors = await card.locator('.card-info').evaluate(node => [node, node.querySelector('p')].filter(Boolean).map(node => getComputedStyle(node).color));
    assert.ok(colors.every(color => color === (tone === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(24, 24, 28)')), id + ': title and attributes use the surface contrast color');
    const caption = card.locator('.card-info');
    const gradient = await caption.evaluate(node => {
      const style = getComputedStyle(node, '::before');
      return { background: style.backgroundImage, pointerEvents: style.pointerEvents, rgb: getComputedStyle(node).getPropertyValue('--card-caption-rgb').trim() };
    });
    assert.match(gradient.background, /linear-gradient/);
    assert.equal(gradient.pointerEvents, 'none', id + ': caption gradient preserves cover interactions');
    const rgb = gradient.rgb.split(/\s+/).map(Number);
    assert.equal(rgb.length, 3);
    assert.ok(rgb.every(value => Number.isFinite(value) && value >= 0 && value <= 255));
    assert.equal(rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722 < 128, tone === 'dark', id + ': gradient follows cover tone');
    await card.hover({ position: { x: 5, y: 5 } });
    await page.waitForFunction(id => getComputedStyle(document.querySelector('.card[data-project="' + id + '"] .card-info')).opacity === '1', id);
    await page.mouse.move(1, 1);
    await page.waitForFunction(id => getComputedStyle(document.querySelector('.card[data-project="' + id + '"] .card-info')).opacity === '0', id);
  }
  pass('overlay metadata: 16px insets, matching surface gradients, readable light/dark text and hover reveal without blocking cover interactions');
  await checkCategoryHighlight();
  await checkCatalogScrolling();
  await ready(base);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, 'catalog-desktop.png'), fullPage: true });
  for (const item of entries) {
    await ready(new URL(item.href, base).href);
    await page.locator('#preview-panel').waitFor({ state: 'visible' });
    const usage = page.locator('.integration-notes, .principles');
    const usageText = (await usage.allInnerTexts()).join('\n');
    assert.doesNotMatch(usageText, /参考来源|视觉参考[：:]|参考网站|原作者的技术实现|原站|原版|公开预览|用户提供的|根据用户|Originkit|uibrik|Kites Motion|DesignBookmark|Microinteractions|Unicorn Studio|复刻依据|源码未公开|复刻/, item.id + ': public usage explains the component without source research');
    for (const source of await page.locator('[data-reference-source]').all()) {
      assert.equal(await source.isVisible(), false, item.id + ': source research stays hidden');
      assert.equal(await source.getAttribute('hidden') !== null, true);
    }
    assert.equal(await page.locator('.guide, #download').count(), 0, item.id + ': download example module removed');
    assert.equal(await page.locator('#copy-prompt').count(), 1, item.id + ': one prompt copy action');
    const hasSettings = await page.locator('.workspace > .settings').count();
    assert.equal(await page.locator('#copy-code').count(), 1, item.id + ': one code document action');
    assert.equal(await page.locator('.demo-toolbar #copy-code').count(), hasSettings ? 0 : 1, item.id + ': code delivery uses the parameter footer when available');
    assert.equal(await page.locator('.intro').count(), 1, item.id + ': one page introduction');
    const introSpacing = await page.locator('.intro').evaluate(node => {
      const title = node.querySelector('.title-row > h1').getBoundingClientRect();
      const eyebrow = node.querySelector('.eyebrow').getBoundingClientRect();
      const copy = node.querySelector('.intro-copy').getBoundingClientRect();
      return { titleGap: title.top - eyebrow.bottom, copyGap: copy.top - title.bottom,
        workspaceGap: document.querySelector('.workspace').getBoundingClientRect().top - node.getBoundingClientRect().bottom,
        inSettings: Boolean(node.closest('.settings-scroll')),
        beforeHeading: node.getBoundingClientRect().bottom <= (document.querySelector('.settings-heading')?.getBoundingClientRect().top ?? Infinity),
        fontSize: getComputedStyle(node.querySelector('h1')).fontSize };
    });
    if (hasSettings) {
      assert.ok(introSpacing.inSettings && introSpacing.beforeHeading, item.id + ': introduction is above the parameter heading in the scroll area');
      assert.equal(introSpacing.fontSize, '28px', item.id + ': compact sidebar page title');
      assert.ok(Math.abs(introSpacing.titleGap - 12) < 1 && Math.abs(introSpacing.copyGap - 12) < 1, item.id + ': shared sidebar introduction spacing');
      const topGap = await page.evaluate(() => document.querySelector('.workspace').getBoundingClientRect().top - document.querySelector('.main-shell > .topbar').getBoundingClientRect().bottom);
      assert.ok(Math.abs(topGap - 20) < 1, item.id + ': workspace starts 20px below breadcrumbs');
    } else {
      assert.ok(Math.abs(introSpacing.titleGap - 19) < 1 && Math.abs(introSpacing.copyGap - 16) < 1 && Math.abs(introSpacing.workspaceGap - 32) < 1, item.id + ': parameter-free page retains its introduction');
    }
    const firstScreenBottom = await page.locator('.studio-viewport > .workspace').evaluate(node => node.getBoundingClientRect().bottom);
    assert.ok(Math.abs(firstScreenBottom - 980) < 2, item.id + ': workspace fills the first viewport with a 20px bottom gutter');
    if (await page.locator('.workspace > .settings').count()) {
      const layout = await page.evaluate(() => {
        const demo = document.querySelector('.workspace > .demo-column');
        const settings = document.querySelector('.workspace > .settings');
        const d = demo.getBoundingClientRect(), s = settings.getBoundingClientRect();
        const heading = settings.querySelector('.settings-heading').getBoundingClientRect();
        const title = settings.querySelector('.settings-heading h2');
        const reset = settings.querySelector('#reset').getBoundingClientRect();
        const firstControl = [...settings.querySelectorAll('.library-property')].find(control => control.getClientRects().length)?.getBoundingClientRect();
        const codeButton = settings.querySelector('#copy-code').getBoundingClientRect();
        const promptButton = settings.querySelector('#copy-prompt').getBoundingClientRect();
        return { sideBySide: d.right <= s.left, aligned: Math.abs(d.top - s.top) < 1,
          equalHeight: Math.abs(d.height - s.height) < 1, height: s.height,
          headingText: title.textContent, headingHeight: heading.height,
          resetTop: reset.top - heading.top, resetBottom: heading.bottom - reset.bottom,
          viewport: innerHeight, width: s.width, overflow: settings.scrollWidth - settings.clientWidth,
          firstControlClear: !firstControl || firstControl.top >= heading.bottom,
          scrollbar: getComputedStyle(settings.querySelector('.settings-scroll')).scrollbarWidth,
          promptGap: settings.querySelector('.settings-foot').getBoundingClientRect().top - settings.querySelector('#copy-prompt').getBoundingClientRect().bottom,
          footerBottom: settings.querySelector('.settings-footer').getBoundingClientRect().bottom,
          actionsAligned: Math.abs(codeButton.top - promptButton.top) < 1 && Math.abs(codeButton.height - promptButton.height) < 1,
          actionsGap: promptButton.left - codeButton.right,
          actionsWidthDifference: Math.abs(codeButton.width - promptButton.width),
          panelBottom: s.bottom };
      });
      assert.ok(layout.sideBySide && layout.aligned && layout.equalHeight, item.id + ': aligned desktop columns');
      assert.ok(layout.height < layout.viewport - 58 && Math.abs(layout.width - 360) < 1, item.id + ': fixed-width parameter rail within viewport height');
      assert.ok(layout.overflow <= 1, item.id + ': no clipped parameter columns');
      assert.ok(layout.firstControlClear, item.id + ': first parameter clears the heading');
      assert.equal(layout.headingText, '调试你的参数', item.id + ': shared parameter title without inline runtime status');
      assert.ok(Math.abs(layout.headingHeight - 64) < 1 && Math.abs(layout.resetTop - 20) < 1 && Math.abs(layout.resetBottom - 12) < 1, item.id + ': shared heading spacing contains the reset button');
      assert.equal(layout.scrollbar, 'none', item.id + ': parameter scrollbar is visually hidden');
      assert.ok(Math.abs(layout.promptGap - 10) < 1 && Math.abs(layout.footerBottom - layout.panelBottom) < 1, item.id + ': fixed bottom prompt action and 10px note');
      assert.ok(layout.actionsAligned && Math.abs(layout.actionsGap - 8) < 1 && layout.actionsWidthDifference < 1, item.id + ': code and prompt actions share the fixed footer row');
    }
    if (item.id === 'lenticular-card-studio' && await page.evaluate(() => CSS.supports('appearance', 'base-select'))) {
      const select = page.getByRole('combobox', { name: '图片组合', exact: true });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await select.click();
      assert.equal(await select.evaluate(node => node.matches(':open')), true, 'parameter picker opens in the top layer');
      const openingClip = await select.evaluate(node => getComputedStyle(node, '::picker(select)').clipPath);
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#imageSet'), '::picker(select)').clipPath === 'inset(-32px round 8px)');
      assert.notEqual(openingClip, 'inset(-32px round 8px)', 'parameter menu visibly expands with the Color Picker spring');
      assert.ok(await select.evaluate(node => {
        const anchor = node.getBoundingClientRect(), option = node.options[0].getBoundingClientRect();
        return Math.abs(option.top - anchor.bottom - 12) < 1 && Math.abs(option.left - anchor.left - 4) < 1;
      }), 'expanded menu is positioned below its current control with an 8px gap');
      const picker = await select.evaluate(node => {
        const style = getComputedStyle(node, '::picker(select)');
        return { border: style.borderWidth, outline: style.outlineStyle, radius: style.borderRadius };
      });
      assert.deepEqual(picker, { border: '0px', outline: 'none', radius: '8px' }, 'expanded picker has no border and shares the 8px radius');
      await page.getByRole('option', { name: '柔焦花影', exact: true }).click();
      assert.equal(await select.inputValue(), 'blur');
      await page.locator('#reset').click();
      assert.equal(await select.inputValue(), 'flowers', 'reset keeps the native select and its original events');
      await select.press('Space');
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      assert.equal(await select.inputValue(), 'blur', 'expanded picker retains native keyboard selection');
      await select.click();
      await page.keyboard.press('Escape');
      assert.equal(await select.evaluate(node => node.matches(':open')), false, 'Escape dismisses the picker');
      await page.waitForTimeout(100);
      assert.ok(await select.evaluate(node => {
        const style = getComputedStyle(node, '::picker(select)');
        return style.display !== 'none' && style.clipPath !== 'inset(-32px round 8px)';
      }), 'closing reverses the panel expansion before removing the top layer');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#imageSet'), '::picker(select)').display === 'none');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await select.click();
      assert.equal(await select.evaluate(node => getComputedStyle(node, '::picker(select)').clipPath), 'none', 'reduced motion uses the Color Picker fade without geometric expansion');
      await page.keyboard.press('Escape');
      await page.locator('#reset').click();
      pass('parameter dropdown: Color Picker expansion and placement, borderless panel, reduced motion, pointer/keyboard selection, reset and Escape');
    }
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
    assert.equal(await page.locator('#copy-code').textContent(), '下载代码文档');
    const clipboardMarker = '31Library attachment download: ' + item.id;
    await page.evaluate(text => navigator.clipboard.writeText(text), clipboardMarker);
    const document = await readCodeDocument(page);
    assert.equal(document.code, source, item.id + ': document preserves the full current component');
    assert.ok(document.markdown.includes('作为附件上传给 Agent') && document.markdown.includes('## 当前参数与行为'), item.id + ': attachment instructions and parameters');
    if (changed) assert.ok(document.code.includes(changed), item.id + ': changed parameter in code document');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), clipboardMarker, item.id + ': code document leaves clipboard untouched');
    report.downloads.push({ id: item.id, filename: document.filename, bytes: Buffer.byteLength(document.markdown) });
    if (await page.locator('#reset').count()) {
      await page.locator('#reset').click();
      assert.equal(await page.locator('#code-panel').isVisible(), true, item.id + ': reset preserves tab');
      if (await dark.count()) assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'dark', item.id + ': reset preserves theme');
    }
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).length > 100, item.id + ': prompt');
    await page.locator('#code-tab').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#preview-panel').isVisible(), true);
    // Full-page deep links must survive an ordinary refresh.
    await page.reload();
    await page.locator('body[data-library-ready="true"]').waitFor();
    pass(item.id + ': first-screen layout, fixed prompt footer, code document, tabs, theme/reset, prompt and refresh');
  }
  const magnetic = entries.find(item => item.id === 'magnetic-button-studio');
  const fan = entries.find(item => item.id === 'fan-gallery-studio');
  await ready(new URL(fan.href, base).href);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const workspace = document.querySelector('.workspace');
    const header = document.querySelector('.library-header').getBoundingClientRect().height;
    window.scrollTo({ top: workspace.getBoundingClientRect().top + scrollY - header - 20, behavior: 'instant' });
  });
  const rail = page.locator('.workspace > .settings .settings-scroll');
  await rail.hover();
  const beforeScroll = await page.evaluate(() => ({ y: scrollY, demoTop: document.querySelector('.demo-column').getBoundingClientRect().top, footerTop: document.querySelector('.settings-footer').getBoundingClientRect().top }));
  await page.mouse.wheel(0, 4000);
  await page.waitForFunction(() => document.querySelector('.settings-scroll').scrollTop > 100);
  const afterScroll = await page.evaluate(() => {
    const settings = document.querySelector('.workspace > .settings');
    const panel = settings.getBoundingClientRect(), heading = settings.querySelector('.settings-heading').getBoundingClientRect();
    return { y: scrollY, demoTop: document.querySelector('.demo-column').getBoundingClientRect().top,
      headingTop: heading.top, panelTop: panel.top, panelBottom: panel.bottom, viewport: innerHeight,
      footerTop: settings.querySelector('.settings-footer').getBoundingClientRect().top,
      footerOverlap: settings.querySelector('.settings-scroll').getBoundingClientRect().bottom - settings.querySelector('.settings-footer').getBoundingClientRect().top };
  });
  assert.equal(afterScroll.y, beforeScroll.y, 'parameter scrolling does not move the document');
  assert.ok(Math.abs(afterScroll.demoTop - beforeScroll.demoTop) < 1, 'parameter scrolling keeps the preview visible');
  assert.ok(Math.abs(afterScroll.footerTop - beforeScroll.footerTop) < 1 && afterScroll.footerOverlap <= 1, 'parameter scrolling never moves or overlaps the prompt footer');
  assert.ok(Math.abs(afterScroll.headingTop - afterScroll.panelTop) < 1, 'parameter heading stays at the top');
  assert.ok(afterScroll.panelTop >= 58 && afterScroll.panelBottom <= afterScroll.viewport, 'both columns fit below navigation');
  await page.screenshot({ path: path.join(output, 'workbench-sidebar-desktop.png'), fullPage: false });
  await page.setViewportSize({ width: 1366, height: 768 });
  await ready(new URL(fan.href, base).href);
  const compactLayout = await page.evaluate(() => {
    const panel = document.querySelector('.workspace > .settings'), demo = document.querySelector('.demo-column');
    return { height: panel.clientHeight, sideBySide: demo.getBoundingClientRect().right <= panel.getBoundingClientRect().left };
  });
  assert.ok(compactLayout.sideBySide && compactLayout.height <= 768 - 58 - 40, 'laptop height keeps a usable parameter rail');
  let previousPreviewWidth = 0;
  for (const width of [1024, 1366, 1920, 2560]) {
    await page.setViewportSize({ width, height: 1000 });
    const fluid = await page.evaluate(() => {
      const main = document.querySelector('.main-shell > main'), topbar = document.querySelector('.main-shell > .topbar');
      const workspace = document.querySelector('.workspace'), settings = workspace.querySelector(':scope > .settings');
      const body = document.body.getBoundingClientRect(), m = main.getBoundingClientRect(), w = workspace.getBoundingClientRect();
      const gutter = parseFloat(getComputedStyle(main).paddingLeft);
      return { bodyWidth: body.width, mainWidth: m.width, breadcrumbWidth: topbar.getBoundingClientRect().width,
        left: w.left, right: w.right, gutter, settingsWidth: settings.getBoundingClientRect().width,
        previewWidth: workspace.querySelector('.demo-column').getBoundingClientRect().width,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    assert.ok(Math.abs(fluid.mainWidth - fluid.bodyWidth) < 1 && Math.abs(fluid.breadcrumbWidth - fluid.bodyWidth) < 1, width + ': detail and breadcrumbs fill available width');
    assert.ok(Math.abs(fluid.left - fluid.gutter) < 1 && Math.abs(fluid.right - (fluid.bodyWidth - fluid.gutter)) < 1, width + ': shared page gutters retained');
    assert.ok(Math.abs(fluid.settingsWidth - 360) < 1, width + ': controls keep their fixed width');
    assert.ok(fluid.previewWidth > previousPreviewWidth, width + ': preview grows with the viewport without the old 1440px content cap');
    assert.ok(fluid.overflow <= 1, width + ': no horizontal overflow');
    previousPreviewWidth = fluid.previewWidth;
  }
  pass('1024–2560px detail widths: percentage layout, fixed 360px controls and shared gutters');
  await page.setViewportSize({ width: 1440, height: 1000 });
  pass('desktop workbenches: shared height, independent parameter scrolling, sticky heading and laptop viewport');
  await ready(new URL(magnetic.href, base).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, 'studio-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => {
    const panel = document.querySelector('.workspace > .settings'), demo = document.querySelector('.demo-column');
    return panel.getBoundingClientRect().top >= demo.getBoundingClientRect().bottom && panel.querySelector('.settings-scroll').clientHeight <= innerHeight * .6 + 1;
  }), 'mobile workbench stacks with a bounded parameter scroller and a separate footer');
  await page.screenshot({ path: path.join(output, 'studio-mobile.png'), fullPage: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile studio has no horizontal overflow');
  await ready(base);
  await checkCatalogSpacing('mobile catalog');
  await page.screenshot({ path: path.join(output, 'catalog-mobile.png'), fullPage: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile catalog has no horizontal overflow');
  pass('desktop/mobile layouts and shared alignment');
  const touchContext = await localContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const touchPage = await touchContext.newPage();
    for (const entry of ['index.html', 'single-web/components/index.html']) {
      await touchPage.goto(base + entry);
      await touchPage.locator('body[data-library-ready="true"]').waitFor();
      assert.equal(await touchPage.evaluate(() => matchMedia('(hover: none)').matches), true);
      const touchInfo = touchPage.locator('.card-info').first();
      assert.equal(await touchInfo.evaluate(node => getComputedStyle(node).opacity), '1', entry + ': touch metadata remains readable');
      await touchInfo.tap();
      await touchPage.locator('.main-shell').waitFor();
      await touchPage.locator('body[data-library-ready="true"]').waitFor();
    }
  } finally { await touchContext.close(); }
  pass('both indexes: touch users see titles/attributes and open details with one tap');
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
