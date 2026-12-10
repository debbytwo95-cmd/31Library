/* Real Windows file paste verification; run against the local Vite preview. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
  if(process.platform!=='win32')return;
  const browser=await chromium.launch({channel:'msedge',headless:false,args:['--start-minimized','--window-position=-32000,-32000']});
  try{
    const page=await browser.newPage({acceptDownloads:true});let downloads=0;page.on('download',()=>downloads++);
    await page.goto((process.argv[2]||'http://127.0.0.1:8181/31Library/')+'single-web/components/background/heater-logo-studio/index.html');await page.locator('body[data-library-ready=true]').waitFor();await page.locator('#lines').fill('33');await page.locator('#copy-code').click();await page.locator('.delivery-status[data-state=success]').waitFor();
    const receiver=await browser.newPage();await receiver.setContent('<textarea aria-label="接收附件"></textarea>');await receiver.evaluate(()=>document.addEventListener('paste',async event=>{event.preventDefault();window.received={text:event.clipboardData.getData('text/plain'),types:[...event.clipboardData.types],files:await Promise.all([...event.clipboardData.files].map(async file=>({name:file.name,content:await file.text()})))};}));await receiver.locator('textarea').focus();await receiver.keyboard.press('Control+V');await receiver.waitForFunction(()=>window.received?.files.length===1);const result=await receiver.evaluate(()=>window.received);
    assert.equal(result.text,'');assert.deepEqual(result.types,['Files']);assert.equal(downloads,0);assert.equal(result.files[0].name,'heater-logo-component.md');assert.match(result.files[0].content,/"lines":33/);assert.match(result.files[0].content,/data:image\/png;base64/);
    await fs.mkdir('output/heater-logo',{recursive:true});await fs.writeFile('output/heater-logo/clipboard-report.json',JSON.stringify({filename:result.files[0].name,types:result.types,inlineText:result.text,downloads},null,2));console.log('PASS: real Ctrl+V receives current heater-logo-component.md file, no inline text or download');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
