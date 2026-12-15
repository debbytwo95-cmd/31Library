/* Verifies the Windows file clipboard using a real Ctrl+V paste. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
    if(process.platform!=='win32') {console.log('SKIP: Windows native clipboard');return;}
    const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
    const browser=await chromium.launch({channel:'msedge',headless:false,args:['--start-minimized','--window-position=-32000,-32000']});
    try {
        const page=await browser.newPage({acceptDownloads:true});let downloads=0;page.on('download',()=>downloads++);
        await page.goto(new URL('single-web/components/input/calendar-studio/index.html',base).href);await page.locator('body[data-library-ready=true]').waitFor();
        await page.locator('#locale').selectOption('de-DE');await page.locator('#value').fill('2027-02-12');await page.locator('#value').press('Tab');await page.locator('#copy-code').click();await page.locator('.delivery-status[data-state=success]').waitFor();
        const receiver=await browser.newPage();await receiver.setContent('<textarea aria-label="接收附件"></textarea>');
        await receiver.evaluate(()=>document.addEventListener('paste',async event=>{
            event.preventDefault();window.received={text:event.clipboardData.getData('text/plain'),types:[...event.clipboardData.types],files:await Promise.all([...event.clipboardData.files].map(async file=>({name:file.name,type:file.type,content:await file.text()})))};
        }));
        await receiver.locator('textarea').focus();await receiver.keyboard.press('Control+V');await receiver.waitForFunction(()=>window.received?.files.length===1);const result=await receiver.evaluate(()=>window.received);
        assert.equal(result.text,'');assert.deepEqual(result.types,['Files']);assert.equal(downloads,0);assert.equal(result.files[0].name,'calendar-component.md');assert.equal(result.files[0].type,'text/markdown');
        for(const text of ['de-DE','2027-02-12','LibraryCalendar.mount','data:image/svg+xml,','data:font/ttf;base64,']) assert.ok(result.files[0].content.includes(text),text);
        await fs.mkdir('output/calendar',{recursive:true});await fs.writeFile('output/calendar/clipboard-report.json',JSON.stringify({filename:result.files[0].name,bytes:Buffer.byteLength(result.files[0].content),types:result.types,inlineText:result.text,downloads},null,2));console.log('PASS: Windows Ctrl+V receives calendar-component.md with edited parameters, no inline text or download');
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
