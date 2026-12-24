const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { exampleHTML } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const kinds = ['audio','workflow','hiring','traffic','evaluation','sales','warehouse','architecture','calendar'];
const menuActions = ['speed','sort','role','platform','add','connections','warehouse','project','agenda'];
async function run(browser) {
    const context = await browser.newContext({ viewport:{width:1600,height:1300}, reducedMotion:'no-preference' });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    page.on('response',r => { if (r.status()>=400) errors.push(r.status()+' '+r.url()); });
    const act = key => page.locator('.sb [data-do="'+key+'"]').first();
    const click = key => act(key).click();
    const option = index => page.locator('.sb-popup [data-do=option]').nth(index).click();
    for (const kind of kinds) {
        await page.goto(new URL('?section=blocks&category=sidebar',base).href);
        const card = page.locator('[data-project="'+kind+'-sidebar-studio"]');
        await card.scrollIntoViewIfNeeded();
        await card.frameLocator('iframe').locator('.sb .sb-header').waitFor();
        await card.locator('.card-info').click();
        await page.locator('body[data-library-ready=true]').waitFor();
        const url = page.url();
        assert.equal(await page.locator('.settings').count(),0);
        const root = page.locator('.sb');
        const trigger = act(menuActions[kinds.indexOf(kind)]);
        const popup = page.locator('.sb-popup');
        await popup.evaluate(node => {
            node.dataset.opacityTransitions = '0';
            node.addEventListener('transitionend', event => {
                if (event.target === node && event.propertyName === 'opacity') {
                    node.dataset.opacityTransitions = String(Number(node.dataset.opacityTransitions) + 1);
                }
            });
        });
        await trigger.click();
        await page.waitForFunction(() => Number(document.querySelector('.sb-popup').dataset.opacityTransitions) === 1);
        assert.equal(await trigger.getAttribute('aria-expanded'),'true');
        await page.keyboard.press('ArrowDown');
        assert.equal(await popup.locator('button').nth(1).evaluate(button => button === document.activeElement),true);
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => Number(document.querySelector('.sb-popup').dataset.opacityTransitions) === 2);
        await popup.waitFor({state:'hidden'});
        assert.equal(await popup.evaluate(node => node.inert),true);
        assert.equal(await trigger.evaluate(button => button === document.activeElement),true);
        const images = root.locator('img[src*="/assets/images/"]');
        assert.ok(await images.count() > 0,kind + ': uses local photos');
        await images.evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
        const screenshot = process.env.SIDEBAR_SCREENSHOTS;
        if (screenshot) {
            await page.waitForTimeout(360);
            await root.screenshot({path:require('node:path').join(screenshot,kind+'.png')});
        }
        switch(kind) {
        case 'audio':
            await click('play');
            await page.waitForFunction(()=>document.querySelector('.sb').dataset.playing==='true');
            await page.waitForTimeout(300);
            await click('play');
            assert.equal(await root.getAttribute('data-playing'),'false');
            const seek=page.locator('.wave input');
            await seek.focus();
            await seek.press('End');await seek.press('ArrowLeft');
            await click('play');
            await page.waitForFunction(()=>document.querySelector('.sb').dataset.playing==='false');
            await click('speed');await option(3);
            assert.match(await page.locator('.credit').innerText(),/1.5×/);
            break;
        case 'workflow':
            await click('enable');assert.equal(await act('enable').getAttribute('aria-checked'),'false');
            await page.locator('.sb-search input').fill('tickets');assert.equal(await page.locator('.flow:visible').count(),1);
            break;
        case 'hiring':
            await click('role');await option(1);assert.match(await act('role').innerText(),/Design engineer/);
            assert.match(await act('stage').innerText(),/26/);break;
        case 'traffic':
            await click('platform');await option(1);assert.equal(await page.locator('.visitors strong').innerText(),'936');
            await act('hour').hover();assert.match(await page.locator('.visitors small').innerText(),/UTC/);break;
        case 'evaluation':
            await click('model');await click('compare');assert.equal(await page.locator('.sb-popup button').count(),2);await page.keyboard.press('Escape');break;
        case 'sales':
            await page.locator('.sb-tabs button').nth(1).click();assert.match(await page.locator('.amount').innerText(),/720/);
            await click('deals');await page.locator('.fold').waitFor({state:'hidden'});await click('deals');await act('deal').waitFor();break;
        case 'warehouse':
            await click('warehouse');await option(0);assert.match(await act('warehouse').innerText(),/WH-01/);
            await click('pickup');await option(0);assert.match(await page.locator('.packed').innerText(),/13 of 18/);break;
        case 'architecture':
            await click('tree');await page.locator('.tree').waitFor({state:'hidden'});await click('tree');await act('drawing').waitFor();
            await click('review');await option(1);assert.equal(await page.locator('.status').innerText(),'Approved');break;
        case 'calendar':
            await click('next');assert.equal(await page.locator('.month strong').innerText(),'July 2026');
            await click('agenda');await option(0);assert.equal(await page.locator('.meeting').count(),3);
            await click('local');assert.equal(await page.locator('.meeting time').first().innerText(),'07:30');break;
        }
        assert.equal(page.url(),url);
        await page.locator('[data-stage-theme=dark]').click();
        await page.locator('#code-tab').click();
        await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('LibrarySidebar.mount'));
        const code=await page.locator('#source-code').textContent();
        const offline=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
        await offline.context().setOffline(true);
        await offline.setContent(exampleHTML(code));
        await offline.locator('.sb img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
        assert.ok(await offline.locator('.sb img').evaluateAll(imgs=>imgs.length>2&&imgs.every(i=>i.src.startsWith('data:'))));
        const lastRow = offline.locator(kind === 'architecture' ? '[data-do=detail]' : '[data-do=nav]').last();
        await lastRow.tap();
        assert.equal(await lastRow.getAttribute('aria-pressed'),'true');
        await offline.close();
        console.log('PASS:',kind,'cover, full-width detail, interaction, theme and offline touch');
    }
    assert.deepEqual(errors,[]);
}
(async()=>{const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{});
    try{await run(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
