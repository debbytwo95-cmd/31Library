/* Build and start npm run preview first. Normal motion, real input and exported code. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const readCodeDocument = require('./read-code-document.cjs');
const { writeExample } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/button/notification-bell-studio/index.html';
const detail = new URL(relative, base).href, output = path.resolve(__dirname, '../output/notification-bell');
const report = { checks: [], errors: [], badResponses: [], motion: [] };
let browser, server;
const pass = name => { report.checks.push(name); console.log('PASS:', name); };
async function main() {
    await fs.mkdir(output, { recursive: true });
    browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    const observe = page => {
        page.on('pageerror', error => report.errors.push(error.message));
        page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#notification-bell');
    const state = () => root.evaluate(n => n.libraryComponent.getState());
    const idle = () => page.waitForFunction(() => document.getElementById('notification-bell').libraryComponent.getState().animations === 0);
    const number = async (id, value) => { await page.locator('#' + id).fill(String(value)); await page.locator('#' + id).press('Tab'); };
    async function typography(locator) {
        const font = await locator.evaluate(n => { const s = getComputedStyle(n); return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing]; });
        assert.match(font[0], /Inter/); assert.deepEqual(font.slice(1), ['11px','600','11px','-0.22px']);
    }
    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await page.goto(new URL(entry, base).href); await ready();
        await page.locator('[data-category=button]').click();
        await page.locator('#search').fill('Notification Bell');
        await page.locator('[data-filter=press]').click();
        assert.equal(await page.locator('.card').count(), 1);
        const card = page.locator('[data-project=notification-bell-studio]'), cover = card.frameLocator('iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        await page.mouse.move(0, 0); await page.waitForTimeout(80);
        assert.equal(await cover.locator('#notification-bell').getAttribute('data-count'), '3');
        await typography(cover.locator('.library-bell-badge'));
        await cover.locator('.library-bell-button').hover();
        assert.equal(await cover.locator('#notification-bell').getAttribute('data-count'), '4');
        await page.locator('#search').hover();
        assert.equal(await cover.locator('#notification-bell').getAttribute('data-count'), '3');
        assert.equal(await cover.locator('#notification-bell').getAttribute('data-phase'), 'idle');
        assert.equal(await card.evaluate(n => getComputedStyle(n).boxShadow), 'none');
        if (entry === 'index.html') await cover.locator('.library-bell-button').click(); else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready(); await page.reload(); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(), 'Notification Bell');
        assert.equal(await page.locator('[data-category=button]').getAttribute('aria-pressed'), 'true');
        pass(entry + ': button category/search/press filter, real cover interaction/reset, jump, refresh and return');
    }
    await page.goto(detail); await ready(); await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800); assert.deepEqual((await state()).animations, 0);
    assert.equal((await state()).count, 3); await typography(root.locator('.library-bell-badge'));
    assert.equal(await root.locator('button').evaluate(n => n.getBoundingClientRect().width), 46);
    assert.equal(await root.locator('.library-bell-icon').evaluate(n => n.getBoundingClientRect().width), 28);
    assert.equal(await root.locator('.library-bell-badge').evaluate(n => n.getBoundingClientRect().height), 18);
    const asset = await fs.readFile(path.resolve(__dirname, '../assets/icons/bell-ringing-02.svg'), 'utf8');
    const originalParts = [...asset.matchAll(/ d="([^"]+)"/g)].flatMap(match => match[1].match(/M[^M]+/g));
    const renderedParts = await root.locator('svg path:not([data-bell-body])').evaluateAll(nodes => nodes.flatMap(n => n.getAttribute('d').match(/M[^M]+/g)));
    assert.deepEqual([...renderedParts].sort(), [...originalParts].sort(), 'the uploaded icon contours are preserved verbatim');
    assert.equal(await root.locator('svg').evaluate(n => getComputedStyle(n).strokeWidth), '1.5px');
    await page.screenshot({ path: path.join(output, 'desktop-start.png') });
    await page.evaluate(() => {
        window.bellSamples = []; window.bellSampling = true;
        const sample = () => {
            if (!window.bellSampling) return;
            const n = document.getElementById('notification-bell');
            window.bellSamples.push({ time:performance.now(), ...n.libraryComponent.getState(), bell:getComputedStyle(n.querySelector('[data-bell-swing]')).transform,
                clapper:getComputedStyle(n.querySelector('[data-bell-clapper]')).transform, wave:Number(getComputedStyle(n.querySelector('[data-bell-wave]')).opacity), badge:getComputedStyle(n.querySelector('.library-bell-badge')).transform,
                digit:n.querySelector('.library-bell-digit>span') ? getComputedStyle(n.querySelector('.library-bell-digit>span')).transform : 'none', glow:Number(getComputedStyle(n.querySelector('[data-bell-body]')).opacity) });
            requestAnimationFrame(sample);
        }; requestAnimationFrame(sample);
    });
    await page.locator('#add-notification').click(); await page.waitForTimeout(110);
    assert.equal((await state()).phase, 'ringing');
    assert.notEqual(await root.locator('[data-bell-swing]').evaluate(n => getComputedStyle(n).transform), 'none');
    await page.screenshot({ path:path.join(output, 'desktop-ringing.png') }); await idle();
    assert.equal((await state()).count, 4);
    assert.equal(await root.locator('[data-bell-swing]').evaluate(n => getComputedStyle(n).transform), 'none');
    await root.locator('button').click(); await page.waitForTimeout(100);
    assert.equal((await state()).phase, 'clearing'); assert.equal((await state()).count, 0);
    await page.screenshot({ path:path.join(output, 'desktop-clearing.png') }); await idle();
    assert.equal(await root.locator('.library-bell-badge').isVisible(), false);
    await page.evaluate(() => window.bellSampling = false); report.motion = await page.evaluate(() => window.bellSamples);
    assert.ok(report.motion.some(s => s.wave > .1));
    assert.ok(report.motion.some(s => s.clapper !== 'none'));
    assert.ok(report.motion.some(s => s.phase === 'clearing' && s.badge !== 'none'));
    assert.ok(report.motion.some(s => s.phase === 'ringing' && s.digit !== 'none'), 'the visible count actually rolls');
    assert.ok(report.motion.some(s => s.phase === 'clearing' && s.glow > .2), 'the bell outline actually brightens');
    pass('normal motion: still start, real add swings body/clapper/waves and rolls digits, click drops badge, all settle');
    await page.locator('#add-notification').click(); await page.locator('#mark-read').click(); await page.locator('#add-notification').click(); await idle();
    assert.equal((await state()).count, 1); assert.equal(await root.locator('.library-bell-badge').isVisible(), true);
    await page.locator('#reset').click(); assert.equal((await state()).count, 3); assert.equal((await state()).animations, 0);
    await page.locator('#clearOnClick').uncheck(); await root.locator('button').click(); assert.equal((await state()).count, 3);
    await page.locator('#clearOnClick').check(); await root.locator('button').focus(); await page.keyboard.press('Enter'); await idle(); assert.equal((await state()).count, 0);
    await page.locator('#reset').click(); await root.locator('button').focus(); await page.keyboard.press('Space'); await idle(); assert.equal((await state()).count, 0);
    await page.locator('#add-notification').click(); await root.locator('button').focus(); await page.keyboard.press('Escape'); assert.equal((await state()).animations, 0);
    pass('rapid add/read reversals, clearOnClick, keyboard Enter/Space/Escape, and reset');
    await number('max', 9); await number('count', 42); await page.locator('#size').selectOption('lg'); await page.locator('#variant').selectOption('ghost');
    await page.locator('#color').evaluate(n => { n.value = '#2563eb'; n.dispatchEvent(new Event('input', { bubbles:true })); });
    assert.equal(await root.locator('.library-bell-counter').textContent(), '9+');
    assert.equal(await root.locator('button').evaluate(n => n.getBoundingClientRect().width), 56);
    await page.locator('#dot').check(); assert.equal(await root.locator('.library-bell-badge').evaluate(n => n.getBoundingClientRect().width), 10); await page.locator('#dot').uncheck();
    await page.locator('[data-stage-theme=dark]').click();
    const footer = await page.locator('.settings-footer').boundingBox(); await page.locator('.settings-scroll').evaluate(n => n.scrollTop = n.scrollHeight);
    assert.equal((await page.locator('.settings-footer').boundingBox()).y, footer.y);
    const noteGap = await page.locator('.settings-foot').evaluate(n => n.getBoundingClientRect().top - document.querySelector('.settings-actions').getBoundingClientRect().bottom);
    assert.equal(noteGap, 10);
    await page.locator('#copy-prompt').click(); const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(prompt, /"count":42/); assert.match(prompt, /"max":9/); assert.match(prompt, /#2563eb/); assert.match(prompt, /dark/);
    const document = await readCodeDocument(page); await fs.writeFile(path.join(output, document.filename), document.markdown);
    assert.match(document.code, /"count":42/); assert.match(document.code, /"size":"lg"/); assert.match(document.code, /#2563eb/);
    assert.match(document.code, /data:font\/ttf;base64/); assert.doesNotMatch(document.code, /settings-scroll|demo-toolbar|(?:src|href)=["']https?:/);
    await page.locator('#code-tab').click(); await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"count":42'));
    await page.locator('#reset').click(); assert.equal(await page.locator('#code-panel').isVisible(), true); assert.equal(await root.getAttribute('data-appearance'), 'dark');
    assert.equal(await page.locator('#count').inputValue(), '3');
    await page.locator('#preview-tab').click(); await page.screenshot({path:path.join(output, 'desktop-dark.png')});
    pass('max+, dot, size, variant, color, theme, fixed footer/10px note, current prompt/file document and code-tab reset');
    // Serve the extracted document as an existing page with another ordinary button and two instances.
    const two = document.code.replace(/(<div class="library-notification-bell"[\s\S]*?<\/div>)/, '$1\n$1');
    await writeExample(path.join(output, 'standalone.html'), '<button id="ordinary">Existing page button</button>' + two);
    const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.ttf':'font/ttf' };
    server = http.createServer(async (request, response) => {
        try {
            const url = new URL(request.url, 'http://localhost');
            const file = url.pathname === '/standalone.html' ? path.join(output,'standalone.html') : path.resolve(__dirname,'../dist',decodeURIComponent(url.pathname).replace(/^\/31Library\//,''));
            if (!file.startsWith(path.resolve(__dirname,'../dist') + path.sep) && file !== path.join(output,'standalone.html')) { response.writeHead(403).end(); return; }
            response.writeHead(200, { 'Content-Type':mime[path.extname(file)] || 'application/octet-stream' }); response.end(await fs.readFile(file));
        } catch { response.writeHead(404).end(); }
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const origin = 'http://127.0.0.1:' + server.address().port;
    const standalone = await context.newPage(); observe(standalone); await standalone.goto(origin + '/standalone.html');
    const instances = standalone.locator('.library-notification-bell'); assert.equal(await instances.count(), 2);
    await typography(instances.first().locator('.library-bell-badge'));
    assert.equal(await instances.first().locator('svg').evaluate(n => getComputedStyle(n).strokeWidth), '1.5px');
    assert.equal(await standalone.locator('#ordinary').evaluate(n => getComputedStyle(n).fontSize), '13.3333px');
    await instances.first().locator('button').click(); await standalone.waitForTimeout(750);
    assert.equal(await instances.first().getAttribute('data-count'), '0'); assert.equal(await instances.nth(1).getAttribute('data-count'), '42');
    await instances.first().evaluate(n => { n.libraryComponent.update({count:7}); window.oldBell = n.libraryComponent; n.libraryComponent.destroy(); LibraryNotificationBell.mount(n, {count:2}); });
    assert.equal(await standalone.evaluate(() => window.oldBell.getState().destroyed), true);
    assert.equal(await instances.first().getAttribute('data-count'), '2'); assert.equal(await instances.first().locator('svg').count(), 1);
    await instances.first().locator('button').focus(); await standalone.keyboard.press('Space'); assert.equal(await instances.first().getAttribute('data-count'), '0');
    await standalone.screenshot({path:path.join(output,'standalone-two.png')});
    pass('extracted offline document: embedded assets/font, existing page styles, two independent instances, destroy/remount');
    // A static build downloads Markdown while preserving the text clipboard.
    const staticPage = await context.newPage(); observe(staticPage); await staticPage.goto(origin + '/31Library/' + relative);
    await staticPage.locator('body[data-library-ready=true]').waitFor();
    await staticPage.evaluate(() => navigator.clipboard.writeText('retain clipboard'));
    const download = await readCodeDocument(staticPage); assert.match(download.filename, /^notification-bell/);
    assert.equal(await staticPage.evaluate(() => navigator.clipboard.readText()), 'retain clipboard');
    pass('static deployment downloads complete Markdown without replacing clipboard');
    await page.emulateMedia({reducedMotion:'reduce'}); await page.locator('#reset').click(); await page.locator('#add-notification').click();
    assert.equal((await state()).count,4); assert.equal((await state()).animations,0);
    await root.locator('button').click(); assert.equal((await state()).count,0); assert.equal(await root.locator('.library-bell-badge').isVisible(),false);
    pass('reduced motion preserves add/read with no motion animations');
    const mobileContext = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'no-preference' });
    const mobile = await mobileContext.newPage(); observe(mobile); await mobile.goto(detail); await mobile.locator('body[data-library-ready=true]').waitFor();
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mobile.locator('.library-bell-button').tap(); await mobile.waitForTimeout(800); assert.equal(await mobile.locator('#notification-bell').getAttribute('data-count'),'0');
    await mobile.locator('#add-notification').tap();
    await mobile.locator('.library-bell-button').dispatchEvent('pointercancel',{pointerType:'touch'});
    assert.equal(await mobile.locator('#notification-bell').getAttribute('data-phase'),'idle');
    await mobile.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await mobile.screenshot({path:path.join(output,'mobile.png'),fullPage:true});
    pass('390px layout, real touch read/add and pointercancel cleanup');
    assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{recursive:true}); await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));
    await browser?.close(); if(server) await new Promise(resolve => server.close(resolve));
});
