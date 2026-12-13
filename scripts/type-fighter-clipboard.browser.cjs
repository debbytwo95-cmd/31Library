/* Verify Windows receives the actual Markdown document as a file attachment. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
    if(process.platform!=='win32'){console.log('SKIP: Windows clipboard');return;}
    const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
    const browser=await chromium.launch({channel:'msedge',headless:false,args:['--start-minimized','--window-position=-32000,-32000']});
    try{
        const page=await browser.newPage({acceptDownloads:true});let downloads=0;page.on('download',()=>downloads++);
        await page.goto(new URL('single-web/components/input/type-fighter-studio/index.html',base).href);await page.locator('body[data-library-ready=true]').waitFor();
        await page.locator('#type-fighter input').fill('Clipboard 中文输入');await page.locator('#mode').selectOption('cursive');
        await page.locator('#placeholder').fill('Clipboard placeholder');await page.locator('#copy-code').click();await page.locator('.delivery-status[data-state=success]').waitFor();
        const receiver=await browser.newPage();await receiver.setContent('<textarea aria-label="接收附件"></textarea>');
        await receiver.evaluate(()=>document.addEventListener('paste',async e=>{e.preventDefault();window.received={text:e.clipboardData.getData('text/plain'),types:[...e.clipboardData.types],files:await Promise.all([...e.clipboardData.files].map(async f=>({name:f.name,type:f.type,content:await f.text()})))};}));
        await receiver.locator('textarea').focus();await receiver.keyboard.press('Control+V');await receiver.waitForFunction(()=>window.received?.files.length===1);
        const result=await receiver.evaluate(()=>window.received);assert.equal(result.text,'');assert.deepEqual(result.types,['Files']);assert.equal(downloads,0);
        assert.equal(result.files[0].name,'type-fighter-component.md');assert.ok(result.files[0].content.includes('Clipboard 中文输入'));assert.ok(result.files[0].content.includes('"mode":"cursive"'));assert.ok(result.files[0].content.includes('Clipboard placeholder'));assert.ok(result.files[0].content.includes('LibraryTypeFighter.mount'));
        await fs.mkdir('output/type-fighter',{recursive:true});await fs.writeFile('output/type-fighter/clipboard-report.json',JSON.stringify({filename:result.files[0].name,bytes:Buffer.byteLength(result.files[0].content),types:result.types,inlineText:result.text,downloads},null,2));
        console.log('PASS: native Ctrl+V receives current type-fighter-component.md as a file, no inline text or download');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
