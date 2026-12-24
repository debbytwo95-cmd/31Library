/* Run against npm run preview after building. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const readCodeDocument = require('./read-code-document.cjs');
const { exampleHTML } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';

async function run(browser) {
    const page = await browser.newPage({ viewport:{ width:1440, height:1000 }, reducedMotion:'no-preference' });
    page.setDefaultTimeout(8000);
    const action = id => page.locator('.rs [data-action="' + id + '"]');
    async function checkToolbar(view) {
        const toolbar = await view.locator('.demo-toolbar').boundingBox();
        const code = await view.locator('.demo-toolbar #copy-code').boundingBox();
        const prompt = await view.locator('.demo-toolbar #copy-prompt').boundingBox();
        assert.ok(Math.abs(code.y - prompt.y) < 1 && Math.abs(code.width - prompt.width) < 1);
        assert.ok(Math.abs(prompt.x - code.x - code.width - 8) < 1);
        assert.ok(Math.abs(prompt.x + prompt.width - toolbar.x - toolbar.width) < 1);
    }
    const tree = page.locator('.rs section > .rs-fold');
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.locator('.library-nav-item').filter({ hasText:'区块' }).click();
    await page.locator('[data-category=sidebar]').click();
    const card = page.locator('[data-project=research-sidebar-studio]');
    await card.frameLocator('iframe').locator('.rs [data-action=new]').hover();
    await checkIcons(card.frameLocator('iframe'));
    await card.locator('.card-info').click();
    await page.locator('body[data-library-ready=true]').waitFor();
    const url = page.url();
    assert.match(url, /blocks\/sidebar\/research-sidebar-studio/);
    async function checkIcons(view) {
        const icons = view.locator('.rs-nav button > img:first-child, .rs section button > img:first-child, .rs-history button > img:first-child, .rs [data-action=sources] b img');
        assert.equal(await icons.count(), 13, 'navigation, notebook tree, history and sources have icons');
        await icons.evaluateAll(images => Promise.all(images.map(image => image.decode())));
        assert.ok(await icons.evaluateAll(images => images.every(image => image.naturalWidth && image.getBoundingClientRect().width)));
        const assets = await view.locator('.rs img').evaluateAll(async images => {
            await Promise.all(images.map(image => image.decode()));
            return images.filter(image => image.getBoundingClientRect().height > 0).map(image => image.dataset.asset);
        });
        for (const key of ['book-01','folder','globe-01','file-05','git-branch-01','message-text-02','clock-01','layout-left','stars','search','plus','more','arrow','up','right','Zotero']) {
            assert.ok(assets.includes(key), key + ' is visible');
        }
    }
    await checkIcons(page);
    const height = await tree.evaluate(node => node.offsetHeight);
    await action('tree').click();
    await page.waitForFunction(h => {
        const current = document.querySelector('.rs section > .rs-fold').offsetHeight;
        return current > 0 && current < h;
    }, height);
    await tree.waitFor({ state:'hidden' });
    await action('tree').click();
    await page.waitForFunction(h => document.querySelector('.rs section > .rs-fold').offsetHeight === h, height);
    await action('history').click();
    await page.locator('.rs-history').waitFor({ state:'hidden' });
    await action('search').click();
    await page.locator('.rs input').fill('grid');
    await page.locator('.rs-history button:visible').waitFor();
    assert.equal(await page.locator('.rs-history button:visible span:last-of-type').innerText(), 'Grid storage costs');
    await page.keyboard.press('Escape');
    await action('model').click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(await action('model').innerText(), 'Gemini');
    await action('sources').click();
    await page.locator('[data-value=Drive]').click();
    assert.match(await action('sources').innerText(), /28 sources/);
    await page.keyboard.press('Escape');
    await action('account').click();
    await page.locator('[data-value=Personal]').click();
    assert.match(await action('account').innerText(), /Personal/);
    await action('deep').click();
    assert.equal(await action('deep').getAttribute('aria-checked'), 'false');
    await action('compact').click();
    await action('compact').click();
    assert.equal(page.url(), url);
    assert.equal(await page.locator('.settings, #reset, .range-control').count(), 0);
    await checkToolbar(page);
    const workspace = await page.locator('.workspace').boundingBox();
    const demo = await page.locator('.demo-column').boundingBox();
    assert.ok(Math.abs(workspace.width - demo.width) < 1);
    await page.reload();
    await page.locator('body[data-library-ready=true]').waitFor();
    assert.equal(await action('model').innerText(), 'Claude');

    const doc = await readCodeDocument(page);
    const offline = await browser.newPage();
    await offline.context().setOffline(true);
    await offline.setContent(exampleHTML(doc.code));
    await checkIcons(offline);
    await offline.locator('[data-action=model]').click();
    await offline.locator('[data-value=OpenAI]').click();
    await offline.locator('.rs img').evaluateAll(list => Promise.all(list.map(image => image.decode())));
    assert.ok(await offline.locator('.rs img').evaluateAll(list => list.length > 5 && list.every(i => i.src.startsWith('data:'))));

    const phone = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce' });
    await phone.goto(url);
    await phone.locator('body[data-library-ready=true]').waitFor();
    await checkToolbar(phone);
    await phone.locator('.rs [data-action=model]').tap();
    await phone.locator('[data-value=Gemini]').tap();
    assert.equal(await phone.locator('.rs [data-action=model]').innerText(), 'Gemini');
    const themes = await phone.locator('.stage-themes').boundingBox();
    assert.ok((await phone.locator('.rs').boundingBox()).y >= themes.y + themes.height);
    assert.equal(phone.url(), url);
    assert.deepEqual(errors, []);
    console.log('PASS: research sidebar, motion, filtering, keyboard, menus, reset, offline SVGs and touch');
}

(async () => {
    const browser = await chromium.launch(process.platform === 'win32' ? { channel:'msedge' } : {});
    try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
