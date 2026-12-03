const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const output = path.resolve(__dirname, '../output/smoky-text');
const report = { checks:[], errors:[], badResponses:[] };
let browser;
const pass = message => { report.checks.push(message);console.log('PASS:', message); };
async function main() {
    await fs.mkdir(output, { recursive:true });
    browser = await chromium.launch({ headless:true, ...(process.platform === 'win32' ? { channel:'msedge' } : {}) });
    const context = await browser.newContext({ viewport:{ width:1440, height:1000 }, reducedMotion:'no-preference', permissions:['clipboard-read','clipboard-write'], acceptDownloads:true });
    const page = await context.newPage();
    context.on('page', p => {
        p.on('pageerror', error => report.errors.push(error.message));
        p.on('response', response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    });
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    const root = () => page.locator('#smoky-text');
    const glyphs = () => page.locator('#smoky-text .library-smoky-text-char');
    async function ready(url) {
        await page.goto(url);await page.locator('body[data-library-ready="true"]').waitFor();
        await page.evaluate(() => document.fonts.ready);
    }
    async function still() {
        assert.equal(await root().getAttribute('data-playing'), 'false');
        assert.equal(await glyphs().evaluateAll(nodes => nodes.reduce((sum, node) => sum + node.getAnimations().length, 0)), 0);
    }
    async function active() {
        await page.waitForFunction(() => document.querySelector('#smoky-text').dataset.playing === 'true');
        assert.ok(await glyphs().evaluateAll(nodes => nodes.some(node => node.getAnimations().length > 0)));
    }
    async function settled() {
        await page.waitForFunction(() => document.querySelector('#smoky-text').dataset.playing === 'false');await still();
    }
    for (const entry of ['index.html','single-web/components/index.html']) {
        await ready(base + entry);
        await page.locator('[data-category="text"]').click();
        await page.locator('#search').fill('Smoky Text');
        await page.locator('[data-filter="hover"]').click();
        assert.equal(await page.locator('.card').count(), 1);
        const card = page.locator('[data-project="smoky-text-studio"]');
        const cover = page.frameLocator('[data-project="smoky-text-studio"] iframe');
        await cover.locator('body[data-library-ready="true"]').waitFor();
        assert.equal(await cover.locator('#preview-panel').getAttribute('data-theme'), 'light');
        await cover.locator('.field').hover();
        assert.equal(await cover.locator('#smoky-text').getAttribute('data-playing'), 'true');
        assert.ok(await cover.locator('.library-smoky-text-char').evaluateAll(nodes => nodes.some(node => node.getAnimations().length)));
        await page.locator('#search').hover();
        assert.equal(await cover.locator('#smoky-text').getAttribute('data-playing'), 'false');
        await card.locator('.card-info').click();
        await page.locator('body[data-library-ready="true"]').waitFor();
        assert.ok(page.url().includes('/text/smoky-text-studio/index.html'));
        assert.equal(await glyphs().count(), 10);
        assert.equal(await page.locator('#text').getAttribute('type'), 'text');
        assert.equal(await page.locator('#smoky-text br').count(), 0);
        assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'light');
        assert.equal(await page.locator('[data-stage-theme="light"]').getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('#fontSize').inputValue(), '32');
        assert.equal(await page.locator('.library-smoky-text-content').evaluate(node => getComputedStyle(node).fontSize), '32px');
        assert.equal(await page.locator('#replay').count(), 0);
        await active();await settled();
        await page.locator('.breadcrumbs a').first().click();
        await page.locator('body[data-library-ready="true"]').waitFor();
        assert.equal(await page.locator('#search').inputValue(), 'Smoky Text');
        await page.locator('[data-project="smoky-text-studio"] .card-info').click();
        await page.locator('body[data-library-ready="true"]').waitFor();
        pass(entry + ': category/search/filter, light interactive cover, leave reset, detail and return');
    }
    await page.evaluate(() => document.fonts.ready);
    await active();
    await page.waitForTimeout(450);
    const middle = await glyphs().first().evaluate(node => ({ color:getComputedStyle(node).color, shadow:getComputedStyle(node).textShadow, transform:getComputedStyle(node).transform, opacity:getComputedStyle(node).opacity }));
    assert.equal(middle.color, 'rgba(0, 0, 0, 0)');
    assert.notEqual(middle.transform, 'none');assert.notEqual(middle.shadow, 'none');
    await page.screenshot({ path:path.join(output,'during.png'), fullPage:true });
    await settled();
    await page.screenshot({ path:path.join(output,'after.png'), fullPage:true });
    const trigger = page.locator('#smoky-text .library-smoky-text-trigger');
    await trigger.hover();await active();await settled();
    await trigger.focus();await page.keyboard.press('Enter');await active();await settled();
    await page.keyboard.press('Space');await active();
    await page.locator('#reset').click();await still();
    await page.waitForTimeout(500);await still();
    pass('default autoplay once, no replay toolbar, hover/Enter/Space, visible smoke motion, final crisp state, no loop and still reset');

    await page.locator('#text').fill('SMOKE INTO CLEAR TYPE');
    await page.locator('#position').selectOption('topLeft');
    await page.locator('#animationMode').selectOption('singleLine');
    await page.locator('#duration').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
    await page.locator('#delay').focus();await page.keyboard.press('ArrowRight');
    await page.locator('[data-stage-theme="light"]').click();await still();
    await page.locator('.library-smoky-text-trigger').click();await active();
    const delays = await glyphs().evaluateAll(nodes => nodes.filter(node => node.textContent === 'S' || node.textContent === 'C').map(node => node.style.animationDelay));
    assert.ok(parseFloat(delays[1]) > parseFloat(delays[0]));
    assert.match(await glyphs().first().evaluate(node => node.style.animationName), /^smt-tl/);
    await settled();
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('SMOKE INTO'));
    await page.locator('#copy-code').click();
    await page.waitForFunction(() => document.querySelector('.delivery-status')?.dataset.state === 'success');
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(snippet.includes('SMOKE INTO CLEAR TYPE'));
    assert.ok(snippet.includes('"duration":0.4'));assert.ok(snippet.includes('"delay":0.1'));
    assert.ok(snippet.includes('"color":"#3f3f46"'));
    assert.ok(snippet.includes('"fontSize":32'));
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('SMOKE INTO CLEAR TYPE'));assert.ok(prompt.includes('"delay":0.1'));
    const downloadEvent = page.waitForEvent('download');await page.locator('#download').click();
    const download = await downloadEvent;
    const file = path.join(output,'smoky-text.html');await download.saveAs(file);
    const example = await context.newPage();await example.goto(pathToFileURL(file).href);
    await example.locator('.library-smoky-text-char').first().waitFor();
    assert.equal(await example.locator('.library-header').count(), 0);
    assert.equal(await example.locator('.library-smoky-text').getAttribute('data-playing'), 'true');
    await example.waitForFunction(() => document.querySelector('.library-smoky-text').dataset.playing === 'false');
    await example.waitForTimeout(200);
    assert.equal(await example.locator('.library-smoky-text').getAttribute('data-playing'), 'false');
    const existing = await context.newPage();
    await existing.setContent('<style>body{color:rgb(12,34,56)}p{font-size:19px}</style><p id="host">Existing page</p>' + snippet);
    await existing.evaluate(() => {
        const original = document.querySelector('.library-smoky-text');
        const second = original.cloneNode(true);document.body.append(second);
        LibrarySmokyText.mount(second, { text:'SECOND', color:'#ff0000', duration:2, autoplay:false });
    });
    await existing.locator('.library-smoky-text-trigger').first().click();
    assert.equal(await existing.locator('.library-smoky-text').nth(1).getAttribute('data-playing'), 'false');
    assert.equal(await existing.locator('#host').evaluate(node => getComputedStyle(node).color), 'rgb(12, 34, 56)');
    await existing.locator('.library-smoky-text-trigger').nth(1).click();
    await existing.locator('.library-smoky-text').first().evaluate(node => node.libraryComponent.destroy());
    assert.equal(await existing.locator('style[data-smoky-text]').count(), 1);
    assert.equal(await existing.locator('.library-smoky-text').nth(1).getAttribute('data-playing'), 'true');
    await existing.close();await example.close();await page.bringToFront();
    pass('edited single-line text/direction/timing/color reflected in actual clipboard, prompt and offline download; snippet in existing page, two independent instances and destruction');

    await page.locator('#reset').click();
    assert.equal(await page.locator('#code-panel').isVisible(), true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'light');
    await page.locator('#preview-tab').click();await still();
    assert.equal(await page.locator('#fontSize').inputValue(), '32');
    await page.setViewportSize({ width:390, height:844 });
    await page.locator('#preview-panel').scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.ok(await page.locator('#smoky-text').evaluate(node => {
        const bounds = node.getBoundingClientRect();
        return [...node.querySelectorAll('.library-smoky-text-word')].every(word => {
            const box = word.getBoundingClientRect();return box.left >= bounds.left && box.right <= bounds.right;
        });
    }), 'the complete default word stays inside the mobile preview');
    await page.screenshot({ path:path.join(output,'mobile.png'), fullPage:true });
    await page.locator('#text').fill('ONE TWO THREE FOUR FIVE SIX');
    await page.locator('#animationMode').selectOption('singleLine');
    const lineLayout = await page.locator('.library-smoky-text-content').evaluate(node => ({
        width:node.clientWidth, scrollWidth:node.scrollWidth,
        lines:new Set([...node.querySelectorAll('.library-smoky-text-word:not(.library-smoky-text-space)')].map(word => word.offsetTop)).size
    }));
    assert.equal(lineLayout.lines, 1);
    assert.ok(lineLayout.scrollWidth <= lineLayout.width + 1, 'long text shrinks to fit the mobile preview');
    await page.locator('.library-smoky-text-trigger').click();await active();
    await settled();
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.locator('.library-smoky-text-trigger').click();await still();
    assert.notEqual(await glyphs().first().evaluate(node => getComputedStyle(node).textShadow), 'none');
    await page.emulateMedia({ reducedMotion:'no-preference' });
    const touchContext = await browser.newContext({ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true });
    const touchPage = await touchContext.newPage();
    await touchPage.goto(base + 'single-web/components/text/smoky-text-studio/index.html');
    await touchPage.locator('body[data-library-ready="true"]').waitFor();
    await touchPage.locator('.library-smoky-text-trigger').tap();
    assert.equal(await touchPage.locator('#smoky-text').getAttribute('data-playing'), 'true');
    await touchContext.close();
    await page.reload();await page.locator('body[data-library-ready="true"]').waitFor();await active();await settled();
    pass('reset preserves theme/tab, mobile layout, long text fits one line, reduced motion, touch tap and deep-link refresh');
    assert.deepEqual(report.errors, []);assert.deepEqual(report.badResponses, []);
}
main().catch(error => { report.failure = error.stack;console.error(error);process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output, { recursive:true });await fs.writeFile(path.join(output,'report.json'), JSON.stringify(report,null,2));await browser?.close();
});
