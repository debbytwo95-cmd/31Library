/* Build first, then run against the repository's Vite preview server. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const output = path.resolve(__dirname, '../output/color-picker');
const base = process.env.LIBRARY_PREVIEW || 'http://127.0.0.1:8181/31Library/';
const detail = base + 'single-web/components/input/color-picker-studio/index.html';
const report = { checks: [], errors: [], badResponses: [], motion: {}, manualChecks: [{ name: '系统 EyeDropper 实际选色', status: '未验证', reason: '桌面浏览器控制服务未返回可用窗口；自动化检查不替代系统取色界面实际拾取。' }] };
let browser;
const pass = text => { report.checks.push(text); console.log('PASS:', text); };
async function main() {
    await fs.mkdir(output, { recursive: true });
    browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'no-preference', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) report.badResponses.push(response.status() + ' ' + response.url()); });
    async function ready(url) { await page.goto(url); await page.locator('body[data-library-ready=true]').waitFor(); }
    const picker = page.locator('#color-picker');
    const trigger = picker.locator('.cp-trigger');
    const panel = picker.locator('.cp-panel');
    const input = picker.locator('.cp-input');
    const state = () => picker.evaluate(node => node.libraryComponent.snapshot());
    async function settledOpen() {
        await page.waitForFunction(() => {
            const panel = document.querySelector('#color-picker .cp-panel');
            return panel && /^inset\(0px(?: 0px){0,3} round 26px\)$/.test(panel.style.clipPath);
        });
    }
    async function open() { await trigger.click(); await settledOpen(); }
    async function typeColor(value) { await input.fill(value); await input.press('Enter'); }
    async function drag(selector, from, to) {
        const box = await picker.locator(selector).boundingBox();
        await page.mouse.move(box.x + box.width * from[0], box.y + box.height * from[1]);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * to[0], box.y + box.height * to[1], { steps: 9 });
        await page.mouse.up();
    }
    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await ready(base + entry);
        await page.locator('button.category[data-category=input]').click();
        await page.locator('#search').fill('color picker');
        const card = page.locator('.card').filter({ hasText: 'Color Picker' });
        await card.waitFor();
        const frame = card.frameLocator('iframe');
        await frame.locator('body[data-library-ready=true]').waitFor();
        const frameBox = await card.locator('iframe').boundingBox();
        const triggerBox = await frame.locator('.cp-trigger').boundingBox();
        await page.mouse.move(triggerBox.x + 15, triggerBox.y + 15);
        await page.waitForTimeout(450);
        assert.equal(await frame.locator('.cp-trigger').getAttribute('aria-expanded'), 'true');
        await page.mouse.move(frameBox.x - 8, frameBox.y + 15);
        await page.waitForTimeout(450);
        assert.equal(await frame.locator('.cp-trigger').getAttribute('aria-expanded'), 'false');
        await card.locator('a').click();
        await page.locator('body[data-library-ready=true]').waitFor();
        assert.equal(page.url().split('?')[0], detail);
        await page.locator('.topbar a').first().click();
        await page.locator('.card').filter({ hasText: 'Color Picker' }).waitFor();
        assert.equal(await page.locator('#search').inputValue(), 'color picker');
        pass(entry + ': search, input category, hover/reset cover, detail link and return state');
    }
    await ready(detail);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'closed.png') });
    // Slow rhythm makes the live intermediate clip observable without reduced motion.
    await page.locator('#motionMs').fill('800');
    await trigger.click();
    await page.waitForTimeout(90);
    report.motion.intermediate = await panel.evaluate(node => ({ clip: node.style.clipPath, opacity: node.querySelector('.cp-body').style.opacity }));
    assert.ok(!report.motion.intermediate.clip.startsWith('inset(0px 0px 0px'));
    assert.ok(!report.motion.intermediate.clip.includes(' 0px 0px round 22px'));
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'opening.png') });
    await settledOpen();
    report.motion.open = await panel.getAttribute('style');
    const stageBox = await page.locator('#preview-panel').boundingBox(), openBox = await panel.boundingBox();
    assert.ok(stageBox.y + stageBox.height - openBox.y - openBox.height >= 32, 'expanded panel has at least 32px bottom clearance');
    assert.ok(await picker.locator('.cp-add img').getAttribute('src').then(src => src.includes('plus-03.svg')));
    assert.equal(await picker.locator('.cp-add').textContent(), '');
    assert.equal(await picker.locator('.cp-add img').evaluate(node => node.complete && node.naturalWidth > 0), true);
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'open.png') });
    const initial = await state();
    await drag('.cp-area', [.8, .2], [.34, .58]);
    assert.notEqual((await state()).value, initial.value);
    const beforeHue = (await state()).value;
    await drag('.cp-hue', [.2, .5], [.83, .5]);
    assert.notEqual((await state()).value, beforeHue);
    await drag('.cp-alpha', [.9, .5], [.4, .5]);
    assert.equal((await state()).value.length, 9);
    await picker.getByRole('slider', { name: '不透明度', exact: true }).press('End');
    assert.equal((await state()).value.length, 7);
    await picker.getByRole('slider', { name: '色相', exact: true }).press('Home');
    assert.equal(await picker.getByRole('slider', { name: '色相', exact: true }).getAttribute('aria-valuenow'), '0');
    await picker.getByRole('slider', { name: '色相', exact: true }).press('PageUp');
    assert.equal(await picker.getByRole('slider', { name: '色相', exact: true }).getAttribute('aria-valuenow'), '10');
    await picker.getByRole('slider', { name: '饱和度与亮度', exact: true }).press('Shift+ArrowRight');
    pass('normal motion: intermediate clip, settled panel, 2D/hue/alpha drag and keyboard sliders');
    for (const [value, expected] of [['#1234', '#11223344'], ['rgb(255, 0, 0)', '#FF0000'], ['hsl(120 100% 50% / 50%)', '#00FF0080'], ['oklch(62.8% 0.258 29.23)', '#FF0000']]) {
        await typeColor(value);
        const actual = (await state()).value;
        if (value.startsWith('oklch')) assert.ok(/^#FF0[0-3]0[0-3]$/.test(actual), actual);
        else assert.equal(actual, expected);
    }
    await typeColor('not a color'); assert.equal(await input.getAttribute('aria-invalid'), 'true');
    await input.press('Escape'); assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await input.getAttribute('aria-invalid'), null);
    await input.press('Escape');
    await page.waitForFunction(() => document.querySelector('#color-picker .cp-float').hidden);
    assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
    await open();
    for (const next of ['rgb', 'hsl', 'oklch', 'hex']) {
        await picker.locator('.cp-format').click();
        assert.equal((await state()).defaultFormat, next);
        assert.equal(await picker.locator('.cp-morph').isVisible(), true);
        await picker.locator('.cp-morph').waitFor({ state: 'hidden' });
        assert.equal(await picker.locator('.cp-morph').isVisible(), false);
    }
    await typeColor('#000000');
    await page.waitForTimeout(600);
    assert.equal(await picker.locator('.cp-ratio').textContent(), '21.00:1');
    assert.equal(await picker.locator('.cp-grade').textContent(), 'AAA');
    await typeColor('#FFFFFF80'); await page.waitForTimeout(600);
    assert.equal(await picker.locator('.cp-ratio').textContent(), '1.00:1');
    pass('four color formats, invalid draft/shake, two-stage Escape, format morph, composited contrast');
    for (const value of ['#FF0000', '#00FF00', '#0000FF']) {
        await typeColor(value); await picker.locator('.cp-add').click();
    }
    assert.deepEqual((await state()).swatches.map(s => s.color), ['#0000FF', '#00FF00', '#FF0000']);
    assert.deepEqual(await picker.locator('.cp-swatch .cp-chip > span').evaluateAll(nodes => nodes.map(node => node.style.background)), ['rgb(0, 0, 255)', 'rgb(0, 255, 0)', 'rgb(255, 0, 0)']);
    await picker.locator('.cp-swatch').first().press('Alt+ArrowRight');
    assert.deepEqual((await state()).swatches.map(s => s.color), ['#00FF00', '#0000FF', '#FF0000']);
    await picker.locator('.cp-swatch').nth(1).press('Delete');
    assert.equal((await state()).swatches.length, 2);
    const swatches = picker.locator('.cp-swatch');
    const s1 = await swatches.first().boundingBox(), s2 = await swatches.last().boundingBox();
    await page.mouse.move(s1.x + 15, s1.y + 15); await page.mouse.down();
    await page.mouse.move(s2.x + s2.width + 8, s2.y + 15, { steps: 10 }); await page.mouse.up();
    assert.equal((await state()).swatches[0].color, '#FF0000');
    await picker.locator('.cp-swatch').first().click(); assert.equal((await state()).value, '#FF0000');
    await picker.locator('.cp-done').click();
    await page.locator('#maxSwatches').fill('1');
    assert.equal((await state()).swatches.length, 1);
    await page.locator('#maxSwatches').fill('7');
    await open();
    for (let i = 0; i < 9; i++) { await typeColor('#' + (0x101010 + i * 0x10101).toString(16)); await picker.locator('.cp-add').click(); }
    assert.equal((await state()).swatches.length, 7);
    pass('save/cap/apply, keyboard remove/reorder/roving focus and actual pointer reorder');
    await picker.locator('.cp-done').click();
    await page.locator('#pickerLabel').fill('Brand');
    await page.locator('#pickerValue').fill('#9A31C0A0'); await page.locator('#pickerValue').press('Enter');
    await page.locator('#pickerFormat').selectOption('oklch');
    await page.locator('#motionMs').fill('660');
    await page.locator('#maxSwatches').fill('3');
    await page.locator('[data-stage-theme=dark]').click();
    const snapshot = await state();
    await page.locator('#code-tab').click(); await page.locator('#source-code').filter({ hasText: 'Brand' }).waitFor();
    await page.locator('#copy-code').click();
    await page.locator('.delivery-status').filter({ hasText: '已复制组件代码' }).waitFor();
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(snippet.includes('"value":"#9A31C0A0"') && snippet.includes('"motionMs":660'));
    assert.ok(snippet.includes('data-appearance="dark"') && snippet.includes('data:image/svg+xml;base64,'));
    assert.ok(!snippet.includes('main-shell') && !snippet.includes('site-header'));
    await page.locator('#copy-prompt').click();
    await page.locator('.delivery-status').filter({ hasText: '已复制提示词' }).waitFor();
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('#9A31C0A0') && prompt.includes('660') && prompt.includes('oklch'));
    const downloading = page.waitForEvent('download'); await page.locator('#download').click();
    const download = await downloading, exported = path.join(output, download.suggestedFilename()); await download.saveAs(exported);
    const html = await fs.readFile(exported, 'utf8');
    assert.ok(html.includes('"maxSwatches":3') && html.includes('"label":"Brand"'));
    assert.ok(html.includes('"addIcon":"data:image/svg+xml;base64,'));
    await page.locator('#reset').click();
    assert.equal(await page.locator('#code-tab').getAttribute('aria-selected'), 'true');
    assert.equal(await picker.getAttribute('data-appearance'), 'dark');
    assert.equal((await state()).value, '#2F6BFF');
    assert.equal((await state()).swatches.length, 0);
    pass('edited color/format/swatches/theme snapshot in code, real clipboard, prompt, download; reset preserves tab/theme');
    const example = await context.newPage();
    example.on('pageerror', error => report.errors.push('export: ' + error.message));
    await example.goto('file:///' + exported.replaceAll('\\', '/'));
    assert.equal(await example.locator('.cp-trigger').getAttribute('aria-expanded'), 'false');
    await example.locator('.cp-trigger').click();
    await example.locator('.cp-area').waitFor(); await example.waitForTimeout(700);
    await example.locator('.cp-input').fill('#135790'); await example.locator('.cp-input').press('Enter');
    assert.equal(await example.locator('.library-color-picker').getAttribute('data-value'), '#135790');
    await example.screenshot({ path: path.join(output, 'export.png'), fullPage: true });
    await example.close();
    // Reuse copied component in the existing page with two independently mounted roots.
    await page.locator('#preview-tab').click();
    await page.evaluate(snippet => {
        const template = document.createElement('template'); template.innerHTML = snippet;
        const host = document.createElement('section'); host.id = 'color-reuse-test'; host.style.cssText = 'display:flex;gap:180px;min-height:500px;padding:80px';
        const style = template.content.querySelector('style').cloneNode(true); host.append(style);
        for (let i = 0; i < 2; i++) { const node = template.content.querySelector('.library-color-picker').cloneNode(true); node.id = 'reuse-' + i; host.append(node); }
        document.querySelector('main').append(host);
        const config = document.querySelector('#color-picker').libraryComponent.snapshot();
        for (const node of host.querySelectorAll('.library-color-picker')) LibraryColorPicker.mount(node, { ...config, value: '#9A31C0A0', label: 'Reuse' });
    }, snippet);
    await page.locator('#reuse-0 .cp-trigger').click(); await page.waitForTimeout(700);
    await page.locator('#reuse-0 .cp-input').fill('#ABCDEF'); await page.locator('#reuse-0 .cp-input').press('Enter');
    assert.equal(await page.locator('#reuse-1').getAttribute('data-value'), '#9A31C0A0');
    await page.locator('#reuse-1 .cp-trigger').click();
    assert.equal(await page.locator('#reuse-0 .cp-trigger').getAttribute('aria-expanded'), 'false');
    await page.evaluate(() => { const root = document.querySelector('#reuse-0'); root.libraryComponent.destroy(); LibraryColorPicker.mount(root, { value: '#102030' }); });
    assert.equal(await page.locator('#reuse-0 .cp-trigger').count(), 1);
    await page.evaluate(() => { for (const root of document.querySelectorAll('#color-reuse-test .library-color-picker')) root.libraryComponent.destroy(); });
    assert.equal(await page.locator('#color-reuse-test button').count(), 0);
    await page.locator('#color-reuse-test').evaluate(node => node.remove());
    pass('offline exported HTML runs; copied isolated CSS in existing page, two instances, remount and destroy');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await trigger.click();
    assert.equal(await panel.evaluate(node => node.style.clipPath), 'none');
    await picker.locator('.cp-format').click(); assert.equal(await picker.locator('.cp-morph').isVisible(), false);
    await picker.getByRole('slider', { name: '不透明度', exact: true }).press('Home');
    assert.equal(await picker.locator('.cp-alpha .cp-sliderThumb').evaluate(node => node.style.left), '0%');
    await picker.locator('.cp-done').click();
    await page.reload(); await page.locator('body[data-library-ready=true]').waitFor();
    assert.equal((await state()).value, '#2F6BFF');
    pass('reduced motion retains full input and skips morph; refresh mounts default closed state');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open();
    const mobile = await panel.boundingBox();
    const mobileStage = await page.locator('#preview-panel').boundingBox();
    assert.ok(mobileStage.y + mobileStage.height - mobile.y - mobile.height >= 32, 'mobile panel bottom clearance');
    assert.ok(mobile.x >= 0 && mobile.x + mobile.width <= 390);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'mobile.png') });
    // Native touch events via Chromium's touchscreen, with scrolling forbidden only on pads.
    const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const touch = await touchContext.newPage(); await touch.goto(detail); await touch.locator('body[data-library-ready=true]').waitFor();
    await touch.locator('.cp-trigger').tap(); await touch.waitForTimeout(700);
    const pad = await touch.locator('.cp-area').boundingBox();
    await touch.touchscreen.tap(pad.x + pad.width * .4, pad.y + pad.height * .5);
    assert.notEqual(await touch.locator('#color-picker').getAttribute('data-value'), '#2F6BFF');
    const session = await touchContext.newCDPSession(touch);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pad.x + 30, y: pad.y + 30 }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pad.x + 120, y: pad.y + 100 }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    assert.equal(await touch.locator('.cp-area').getAttribute('data-active'), null);
    await touch.close(); await touchContext.close();
    pass('390px layout, true touchscreen picking/drag/cancel without stuck active state');
    assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
    pass('no page errors or failed HTTP resources');
    await context.close();
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output, { recursive: true }); await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser?.close();
});
