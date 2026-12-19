/* Build and run npm run preview first. Real input, normal motion and standalone delivery. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const readCodeDocument = require('./read-code-document.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/navigation/navbar-condense-studio/index.html';
const detail = new URL(relative, base).href, output = path.join(require('node:os').tmpdir(), 'navbar-condense-check');
const report = { checks: [], errors: [], badResponses: [], motion: [] };
let browser, server;
const pass = value => { report.checks.push(value); console.log('PASS:', value); };
async function main() {
    await fs.mkdir(output, { recursive: true });
    browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
    const context = await browser.newContext({ viewport: { width: 1680, height: 1000 }, reducedMotion: 'no-preference', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    const observe = page => {
        page.on('pageerror', error => report.errors.push(error.message));
        page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#navbar-condense');
    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await page.goto(new URL(entry, base).href); await ready();
        assert.equal(await page.locator('.library-nav-item.active').textContent(), '组件');
        await page.locator('[data-category=navigation]').click();
        await page.locator('#search').fill('Navbar Condense');
        await page.locator('[data-filter=scroll]').click();
        assert.equal(await page.locator('.card').count(), 1);
        const card = page.locator('[data-project=navbar-condense-studio]');
        const cover = card.frameLocator('iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        const thumbnail = cover.locator('.nc-bar');
        await thumbnail.hover();
        await cover.locator('.nc-bar[data-compact]').waitFor();
        await page.locator('#search').hover();
        await cover.locator('.nc-bar[data-compact]').waitFor({state:'detached'});
        if (entry === 'index.html') await cover.locator('#navbar-condense').click();
        else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        await page.reload(); await ready();
        assert.equal(await page.locator('[data-reference-source]').isVisible(), false);
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(), 'Navbar Condense');
        assert.equal(await page.locator('[data-category=navigation]').getAttribute('aria-pressed'), 'true');
        pass(entry);
    }
    await page.goto(detail); await ready(); await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(550);
    await page.screenshot({ path:path.join(output,'desktop.png') });
    const bar = root.locator('.nc-bar');
    const width = async () => (await bar.boundingBox()).width;
    const start = await width();
    await bar.hover();
    await page.mouse.wheel(0,80);
    await root.locator('[data-compact]').waitFor();
    await page.waitForTimeout(125);
    const mid = await width();
    await page.waitForTimeout(550);
    const end = await width();
    report.motion.push({start,mid,end});
    assert.ok(start > mid && mid > end && end === 760);
    await page.screenshot({path:path.join(output,'compact.png')});
    await page.mouse.wheel(0,-60);
    await page.waitForTimeout(150);
    assert.equal(await width(),end);
    await page.locator('.field').press('Home');
    await root.locator('[data-compact]').waitFor({state:'detached'});
    await page.waitForTimeout(550);
    assert.equal(await width(),start);
    await page.emulateMedia({reducedMotion:'reduce'});
    await bar.hover();
    await page.mouse.wheel(0,80);
    await root.locator('[data-compact]').waitFor();
    assert.equal(await width(),end);
    pass('scroll, hysteresis, return, reduced motion');
    await root.locator('nav:visible a').last().click();
    assert.equal(await root.locator('nav:visible [aria-current]').textContent(),'Pricing');
    await page.locator('#radius').press('End');
    await page.locator('[name=nc-label]').first().fill('Design');
    await page.locator('[data-stage-theme=dark]').click();
    const { code } = await readCodeDocument(page);
    for (const fragment of ['"radius":28','Design','"theme":"dark"','data:font/woff2','Inter font license','data:image/svg+xml']) assert.ok(code.includes(fragment),fragment);
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    assert.match(await page.evaluate(() => navigator.clipboard.readText()),/"radius":28/);
    await page.locator('#code-tab').click();
    await page.locator('#reset').click();
    assert.equal(await page.locator('#radius').inputValue(),'16');
    assert.ok(await page.locator('#code-panel').isVisible());
    await page.locator('#preview-tab').click();
    assert.equal(await root.getAttribute('data-appearance'),'dark');
    assert.equal(await root.locator('[data-compact]').count(),0);
    const footer = page.locator('.settings-footer');
    const before = await footer.boundingBox();
    await page.locator('.settings-scroll').evaluate(n => n.scrollTop = n.scrollHeight);
    assert.deepEqual(await footer.boundingBox(),before);
    const offline = await context.newPage(); observe(offline);
    await offline.setContent('<main style="height:200vh"><a>Outside</a><header class="library-navbar-condense"></header>'+code+'</main>');
    const pair = offline.locator('.library-navbar-condense');
    await pair.first().locator('nav:visible a').first().click();
    assert.equal(await pair.first().locator('nav:visible [aria-current]').textContent(),'Design');
    assert.equal(await pair.last().locator('[aria-current]').count(),0);
    await offline.mouse.wheel(0,200);
    await pair.last().locator('[data-compact]').waitFor();
    await pair.first().evaluate(n => n.libraryComponent.destroy());
    assert.equal(await pair.first().locator('nav').count(),0);
    await pair.first().evaluate(n => window.LibraryNavbarCondense.mount(n));
    assert.equal(await pair.first().locator('[data-compact]').count(),1);
    pass('delivery, reset, dual instances and teardown');
    const touch = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); observe(touch);
    await touch.goto(detail); await touch.locator('body[data-library-ready=true]').waitFor();
    const toggle = touch.locator('#navbar-condense button');
    await toggle.tap();
    await touch.waitForTimeout(550);
    await touch.screenshot({path:path.join(output,'mobile.png')});
    assert.ok((await touch.locator('.nc-panel').boundingBox()).height >= 170);
    assert.ok((await toggle.boundingBox()).y > (await touch.locator('.stage-themes').boundingBox()).y + 36);
    const cdp = await touch.context().newCDPSession(touch);
    async function swipe(y) {
        for (const delta of [0,15,35,65,95]) {
            await cdp.send('Input.dispatchTouchEvent',{type:delta ? 'touchMove' : 'touchStart',touchPoints:[{x:160,y:y-delta}]});
            await touch.waitForTimeout(35);
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await touch.waitForTimeout(350);
    }
    await swipe(525);
    assert.ok(await touch.locator('.nc-panel').evaluate(node => node.scrollTop > 0 && !node.inert));
    await touch.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.tap();
    await touch.locator('.nc-panel nav a').last().tap();
    assert.equal(await touch.locator('.nc-panel [aria-current]').textContent(),'Pricing');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    assert.ok(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await touch.waitForTimeout(350);
    await swipe(515);
    await touch.locator('.nc-bar[data-compact]').waitFor({timeout:3000});
    await touch.close();
    pass('touch');
    const dist = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(__dirname, '../dist');
    server = http.createServer(async (req,res) => {
        try {
            const filename = path.resolve(dist, decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/31Library\//,''));
            if (!filename.startsWith(dist + path.sep)) { res.writeHead(403); res.end(); return; }
            const data = await fs.readFile(filename);
            res.writeHead(200, { 'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'})[path.extname(filename)] || 'application/octet-stream' }); res.end(data);
        } catch { res.writeHead(404); res.end(); }
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    await page.goto('http://127.0.0.1:' + server.address().port + '/31Library/' + relative); await ready();
    assert.equal(await page.locator('meta[name=library-file-clipboard]').count(), 0);
    const staticDoc = await readCodeDocument(page); assert.equal(staticDoc.filename, 'navbar-condense-component.md');
    pass('static production subpath downloads complete Markdown without local capability');
    assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
    await context.close();
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output, { recursive:true }); await fs.writeFile(path.join(output,'report.json'), JSON.stringify(report,null,2));
    await browser?.close(); if (server) await new Promise(resolve => server.close(resolve));
});

