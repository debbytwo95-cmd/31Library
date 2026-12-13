/* Run after build with the Vite preview server on 8181. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const readCodeDocument=require('./read-code-document.cjs');
const {writeExample}=require('./code-document-example.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve('output/heater-logo');
const report={checks:[],errors:[],badResponses:[]};
const pass=value=>{report.checks.push(value);console.log('PASS:',value);};
let browser,server;
(async()=>{
  await fs.mkdir(output,{recursive:true});
  browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
  const page=await context.newPage();
  const observe=p=>{p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});p.on('response',r=>{if(r.status()>=400)report.badResponses.push([r.status(),r.url()]);});};observe(page);
  const ready=async(url)=>{await page.goto(url);await page.locator('body[data-library-ready=true]').waitFor();};
  const idle=async(root)=>{await page.waitForTimeout(180);const a=await root.getAttribute('data-frame');await page.waitForTimeout(250);assert.equal(await root.getAttribute('data-frame'),a,'idle stops RAF');};
  for(const entry of ['index.html','single-web/components/index.html']){
    await ready(new URL(entry,base).href);await page.locator('[data-category=background]').click();await page.locator('#search').fill('Heater Logo');await page.locator('[data-filter=hover]').click();assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator('[data-project=heater-logo-studio] iframe'),root=frame.locator('#heater');
    await frame.locator('body[data-library-ready=true]').waitFor();await root.locator('canvas').waitFor();await page.waitForFunction(()=>document.querySelector('[data-project=heater-logo-studio] iframe').contentDocument.querySelector('#heater').dataset.asset==='ready');
    assert.equal(await root.getAttribute('data-renderer'),'WebGL');assert.equal(await frame.locator('#preview-panel').getAttribute('data-theme'),'dark');assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#080302');await idle(root);
    const still=await root.screenshot({path:path.join(output,entry==='index.html'?'cover.png':'cover-second.png')});
    await root.hover();await page.waitForTimeout(400);assert.equal(await root.getAttribute('data-motion'),'opening');assert.ok(Number(await root.getAttribute('data-entrance'))<.7);assert.ok(!still.equals(await root.screenshot()),'real hover starts sequential cover entry');
    await page.mouse.move(3,3);await page.waitForTimeout(1600);assert.equal(await root.getAttribute('data-motion'),'idle');await idle(root);
    await page.locator('[data-project=heater-logo-studio] .card-info').click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/heater-logo-studio/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Heater Logo');
    await page.frameLocator('[data-project=heater-logo-studio] iframe').locator('body[data-library-ready=true]').waitFor();await page.frameLocator('[data-project=heater-logo-studio] iframe').locator('#heater').click();await page.waitForURL(/heater-logo-studio/);await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': search/category/filter, dark cover real hover and reset, both navigation targets, return and refresh');
  }
  const root=page.locator('#heater');await page.waitForFunction(()=>document.getElementById('heater').dataset.asset==='ready');await page.mouse.move(3,3);await page.waitForFunction(()=>document.getElementById('heater').dataset.motion==='idle');await idle(root);
  const sampleRows=()=>root.evaluate(n=>{
    const canvas=n.querySelector('canvas'),gl=canvas.getContext('webgl'),c=n.libraryComponent.getConfig(),side=Math.min(canvas.width,canvas.height)*c.size/100,count=Math.round(c.lines),pitch=side*.75/count;
    const x=Math.round(canvas.width/2+(.22-.5)*side),rows=[];
    for(let i=0;i<count;i++){
      const top=canvas.height/2+(.875-i*.75/count-.5)*side,bottom=top-pitch,pixel=new Uint8Array(4),samples=[];
      for(let y=Math.ceil(bottom);y<Math.floor(top);y++){gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);samples.push(pixel[0]);}
      const peak=Math.max(...samples),width=samples.filter(red=>red>Math.max(12,peak*.4)).length;
      gl.readPixels(x,Math.round((top+bottom)/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);rows.push({width,gap:pitch-width,red:pixel[0],green:pixel[1],blue:pixel[2],peak,pitch});
    }return rows;
  });
  const original=await root.evaluate(n=>n.libraryComponent.getConfig());
  await root.evaluate(n=>n.libraryComponent.update({glow:0,grain:0,distortion:0,heat:50}));await idle(root);
  const profile=await sampleRows(),upper=profile.slice(3,7),lower=profile.slice(-7,-3),mean=(rows,key)=>rows.reduce((sum,r)=>sum+r[key],0)/rows.length;
  assert.ok(mean(upper,'width')>mean(lower,'width')*1.5,'upper filaments are wider than lower filaments');assert.ok(mean(lower,'gap')>mean(upper,'gap')*1.7,'lower gaps are wider');
  assert.equal(original.lines,20);assert.equal(original.thickness,78);assert.equal(original.taper,77);assert.equal(original.entryDuration,2560);assert.equal(original.rowStagger,82);
  for(let i=3;i<17;i++){
    const referenceDuty=.7726*.23+(.14+.82*(1-(i+.5)/20))*.77;
    assert.ok(Math.abs(profile[i].width-profile[i].pitch*referenceDuty)<2.1,'filament width agrees with the original shader at row '+i);
  }
  report.profile={reference:{rows:20,base:78,gradient:77,firstDuty:.901113,lastDuty:.301283},upper,lower};
  await root.evaluate((n,c)=>n.libraryComponent.update(c),original);await idle(root);
  report.entrance=[];
  await page.locator('#replay-animation').click();
  await page.waitForFunction(()=>Number(document.getElementById('heater').dataset.entrance)>=.06);assert.equal(await root.getAttribute('data-motion'),'opening');
  const early=await sampleRows();report.entrance.push({stage:'ignition',progress:await root.getAttribute('data-entrance'),rows:early});assert.ok(early.slice(0,3).some(row=>row.peak>16)&&early.at(-3).peak<=12,'upper rows ignite as dim hairlines while lower rows stay at the #080302 background');await root.screenshot({path:path.join(output,'entrance-early.png')});
  await page.waitForFunction(()=>Number(document.getElementById('heater').dataset.entrance)>=.25);
  const middle=await sampleRows();report.entrance.push({stage:'growing',progress:await root.getAttribute('data-entrance'),rows:middle});assert.ok(middle[6].peak>16&&middle.at(-3).peak<45,'further rows ignite while lower rows receive only faint indirect glow');await root.screenshot({path:path.join(output,'entrance-middle.png')});
  await page.waitForFunction(()=>Number(document.getElementById('heater').dataset.entrance)>=.59);
  const filled=await sampleRows();assert.equal(await root.getAttribute('data-motion'),'opening');assert.ok(filled.at(-3).peak>25,'all rows exist by 1.51s while heat is still rising');report.entrance.push({stage:'all-rows-warming',progress:await root.getAttribute('data-entrance'),rows:filled});await root.screenshot({path:path.join(output,'entrance-filled.png')});
  await page.waitForFunction(()=>Number(document.getElementById('heater').dataset.entrance)>=.8);await root.screenshot({path:path.join(output,'entrance-warming.png')});
  await page.waitForFunction(()=>document.getElementById('heater').dataset.motion==='idle');assert.equal(await root.getAttribute('data-entrance'),'1.000');const complete=await sampleRows();report.entrance.push({stage:'complete',progress:'1.000',rows:complete});assert.ok(complete[6].green+complete[6].blue>filled[6].green+filled[6].blue+25,'warm orange filaments continue heating toward pale cream after widths have settled');await idle(root);await root.screenshot({path:path.join(output,'entrance-end.png')});
  await page.locator('#replay-animation').click();await page.waitForTimeout(130);assert.equal(await root.getAttribute('data-motion'),'opening');await page.locator('#reset').click();assert.equal(await root.getAttribute('data-entrance'),'1.000');await idle(root);
  pass('original shader calibration: 20 rows, continuous duty gradient, 62.53ms stagger, hairline ignition/growth, later heat ramp, completion/replay/cancel');
  const opticalPoints=()=>root.evaluate(n=>{
    const canvas=n.querySelector('canvas'),gl=canvas.getContext('webgl'),config=n.libraryComponent.getConfig(),side=Math.min(canvas.width,canvas.height)*config.size/100;
    const read=(x,y)=>{const p=new Uint8Array(4);gl.readPixels(Math.round(canvas.width/2+(x-.5)*.75*side),Math.round(canvas.height/2+(y-.5)*.75*side),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p].slice(0,3);};
    return {ring:read(-.04,.55),streak:read(1.07,.55),ambient:read(.5,1.12)};
  });
  const opticalConfig=await root.evaluate(n=>n.libraryComponent.getConfig());
  await root.evaluate(n=>n.libraryComponent.update({glow:0,ambient:0,grain:0,distortion:0}));await idle(root);const bare=await opticalPoints();
  await root.evaluate(n=>n.libraryComponent.update({glow:78,streak:0}));await idle(root);const halo=await opticalPoints();assert.ok(halo.ring[0]>bare.ring[0]+12,'warm silhouette bloom extends beyond the actual mark');
  await root.screenshot({path:path.join(output,'optics-contour.png')});
  await root.evaluate(n=>n.libraryComponent.update({streak:100}));await idle(root);const streaks=await opticalPoints();assert.ok(streaks.streak[0]>halo.streak[0]+1,'streak length adds horizontal light outside the mark');await root.screenshot({path:path.join(output,'optics-streak.png')});
  await root.evaluate(n=>n.libraryComponent.update({glow:0,ambient:100}));await idle(root);const ambient=await opticalPoints();assert.ok(ambient.ambient[0]>bare.ambient[0]+10,'large maroon field reaches outside the contour glow');await root.screenshot({path:path.join(output,'optics-ambient.png')});
  report.optics={bare,halo,streaks,ambient};await root.evaluate((n,c)=>n.libraryComponent.update(c),opticalConfig);await idle(root);
  pass('GPU pixels isolate reference contour bloom, horizontal streak length and broad maroon ambient projection');
  const still=await root.screenshot({path:path.join(output,'rest.png')});await root.hover();await page.waitForTimeout(200);await root.screenshot({path:path.join(output,'heating.png')});
  await page.waitForTimeout(650);assert.equal(await root.getAttribute('data-motion'),'heating');assert.ok(Number(await root.getAttribute('data-level'))>.95);const hot=await root.screenshot({path:path.join(output,'hot.png')});assert.ok(!still.equals(hot));
  await page.waitForTimeout(250);assert.ok(!hot.equals(await root.screenshot()),'material evolves during real interaction');
  await page.mouse.move(3,3);await page.waitForTimeout(150);assert.equal(await root.getAttribute('data-motion'),'cooling');await root.screenshot({path:path.join(output,'cooling.png')});await page.waitForTimeout(1500);
  assert.equal(await root.getAttribute('data-motion'),'idle');assert.ok(still.equals(await root.screenshot({path:path.join(output,'reset.png')})),'cooling restores identical resting pixels');await idle(root);
  pass('normal motion: initial idle, rising heat, time evolution, cooling and identical final frame');
  await root.focus();assert.equal(await root.getAttribute('data-motion'),'idle');await page.keyboard.down('Enter');await page.waitForTimeout(180);assert.equal(await root.getAttribute('data-motion'),'heating');await page.keyboard.up('Enter');await page.waitForTimeout(1600);assert.equal(await root.getAttribute('data-motion'),'idle');
  await page.keyboard.down('Space');await page.waitForTimeout(100);await page.locator('#reset').click();await page.keyboard.up('Space');await idle(root);assert.equal(await root.getAttribute('data-motion'),'idle');
  pass('keyboard focus remains idle, Enter holds/release cools, reset cancels Space');
  await page.locator('#lines').fill('37');await page.locator('#heat').fill('140');await page.locator('#glow').fill('0');
  await page.locator('#taper').fill('90');await page.locator('#entryDuration').fill('900');await page.locator('#rowStagger').fill('45');

  await page.locator('#streak').fill('65');await page.locator('#ambient').fill('150');
  assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().glow),0);await page.locator('#glow').fill('110');
  await page.locator('[data-stage-theme=light]').click();await root.screenshot({path:path.join(output,'light.png')});await page.locator('[data-stage-theme=dark]').click();
  const footer=page.locator('.settings-footer');const before=await footer.boundingBox();await page.locator('.settings-scroll').evaluate(n=>n.scrollTop=n.scrollHeight);const after=await footer.boundingBox();assert.equal(before.y,after.y);
  const gap=await page.locator('.settings-footer').evaluate(n=>{const p=n.querySelector('p'),b=n.querySelector('button');return p.getBoundingClientRect().top-b.getBoundingClientRect().bottom;});assert.equal(gap,10);
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());assert.match(prompt,/"lines":37/);assert.match(prompt,/"heat":140/);assert.match(prompt,/"taper":90/);assert.match(prompt,/"rowStagger":45/);assert.match(prompt,/"entryDuration":900/);assert.match(prompt,/一节一节/);assert.match(prompt,/不添加自动演示/);
  assert.match(prompt,/"streak":65/);assert.match(prompt,/"ambient":150/);assert.match(prompt,/左右各6次/);
  const doc=await readCodeDocument(page);assert.match(doc.code,/"lines":37/);assert.match(doc.code,/"taper":90/);assert.match(doc.code,/"rowStagger":45/);assert.match(doc.code,/"streak":65/);assert.match(doc.code,/"ambient":150/);assert.match(doc.code,/"entryDuration":900/);assert.match(doc.code,/data:image\/png;base64/);assert.ok(!doc.code.includes('main-shell'));await fs.writeFile(path.join(output,doc.filename),doc.markdown);
  await page.locator('#code-tab').click();await page.locator('#reset').click();assert.equal(await page.locator('#code-tab').getAttribute('aria-selected'),'true');assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');assert.equal(await page.locator('#lines').inputValue(),'20');await page.locator('#preview-tab').click();
  pass('edited parameters incl zero, themes, 10px fixed footer, current prompt and embedded code, reset preserves theme/tab');
  await page.emulateMedia({reducedMotion:'reduce'});await root.hover();await page.waitForTimeout(100);assert.equal(await root.getAttribute('data-motion'),'active');await idle(root);await page.mouse.move(3,3);await page.waitForTimeout(100);assert.equal(await root.getAttribute('data-motion'),'idle');await page.emulateMedia({reducedMotion:'no-preference'});
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#replay-animation').click();assert.equal(await root.getAttribute('data-entrance'),'1.000');await idle(root);await page.emulateMedia({reducedMotion:'no-preference'});
  pass('reduced motion skips sequential entry, uses static brightness feedback and no animation loop');
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(output,'mobile.png'),fullPage:true});
  const touchContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});const touch=await touchContext.newPage();observe(touch);await touch.goto(page.url());await touch.locator('body[data-library-ready=true]').waitFor();await touch.locator('#heater').scrollIntoViewIfNeeded();
  await touch.waitForFunction(()=>document.getElementById('heater').dataset.motion==='idle');
  const box=await touch.locator('#heater').boundingBox(),cdp=await touchContext.newCDPSession(touch);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await touch.waitForTimeout(200);assert.equal(await touch.locator('#heater').getAttribute('data-motion'),'heating');await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await touch.waitForTimeout(1600);assert.equal(await touch.locator('#heater').getAttribute('data-motion'),'idle');await touchContext.close();
  pass('390px layout without horizontal overflow; real touch hold and cancellation cool to idle');
  const example=path.join(output,'standalone.html');await writeExample(example,doc.code);const standalone=await context.newPage();observe(standalone);await standalone.goto(pathToFileURL(example).href);await standalone.waitForFunction(()=>document.querySelector('.library-heater-logo')?.dataset.asset==='ready');
  await standalone.evaluate(()=>{document.querySelector('.library-example').style.display='block';const first=document.querySelector('.library-heater-logo');first.style.height='320px';first.style.width='600px';const second=first.cloneNode(true);second.id='second';document.querySelector('main').append(second);const source=[...document.scripts].find(s=>s.textContent.includes('mountHeaterLogo')).textContent;const fn=source.match(/const mountHeaterLogo=(function mountHeaterLogo[\s\S]+);document.querySelectorAll/)[1];window.testMount=eval('('+fn+')');window.testMount(second,first.libraryComponent.getConfig());});
  await standalone.waitForFunction(()=>document.querySelector('#second').dataset.asset==='ready');await standalone.mouse.move(2,2);await standalone.waitForFunction(()=>[...document.querySelectorAll('.library-heater-logo')].every(n=>n.dataset.motion==='idle'));
  const first=standalone.locator('.library-heater-logo').first(),second=standalone.locator('#second');await first.hover();await standalone.waitForTimeout(200);assert.equal(await first.getAttribute('data-motion'),'heating');assert.equal(await second.getAttribute('data-motion'),'idle');
  await first.evaluate(n=>n.libraryComponent.destroy());const frames=await first.getAttribute('data-frame');await standalone.waitForTimeout(250);assert.equal(await first.getAttribute('data-frame'),frames);assert.equal(await first.getAttribute('data-renderer'),'destroyed');
  await second.hover();await standalone.waitForTimeout(150);assert.equal(await second.getAttribute('data-motion'),'heating');await second.evaluate(n=>{window.testMount(n,n.libraryComponent.getConfig());});await standalone.waitForFunction(()=>document.querySelector('#second').dataset.asset==='ready');assert.equal(await second.getAttribute('data-motion'),'opening');await standalone.waitForFunction(()=>document.querySelector('#second').dataset.motion==='idle');await standalone.screenshot({path:path.join(output,'standalone-two.png')});await second.evaluate(n=>n.libraryComponent.destroy());
  pass('delivered code runs offline in an existing page; two independent instances, destroy and remount');
  // A real static host has no Vite file-clipboard meta capability.
  server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');const file=path.resolve('dist',decodeURIComponent(url.pathname).replace(/^\/31Library\//,''));if(!file.startsWith(path.resolve('dist')+path.sep))throw Error();const data=await fs.readFile(file);const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'})[ext]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const staticPage=await context.newPage();observe(staticPage);await staticPage.goto('http://127.0.0.1:'+server.address().port+'/31Library/single-web/components/background/heater-logo-studio/index.html');await staticPage.locator('body[data-library-ready=true]').waitFor();assert.equal(await staticPage.locator('meta[name=library-file-clipboard]').count(),0);const downloaded=await readCodeDocument(staticPage);assert.match(downloaded.code,/mountHeaterLogo/);pass('static repository subpath downloads a complete Markdown document');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console/page errors or failing resources');
})().catch(e=>{report.failure=e.stack;console.error(e);process.exitCode=1;}).finally(async()=>{await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();await new Promise(resolve=>server?server.close(resolve):resolve());});
