/* Run after npm run build and npm run preview. Exercises the real compiled studio and its delivered component. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const detail = new URL('single-web/components/button/download-button-studio/index.html', base).href;
const output = path.resolve(__dirname, '../output/download-button');
const report = { checks: [], errors: [], badResponses: [] };
let browser;
const pass = name => { report.checks.push(name); console.log('PASS:', name); };
async function main() {
    await fs.mkdir(output, { recursive: true });
    browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    const ready = async () => page.locator('body[data-library-ready="true"]').waitFor();
    const state = async value => page.waitForFunction(value => document.querySelector('#download-component')?.dataset.state === value, value);
    const button = page.locator('#download-component button');
    const range = async (id, value) => page.locator('#' + id).evaluate((node, value) => {
        node.value = String(value); node.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);

    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await page.goto(new URL(entry, base).href); await ready();
        await page.locator('[data-category="button"]').click();
        await page.locator('#search').fill('Download Button');
        await page.locator('[data-filter="press"]').click();
        const card = page.locator('[data-project="download-button-studio"]');
        assert.equal(await page.locator('.card').count(), 1);
        const cover = page.frameLocator('[data-project="download-button-studio"] iframe');
        await cover.locator('body[data-library-ready="true"]').waitFor();
        assert.equal(await cover.locator('#download-component').getAttribute('data-state'), 'idle');
        await cover.locator('.stage').hover();
        await cover.locator('#download-component[data-state="loading"]').waitFor();
        await page.locator('#search').hover();
        await cover.locator('#download-component[data-state="idle"]').waitFor();
        if (entry === 'index.html') await cover.locator('button.library-download-button').click();
        else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(), 'Download Button');
        assert.equal(await page.locator('.card').count(), 1);
        await page.reload(); await ready();
        pass(entry + ': search/category/press, genuine hover/leave, cover or title navigation, return and refresh');
    }

    await page.goto(detail); await ready();
    await page.waitForTimeout(800);
    await state('idle');
    await button.click(); await state('loading');
    await page.waitForTimeout(400);
    assert.ok((await page.locator('#download-component').evaluate(node => node.libraryComponent.progress)) > 0);
    await button.click(); await state('idle');
    await page.waitForTimeout(350); await state('idle');
    await button.focus(); await page.keyboard.press('Enter'); await state('loading');
    await page.keyboard.press('Escape'); await state('idle');
    await page.locator('#resetAfter').focus(); await page.keyboard.press('Home');
    await page.evaluate(() => {
        window.openCount = 0;
        document.querySelector('#download-component').addEventListener('library-download-open', () => window.openCount++);
    });
    await button.click(); await state('done');
    assert.equal(await button.getAttribute('aria-label'), 'Open');
    await button.click(); assert.equal(await page.evaluate(() => window.openCount), 1);
    await page.waitForTimeout(500); await state('done');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(output, 'desktop-done.png'), fullPage: true });
    pass('idle, genuine clicks, cancel, keyboard Enter/Escape, full progress, persistent done and Open event');

    await page.locator('#controlled').check();
    await button.click(); await state('loading');
    await range('progress', 63);
    await page.waitForFunction(() => document.querySelector('#download-component').libraryComponent.progress > .62);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(output, 'desktop-progress.png') });
    await range('progress', 100);
    await range('progress', 20); // A late completion must not win over a newer progress update.
    await page.waitForTimeout(400); await state('loading');
    await range('progress', 100); await state('done');
    await page.locator('#reset').click();
    await page.locator('#controlled').check();
    await button.click(); await range('progress', 100); await button.click();
    await page.waitForTimeout(400); await state('idle');
    pass('controlled progress, regressing progress clears stale completion, cancel clears pending completion');

    await page.locator('#reset').click();
    await button.click();
    await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await state('idle');
    await button.click(); await state('done');
    await state('idle');
    await page.locator('[data-stage-theme="dark"]').click();
    await page.locator('#label').fill('Get file');
    await page.locator('#doneLabel').fill('View file');
    await range('duration', 5.7); await range('resetAfter', 0);
    await page.locator('#size').selectOption('lg');
    await page.locator('#successColor').fill('#2563eb');
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('5.7'));
    await page.locator('#copy-code').click();
    await page.waitForFunction(() => document.querySelector('.delivery-status')?.dataset.state === 'success');
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    for (const text of ['Get file', 'View file', '5.7', '#2563eb', 'data-appearance="dark"', 'data:image/svg+xml;base64,', 'Inter font license']) assert.ok(snippet.includes(text), text);
    assert.ok(!snippet.includes('class="library-header"'));
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('5.7') && prompt.includes('Get file') && prompt.includes('dark'));
    const downloading = page.waitForEvent('download'); await page.locator('#download').click();
    const download = await downloading;
    assert.equal(await download.failure(), null);
    const offlinePath = path.join(output, download.suggestedFilename()); await download.saveAs(offlinePath);
    await fs.writeFile(path.join(output, 'component.html'), snippet);
    await page.locator('#reset').click();
    assert.equal(await page.locator('#code-panel').isVisible(), true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('#label').inputValue(), 'Download');
    pass('blur cancellation, automatic reset, edited code/clipboard/prompt/download, reset preserves theme and code tab');

    await page.locator('#preview-tab').click();
    await page.locator('[data-stage-theme="light"]').click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#label').fill('A longer download label');
    await page.locator('#preview-tab').focus();
    await page.waitForTimeout(800);
    assert.ok(await button.evaluate(node => node.clientWidth >= node.querySelector('.library-download-content').scrollWidth - 1), 'long label fits its button');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(output, 'mobile.png'), fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.reload(); await ready(); await state('idle');
    pass('390px layout, long label and deep-link refresh');

    // Embed the actual clipboard component twice into an existing page, including unrelated controls.
    const embedded = await context.newPage();
    embedded.on('pageerror', error => report.errors.push(error.message));
    await embedded.setContent('<!doctype html><html><body><button id="existing">Existing button</button><main id="host">' + snippet.replace('<div class="library-download" data-appearance="dark"></div>', '<div class="library-download" data-appearance="dark"></div><div class="library-download" data-appearance="dark"></div>') + '</main></body></html>');
    const instances = embedded.locator('.library-download');
    assert.equal(await instances.count(), 2);
    await instances.nth(0).locator('button').click();
    assert.equal(await instances.nth(0).getAttribute('data-state'), 'loading');
    assert.equal(await instances.nth(1).getAttribute('data-state'), 'idle');
    assert.notEqual(await embedded.locator('#existing').evaluate(node => getComputedStyle(node).borderRadius), '999px');
    await embedded.evaluate(() => {
        const roots = document.querySelectorAll('.library-download');
        roots[0].libraryComponent.destroy();
        roots[1].libraryComponent.update({ progress: 0, resetAfter: 0 });
    });
    await instances.nth(1).locator('button').click();
    await embedded.evaluate(() => document.querySelectorAll('.library-download')[1].libraryComponent.update({ progress: 1 }));
    await embedded.waitForFunction(() => document.querySelectorAll('.library-download')[1].dataset.state === 'done');
    await instances.nth(0).locator('button').click();
    assert.equal(await instances.nth(0).getAttribute('data-state'), 'idle');
    await embedded.waitForTimeout(400);
    assert.equal(await instances.nth(0).getAttribute('data-state'), 'idle');
    await embedded.close();
    pass('actual exported component: existing-page style isolation, independent instances and destroyed instance inert');

    const offline = await context.newPage();
    offline.on('pageerror', error => report.errors.push(error.message));
    await offline.route('http**/*', route => route.abort());
    await offline.goto(pathToFileURL(offlinePath).href);
    assert.equal(await offline.locator('.library-download').getAttribute('data-state'), 'idle');
    await offline.locator('button').click();
    await offline.locator('.library-download[data-state="loading"]').waitFor();
    await offline.close();
    pass('downloaded HTML opens offline with embedded font/icons and operates');

    const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    const touch = await touchContext.newPage(); await touch.goto(detail);
    touch.on('pageerror', error => report.errors.push(error.message));
    await touch.locator('body[data-library-ready="true"]').waitFor();
    const touchRoot = touch.locator('#download-component');
    await touchRoot.locator('button').tap(); await touch.locator('#download-component[data-state="done"]').waitFor();
    assert.equal(await touchRoot.locator('.library-download-arrow').evaluate(node => getComputedStyle(node).animationName), 'none');
    await touch.locator('#reset').tap();
    await touchRoot.locator('button').tap(); await touchRoot.locator('button').tap();
    assert.equal(await touchRoot.getAttribute('data-state'), 'idle');
    await touch.evaluate(() => scrollTo(0, 0));
    await touch.screenshot({ path: path.join(output, 'mobile-touch.png'), fullPage: true });
    await touchContext.close();
    pass('touch tap start/cancel, reduced motion completion and no arrow loop');
    assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output, { recursive: true });
    await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
    await browser?.close();
});
