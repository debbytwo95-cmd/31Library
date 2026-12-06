/* Run after build + preview: node scripts/glyph-corona.browser.cjs [base URL] */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const output = path.resolve(__dirname, '../output/glyph-corona');
const report = { checks:[], errors:[], badResponses:[] };
const pass = message => { report.checks.push(message); console.log('PASS:', message); };
let browser;
async function main() {
  await fs.mkdir(output, { recursive:true });
  browser = await chromium.launch({ headless:true, ...(process.platform === 'win32' ? { channel:'msedge' } : {}) });
  const context = await browser.newContext({ viewport:{ width:1440, height:1100 }, reducedMotion:'no-preference', permissions:['clipboard-read', 'clipboard-write'], acceptDownloads:true });
  const page = await context.newPage();
  function observe(target) {
    target.on('pageerror', error => report.errors.push(error.message));
    target.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    target.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
  }
  observe(page);
  const ready = async url => { await page.goto(url); await page.locator('body[data-library-ready="true"]').waitFor(); };
  const frames = locator => locator.evaluate(node => Number(node.dataset.frame || 0));
  const settle = async (locator, ms = 300) => { const a = await frames(locator); await page.waitForTimeout(ms); assert.equal(await frames(locator), a, 'no draw loop while idle'); };

  for (const entry of ['index.html', 'single-web/components/index.html']) {
    await ready(new URL(entry, base).href);
    await page.locator('[data-category="background"]').click();
    await page.locator('#search').fill('Glyph Corona');
    await page.locator('[data-filter="press"]').click();
    assert.equal(await page.locator('.card').count(), 1);
    const card = page.locator('[data-project="glyph-corona-studio"]');
    const frame = page.frameLocator('[data-project="glyph-corona-studio"] iframe');
    await frame.locator('body[data-library-ready="true"]').waitFor();
    const cover = frame.locator('#corona');
    await page.waitForFunction(() => document.querySelector('[data-project="glyph-corona-studio"] iframe').contentDocument.getElementById('corona')?.dataset.mark === 'image');
    assert.equal(await cover.getAttribute('data-renderer'), 'WebGL');
    assert.equal(await cover.getAttribute('data-motion'), 'idle');
    await settle(cover);
    await cover.hover(); await page.waitForTimeout(250);
    assert.equal(await cover.getAttribute('data-motion'), 'flowing');
    const a = await frames(cover); await page.waitForTimeout(250); assert.ok(await frames(cover) > a + 5, 'cover flows while hovered');
    await page.mouse.move(5, 5); await page.waitForTimeout(150);
    assert.equal(await cover.getAttribute('data-motion'), 'idle');
    await settle(cover);
    await card.locator('.card-info').click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.match(page.url(), /background\/glyph-corona-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await page.locator('#search').inputValue(), 'Glyph Corona');
    assert.equal(await page.locator('.card').count(), 1);
    await page.frameLocator('[data-project="glyph-corona-studio"] iframe').locator('body[data-library-ready="true"]').waitFor();
    await page.frameLocator('[data-project="glyph-corona-studio"] iframe').locator('#corona').click();
    await page.waitForURL(/background\/glyph-corona-studio\/index.html/);
    await page.locator('body[data-library-ready="true"]').waitFor();
    await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
    pass(entry + ': category/search/filter, real WebGL cover flows on hover and stops on leave, title/cover navigation, return and refresh');
  }

  const root = page.locator('#corona');
  await page.waitForFunction(() => document.getElementById('corona').dataset.mark === 'image');
  await root.scrollIntoViewIfNeeded(); await page.mouse.move(5, 5); await page.waitForTimeout(300);
  assert.equal(await root.getAttribute('data-motion'), 'flowing', 'detail flows by default');
  assert.equal(await page.locator('#animate').isChecked(), true);
  const g1 = await root.screenshot({ path:path.join(output, 'default-flow-a.png') }); await page.waitForTimeout(700);
  assert.ok(!g1.equals(await root.screenshot({ path:path.join(output, 'default-flow-b.png') })), 'rays evolve by default');
  await page.locator('#animate').uncheck(); await page.waitForTimeout(200);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  pass('detail page flows by default; turning flow off stops on the current frame');
  await settle(root);
  const rest = await root.screenshot({ path:path.join(output, 'rest.png') });
  const box = await root.boundingBox();
  // pointer trail
  for (let i = 0; i <= 8; i++) { await page.mouse.move(box.x + box.width * (.15 + i * .08), box.y + box.height * (.7 - Math.sin(i / 2) * .1)); await page.waitForTimeout(30); }
  assert.equal(await root.getAttribute('data-motion'), 'active');
  const trail = await root.screenshot({ path:path.join(output, 'trail.png') });
  assert.ok(!rest.equals(trail), 'trail changes glyphs');
  await page.mouse.move(5, 5); await page.waitForTimeout(1500);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  await settle(root);
  pass('pointer trail flickers glyphs, decays within 1.1s and stops drawing');
  // click ripple
  await page.mouse.click(box.x + box.width * .3, box.y + box.height * .4); await page.waitForTimeout(350);
  assert.equal(await root.getAttribute('data-motion'), 'active');
  await root.screenshot({ path:path.join(output, 'ripple.png') });
  await page.mouse.move(5, 5); await page.waitForTimeout(2500);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  await settle(root);
  pass('click ripple expands and fades out within 2.2s, then the loop stops');
  // opening
  await page.locator('#opening').click(); await page.waitForTimeout(450);
  assert.equal(await root.getAttribute('data-motion'), 'opening');
  assert.match(await page.locator('#state').textContent(), /开场中/);
  await root.screenshot({ path:path.join(output, 'opening-early.png') });
  await page.waitForTimeout(900); await root.screenshot({ path:path.join(output, 'opening-mid.png') });
  await page.waitForTimeout(2600);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  await settle(root);
  await root.screenshot({ path:path.join(output, 'opening-end.png') });
  pass('opening flips glyphs outward from the mark and settles to a still frame');
  // continuous flow only on request
  await page.locator('#animate').check(); await page.waitForTimeout(300);
  assert.equal(await root.getAttribute('data-motion'), 'flowing');
  const f1 = await root.screenshot(); await page.waitForTimeout(600);
  const f2 = await root.screenshot({ path:path.join(output, 'flowing.png') });
  assert.ok(!f1.equals(f2), 'rays evolve while flowing');
  await page.locator('#animate').uncheck(); await page.waitForTimeout(200);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  await settle(root);
  pass('light flow toggles back on and stops again when disabled');
  // keyboard
  await root.focus(); await page.waitForTimeout(100);
  assert.equal(await root.getAttribute('data-motion'), 'idle', 'focus alone does nothing');
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  assert.equal(await root.getAttribute('data-motion'), 'active');
  await page.waitForTimeout(2400); assert.equal(await root.getAttribute('data-motion'), 'idle');
  pass('keyboard Enter sends a ripple from the centre; focus alone does not animate');
  // reduced motion
  await page.emulateMedia({ reducedMotion:'reduce' }); await page.waitForTimeout(100);
  await page.locator('#opening').click(); await page.waitForTimeout(150);
  assert.equal(await root.getAttribute('data-motion'), 'idle', 'no opening when reduced');
  await page.locator('#animate').check(); await page.waitForTimeout(150);
  assert.equal(await root.getAttribute('data-motion'), 'idle', 'no flow when reduced');
  await page.locator('#animate').uncheck();
  await root.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  assert.equal(await root.getAttribute('data-motion'), 'idle', 'no ripple when reduced');
  await page.mouse.move(box.x + box.width * .4, box.y + box.height * .5); await page.mouse.move(box.x + box.width * .6, box.y + box.height * .5); await page.waitForTimeout(80);
  assert.equal(await root.getAttribute('data-motion'), 'active', 'trail flicker kept');
  await page.mouse.move(5, 5); await page.waitForTimeout(1400);
  assert.equal(await root.getAttribute('data-motion'), 'idle');
  await page.emulateMedia({ reducedMotion:'no-preference' });
  pass('reduced motion: no opening, flow or ripple; local trail flicker kept and settles');
  // shapes
  for (const mark of ['ring', 'diamond', 'circle', 'none', 'image']) {
    await page.locator('#mark').selectOption(mark);
    await page.waitForFunction(value => document.getElementById('corona').dataset.mark === value, mark);
    if (mark !== 'image') await root.screenshot({ path:path.join(output, 'mark-' + mark + '.png') });
  }
  assert.equal(await page.locator('#knockout').isDisabled(), false);
  pass('mark shapes ring/diamond/circle/none/image rebuild their distance fields');
  // edited delivery
  await page.locator('#cell').fill('16'); await page.locator('#markSize').fill('0.28'); await page.locator('#seed').fill('42');
  await page.locator('#phrase').fill('hello@31library  ');
  await page.locator('#ink').fill('#ffd7a0');
  const edited = await root.evaluate(node => node.libraryComponent.getConfig());
  assert.equal(edited.phrase, 'HELLO@31LIBRARY  ');
  await root.screenshot({ path:path.join(output, 'edited.png') });
  await page.locator('#code-tab').click();
  await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"cell":16'));
  await page.locator('#copy-code').click();
  await page.waitForFunction(() => document.querySelector('.delivery-status').dataset.state === 'success');
  const snippet = await page.evaluate(() => navigator.clipboard.readText());
  for (const part of ['"cell":16', '"markSize":0.28', '"seed":42', '"ink":"#ffd7a0"', '"image":"data:image/png;base64,']) assert.ok(snippet.includes(part), 'snippet has ' + part);
  assert.ok(!snippet.includes('class="main-shell"') && !snippet.includes('assets/icons'));
  await page.locator('#copy-prompt').click();
  await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(prompt.includes('字符行高 16 px') && prompt.includes('构图种子 42') && prompt.includes('#ffd7a0'));
  assert.ok(!/smaili|three.js|参考/.test(prompt), 'prompt names no source site');
  const waiting = page.waitForEvent('download'); await page.locator('#download').click();
  const download = await waiting, downloaded = path.join(output, 'glyph-corona.html'); await download.saveAs(downloaded);
  assert.ok((await fs.readFile(downloaded, 'utf8')).includes('"cell":16'));
  pass('edited parameters reach the code panel, real clipboard code (logo embedded as data URI), prompt and downloaded HTML');
  await page.locator('#reset').click();
  assert.equal(await page.locator('#code-panel').isVisible(), true, 'reset keeps the code tab');
  const restored = await root.evaluate(node => node.libraryComponent.getConfig());
  assert.equal(restored.cell, 12); assert.equal(restored.seed, 916); assert.equal(restored.ink, '#ffffff'); assert.equal(restored.animate, true);
  await page.locator('#preview-tab').click(); await page.waitForTimeout(300);
  assert.equal(await root.getAttribute('data-motion'), 'flowing', 'reset restores default flow');
  pass('reset restores defaults including flow on, and keeps the selected tab');
  // offline example
  const example = await context.newPage(); observe(example);
  await example.goto(pathToFileURL(downloaded).href);
  const exportRoot = example.locator('.library-glyph-corona');
  await example.waitForFunction(() => document.querySelector('.library-glyph-corona').dataset.mark === 'image');
  assert.equal(await exportRoot.getAttribute('data-renderer'), 'WebGL');
  const exported = await exportRoot.evaluate(node => node.libraryComponent.getConfig());
  assert.deepEqual({ ...exported, image:'' }, { ...edited, image:'' });
  const eb = await exportRoot.boundingBox();
  await example.mouse.click(eb.x + eb.width * .5, eb.y + eb.height * .3); await example.waitForTimeout(200);
  assert.equal(await exportRoot.getAttribute('data-motion'), 'active');
  await exportRoot.screenshot({ path:path.join(output, 'export-ripple.png') });
  await example.mouse.move(0, 0); await example.waitForTimeout(2600);
  assert.equal(await exportRoot.getAttribute('data-motion'), 'idle');
  await example.close(); await page.bringToFront();
  pass('downloaded example runs offline with the edited parameters, embedded logo and real interaction');
  // integrate the copied component twice
  await page.evaluate(snippet => {
    const fragment = new DOMParser().parseFromString(snippet, 'text/html');
    const host = document.createElement('section'); host.id = 'corona-integration'; host.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:1000px;margin:24px auto';
    const markup = fragment.querySelector('.library-glyph-corona').outerHTML;
    host.innerHTML = markup + markup; document.querySelector('main').append(host);
    document.head.append(fragment.querySelector('style').cloneNode(true));
    (0, eval)(fragment.querySelector('script').textContent);
  }, snippet);
  const pair = page.locator('#corona-integration .library-glyph-corona');
  await pair.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
  const pb = await pair.first().boundingBox();
  await page.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2); await page.waitForTimeout(150);
  assert.equal(await pair.first().getAttribute('data-motion'), 'active');
  assert.equal(await pair.nth(1).getAttribute('data-motion'), 'idle');
  await pair.first().evaluate(node => node.libraryComponent.destroy());
  assert.equal(await pair.first().getAttribute('data-motion'), 'destroyed');
  const dead = await frames(pair.first());
  await page.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2); await page.waitForTimeout(200);
  assert.equal(await frames(pair.first()), dead);
  const qb = await pair.nth(1).boundingBox();
  await page.mouse.click(qb.x + qb.width / 2, qb.y + qb.height / 2); await page.waitForTimeout(150);
  assert.equal(await pair.nth(1).getAttribute('data-motion'), 'active');
  await page.evaluate(() => { document.querySelectorAll('#corona-integration .library-glyph-corona').forEach(node => node.libraryComponent?.destroy()); document.getElementById('corona-integration').remove(); });
  pass('copied component integrates twice in an existing page; instances run independently and destroy stops drawing');
  // narrow layout and touch
  await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => { scrollTo(0, 0); return document.fonts.ready; }); await page.waitForTimeout(600);
  await page.screenshot({ path:path.join(output, 'mobile.png'), fullPage:true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.locator('#animate').uncheck();
  await root.scrollIntoViewIfNeeded();
  const mb = await root.boundingBox();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:mb.x + mb.width * .5, y:mb.y + mb.height * .3 }] });
  await page.waitForTimeout(100); assert.equal(await root.getAttribute('data-motion'), 'active');
  await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
  await page.waitForTimeout(2600); assert.equal(await root.getAttribute('data-motion'), 'idle');
  pass('390px layout has no horizontal overflow; touch press sends a ripple that settles');
  await page.setViewportSize({ width:1440, height:1100 });
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path:path.join(output, 'studio.png'), fullPage:true });
  assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
  pass('no console errors or failed requests');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  await fs.mkdir(output, { recursive:true }); await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser?.close();
});
