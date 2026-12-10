/* A native Windows paste must receive the generated Markdown attachment. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async () => {
    if(process.platform!=='win32'){console.log('SKIP: Windows native clipboard');return;}
    const base=process.argv[2] || 'http://127.0.0.1:8181/31Library/';
    const browser=await chromium.launch({channel:'msedge',headless:false,args:['--start-minimized','--window-position=-32000,-32000']});
    try {
        const page=await browser.newPage({acceptDownloads:true});let downloads=0;
        page.on('download',() => downloads++);
        await page.goto(new URL('single-web/components/card/lenticular-card-studio/index.html',base).href);
        await page.locator('body[data-library-ready=true]').waitFor();
        await page.locator('#imageSet').selectOption('blur');
        await page.locator('#tilt').evaluate(n => {n.value=40;n.dispatchEvent(new Event('input',{bubbles:true}));});
        await page.locator('#copy-code').click();await page.locator('.delivery-status[data-state=success]').waitFor();
        const receiver=await browser.newPage();await receiver.setContent('<textarea aria-label="接收附件"></textarea>');
        await receiver.evaluate(() => document.addEventListener('paste',async event => {
            event.preventDefault();window.received={text:event.clipboardData.getData('text/plain'),types:[...event.clipboardData.types],files:await Promise.all([...event.clipboardData.files].map(async file => ({name:file.name,type:file.type,content:await file.text()})))};
        }));
        await receiver.locator('textarea').focus();await receiver.keyboard.press('Control+V');
        await receiver.waitForFunction(() => window.received?.files.length===1);
        const result=await receiver.evaluate(() => window.received);
        assert.equal(result.text,'');assert.deepEqual(result.types,['Files']);assert.equal(downloads,0);
        assert.equal(result.files[0].name,'lenticular-card-component.md');assert.equal(result.files[0].type,'text/markdown');
        assert.ok(result.files[0].content.includes('"tilt":40'));assert.ok(result.files[0].content.includes('LibraryLenticular.mount'));
        assert.equal((result.files[0].content.match(/data:image\/jpeg;base64,/g)||[]).length,3);
        await fs.mkdir('output/lenticular-card',{recursive:true});
        await fs.writeFile('output/lenticular-card/clipboard-report.json',JSON.stringify({filename:result.files[0].name,bytes:Buffer.byteLength(result.files[0].content),types:result.types,inlineText:result.text,downloads},null,2));
        console.log('PASS: native Ctrl+V receives current lenticular-card-component.md, three embedded images, no inline text or download');
    }finally {await browser.close();}
})().catch(e => {console.error(e);process.exitCode=1;});
