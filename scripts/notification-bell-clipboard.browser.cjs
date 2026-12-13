/* Windows native Markdown attachment paste, using the running Vite preview service. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
(async () => {
    if (process.platform !== 'win32') return;
    const browser = await chromium.launch({ channel:'msedge', headless:false, args:['--start-minimized','--window-position=-32000,-32000'] });
    try {
        const page = await browser.newPage({acceptDownloads:true}), downloads = [];
        page.on('download', value => downloads.push(value.suggestedFilename()));
        await page.goto(new URL('single-web/components/button/notification-bell-studio/index.html',base).href);
        await page.locator('body[data-library-ready=true]').waitFor();
        await page.locator('#count').fill('81'); await page.locator('#count').press('Tab');
        const written = page.waitForResponse(r => r.url().endsWith('/__31library/file-clipboard') && r.request().method() === 'POST');
        await page.locator('#copy-code').click(); assert.equal((await written).status(),200);
        await page.locator('.delivery-status[data-state=success]').waitFor();
        const receiver = await browser.newPage(); await receiver.setContent('<textarea aria-label="Attachment paste test"></textarea>');
        await receiver.evaluate(() => document.addEventListener('paste',async event => {
            event.preventDefault(); window.received = { text:event.clipboardData.getData('text/plain'), types:[...event.clipboardData.types],
                files:await Promise.all([...event.clipboardData.files].map(async file => ({name:file.name,type:file.type,content:await file.text()}))) };
        }));
        await receiver.locator('textarea').focus(); await receiver.keyboard.press('Control+V');
        await receiver.waitForFunction(() => window.received?.files.length === 1);
        const pasted = await receiver.evaluate(() => window.received);
        assert.equal(pasted.text,''); assert.deepEqual(pasted.types,['Files']); assert.deepEqual(downloads,[]);
        assert.equal(pasted.files[0].name,'notification-bell-component.md'); assert.equal(pasted.files[0].type,'text/markdown');
        assert.ok(pasted.files[0].content.includes('"count":81') && pasted.files[0].content.includes('LibraryNotificationBell.mount'));
        await fs.mkdir('output/notification-bell',{recursive:true});
        await fs.writeFile('output/notification-bell/clipboard-report.json',JSON.stringify({filename:pasted.files[0].name,types:pasted.types,text:pasted.text,bytes:Buffer.byteLength(pasted.files[0].content),downloads},null,2));
        console.log('PASS: native Ctrl+V receives notification-bell-component.md with current count as a File, no inline text/download');
    } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
