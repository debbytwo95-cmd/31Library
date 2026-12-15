/* Exercise the rendered Horizon Glow workbench and the exact delivered standalone code. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const readCodeDocument=require('./read-code-document.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve('output/horizon-glow');
const report={checks:[],errors:[],badResponses:[]};
const pass=text=>{report.checks.push(text);console.log('PASS:',text);};
const id='horizon-glow-studio';
// Pixels of the template's own 1142×714 preview with the pointer on the light (see REFERENCE.md).
// Only points outside the drifting nebula are listed: [u, v, [r, g, b]].
const reference=[[0,.5,[0,8,17]],[.1,.7,[0,10,21]],[.1,.76,[0,15,31]],[.1,.78,[0,36,77]],[.1,.79,[0,22,47]],[.2,.8,[0,36,76]],[.3,.8,[0,38,81]],[.4,.785,[0,68,134]],[.4,.8,[0,48,99]],
  [.45,.78,[0,68,135]],[.45,.82,[0,24,50]],[.5,.76,[231,242,255]],[.5,.775,[231,241,255]],[.5,.78,[0,69,136]],[.5,.79,[0,66,131]],[.5,.8,[0,53,109]],[.5,.82,[0,25,53]],[.5,.85,[0,13,27]],[.5,.98,[0,7,16]]];
let browser;
(async()=>{
  await fs.mkdir(output,{recursive:true});
  browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
  const observe=page=>{
    page.on('pageerror',error=>report.errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')report.errors.push(message.text());});
    page.on('response',response=>{if(response.status()>=400)report.badResponses.push([response.status(),response.url()]);});
  };
  const page=await context.newPage();observe(page);
  const ready=async url=>{const response=await page.goto(url);assert.equal(response.status(),200);await page.locator('body[data-library-ready=true]').waitFor();};
  const still=async root=>{const frame=await root.getAttribute('data-frame');await page.waitForTimeout(250);assert.equal(await root.getAttribute('data-frame'),frame,'idle does not redraw');};
  const light=root=>root.evaluate(n=>n.libraryComponent.getLight());
  // Redraw and copy in one task, so the drawing buffer is still valid.
  const pixels=(root,points)=>root.evaluate((n,list)=>{
    n.libraryComponent.update({});const c=n.querySelector('canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;
    const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);
    return list.map(([u,v])=>[...g.getImageData(Math.round(u*(k.width-1)),Math.round(v*(k.height-1)),1,1).data].slice(0,3));
  },points);
  const luma=([r,g,b])=>.299*r+.587*g+.114*b;

  for(const entry of ['index.html','single-web/components/index.html']){
    await ready(new URL(entry,base).href);
    await page.locator('[data-category=background]').click();await page.locator('#search').fill('Horizon Glow');await page.locator('[data-filter=hover]').click();
    assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator(`[data-project=${id}] iframe`),root=frame.locator('#horizon-glow');
    await frame.locator('body[data-library-ready=true]').waitFor();assert.equal(await root.getAttribute('data-renderer'),'WebGL');
    await page.mouse.move(2,2);await page.waitForTimeout(700);await still(root);
    const rest=await light(root);assert.equal(await root.getAttribute('data-motion'),'idle');assert.ok(rest.beam>.3&&rest.beam<.6,'cover rests with a visible light');
    if(entry==='index.html')await page.locator(`[data-project=${id}]`).screenshot({path:path.join(output,'cover-rest.png')});
    const box=await root.boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.62,{steps:6});await page.waitForTimeout(900);
    assert.equal(await root.getAttribute('data-motion'),'active');assert.ok((await light(root)).beam>.95,'light rises under the real pointer');
    const time=Number(await root.getAttribute('data-time'));await page.waitForTimeout(200);assert.ok(Number(await root.getAttribute('data-time'))>time,'nebula flows while hovered');
    if(entry==='index.html')await page.locator(`[data-project=${id}]`).screenshot({path:path.join(output,'cover-hover.png')});
    await page.mouse.move(2,2);
    await page.waitForFunction(project=>document.querySelector(`[data-project=${project}] iframe`).contentDocument.querySelector('#horizon-glow').dataset.motion==='idle',id);
    await page.waitForTimeout(900);await still(root);assert.deepEqual(await light(root),rest,'cover settles back to its resting light');
    await page.locator(`[data-project=${id}] .card-info`).click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/background\/horizon-glow-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Horizon Glow');
    await page.frameLocator(`[data-project=${id}] iframe`).locator('body[data-library-ready=true]').waitFor();
    await page.frameLocator(`[data-project=${id}] iframe`).locator('#horizon-glow').click();await page.waitForURL(/horizon-glow-studio\/index.html/);
    await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': category/search/filter, real hover raises and leaving settles the light, both click targets, return and refresh');
  }

  const root=page.locator('#horizon-glow'),canvas=root.locator('canvas');
  assert.equal(await canvas.count(),1);await page.mouse.move(2,2);await page.waitForTimeout(700);
  assert.equal(await root.getAttribute('data-motion'),'running');const resting=await light(root);assert.ok(Math.abs(resting.closeness-.41)<1e-6);
  await page.screenshot({path:path.join(output,'desktop-rest.png'),fullPage:true});
  pass('detail page keeps the nebula flowing at the resting light');

  // Same size and pointer position as the template preview.
  await root.evaluate(n=>{n.style.cssText='position:fixed;z-index:9999;left:0;top:0;width:1142px;height:714px;min-height:0;aspect-ratio:auto';});
  await page.mouse.move(571,557);await page.waitForTimeout(1500);assert.ok((await light(root)).closeness>.999);
  const shown=await pixels(root,reference),errors=shown.map((c,i)=>Math.max(...c.map((v,k)=>Math.abs(v-reference[i][2][k]))));
  report.reference={mean:errors.reduce((a,b)=>a+b,0)/errors.length,max:Math.max(...errors)};
  assert.ok(report.reference.mean<2.5&&report.reference.max<=8,'matches the template outside the nebula: '+JSON.stringify(errors));
  await root.screenshot({path:path.join(output,'reference-size.png')});
  pass('1142×714 frame matches the template pixels: '+JSON.stringify(report.reference));

  // The three progress values follow their own proximity curves.
  await page.mouse.move(931,405);await page.waitForTimeout(1500);const far=await light(root),near=1-Math.hypot(931-571,405-.78*714)/Math.hypot(1142,714);
  assert.ok(Math.abs(far.closeness-near)<1e-3&&Math.abs(far.beam-near**4)<1e-3&&Math.abs(far.nebula-near**2.16)<1e-3&&Math.abs(far.flare-near**6)<1e-3,JSON.stringify(far));
  await root.evaluate(n=>{n.style.cssText='';});await page.mouse.move(2,2);await page.waitForTimeout(900);
  assert.deepEqual(await light(root),resting);pass('beam, nebula and flare follow near^4, near^2.16 and near^6, then return to rest');

  // Nebula isolated: moves with time, stays frozen at zero speed.
  const cloud=async()=>(await pixels(root,[...Array(60)].map((_,i)=>[.35+(i%10)*.033,.5+Math.floor(i/10)*.04]))).map(luma);
  const difference=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
  await root.evaluate(n=>n.libraryComponent.update({rest:100,beamScale:0,flareOpacity:0,nebulaBrightness:100}));
  // The field has thin stretches later on, so sample its dense opening seconds.
  await root.evaluate(n=>n.libraryComponent.replay());await page.waitForTimeout(900);
  const cloudA=await cloud();await page.waitForTimeout(1200);const cloudB=await cloud();assert.ok(difference(cloudA,cloudB)>2,'nebula drifts');
  await root.evaluate(n=>n.libraryComponent.update({nebulaSpeed:0}));await page.waitForTimeout(300);const cloudC=await cloud();await page.waitForTimeout(400);
  assert.equal(difference(cloudC,await cloud()),0);await page.locator('#reset').click();await page.locator('#preview-tab').click();
  pass('nebula drifts at its own speed and freezes at zero');

  // Reduced motion: no clock, the light jumps straight to the pointer.
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(150);const frozen=await root.getAttribute('data-time');
  let box=await root.boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.78);await page.waitForTimeout(60);
  assert.equal(await root.getAttribute('data-motion'),'reduced');assert.ok((await light(root)).beam>.95);await still(root);assert.equal(await root.getAttribute('data-time'),frozen);
  await page.mouse.move(2,2);await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(600);
  pass('reduced motion keeps the nebula still while the light answers the pointer');

  const step=async(control,key)=>{await page.locator('#'+control).focus();await page.keyboard.press(key);};
  await step('rest','End');await step('beamScale','ArrowLeft');await step('nebulaBrightness','ArrowRight');await step('horizon','ArrowLeft');
  await page.waitForTimeout(700);assert.ok((await light(root)).beam>.99,'raised resting light stays visible while tuning');
  await page.locator('[data-stage-theme=light]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().stop0),'#f7f8fa');
  assert.ok(luma((await pixels(root,[[.05,.1]]))[0])>225);await page.screenshot({path:path.join(output,'desktop-light.png'),fullPage:true});
  await page.locator('[data-stage-theme=dark]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().stop0),'#00070f');
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());
  for(const pattern of [/"rest":100/,/"beamScale":94/,/"nebulaBrightness":39/,/"horizon":77\.6/,/"autoplay":true/,/#00070f/,/OKLab/])assert.match(prompt,pattern);
  const delivery=await readCodeDocument(page);assert.match(delivery.markdown,/"beamScale":94/);assert.match(delivery.code,/webgl2/);
  assert.ok(!delivery.code.includes('settings-scroll')&&!delivery.code.includes('library-header'));
  await fs.writeFile(path.join(output,delivery.filename),delivery.markdown);
  await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('"beamScale":94'));
  await page.locator('#reset').click();const restored=await root.evaluate(n=>n.libraryComponent.getConfig());
  assert.deepEqual([restored.rest,restored.beamScale,restored.horizon,restored.stop0],[41,95,77.7,'#00070f']);assert.equal(await root.getAttribute('data-time'),'0.0000');
  await page.locator('#preview-tab').click();await page.waitForFunction(()=>document.getElementById('horizon-glow').dataset.running==='true');
  const layout=await page.evaluate(()=>{
    const settings=document.querySelector('.settings'),footer=document.querySelector('.settings-footer'),scroll=document.querySelector('.settings-scroll');
    const before=footer.getBoundingClientRect().y;scroll.scrollTop=scroll.scrollHeight;
    return {width:settings.getBoundingClientRect().width,before,after:footer.getBoundingClientRect().y,scroll:scroll.scrollTop,title:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  assert.equal(layout.width,360);assert.equal(layout.before,layout.after);assert.ok(layout.scroll>0);assert.equal(layout.title,'28px');
  pass('real parameter edits, themes, prompt clipboard, current code document, reset and fixed 360px footer');

  box=await root.boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.78,{steps:4});await page.waitForTimeout(1200);
  await page.screenshot({path:path.join(output,'desktop-lit.png'),fullPage:true});await page.mouse.move(2,2);
  await page.locator('#replay-animation').click();await page.waitForFunction(()=>Number(document.getElementById('horizon-glow').dataset.time)>.2);
  await page.locator('#autoplay').uncheck();await page.waitForTimeout(700);await still(root);
  await root.hover();await page.waitForTimeout(250);assert.equal(await root.getAttribute('data-motion'),'active');await page.mouse.move(2,2);await page.waitForTimeout(900);await still(root);
  await page.locator('#autoplay').check();await page.waitForFunction(()=>document.getElementById('horizon-glow').dataset.running==='true');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='offscreen-test-space';spacer.style.height='200vh';document.body.append(spacer);scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
  await page.waitForFunction(()=>document.getElementById('horizon-glow').getBoundingClientRect().bottom<0);await page.waitForTimeout(200);await still(root);
  await root.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const resumed=Number(await root.getAttribute('data-time'));await page.waitForTimeout(200);assert.ok(Number(await root.getAttribute('data-time'))>resumed);
  await page.evaluate(()=>document.getElementById('offscreen-test-space').remove());
  pass('replay, hover-only mode, offscreen suspension and resumption');

  const example=await context.newPage();observe(example);
  const html=delivery.code.replace('<!-- CSS','<div class="library-horizon-glow" role="group" aria-label="Second independent instance"></div>\n<!-- CSS');
  const file=path.join(output,'standalone-two-instances.html');
  await fs.writeFile(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#242424;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px}body>.library-horizon-glow{height:440px}</style>'+html);
  await example.goto(pathToFileURL(file).href);const instances=example.locator('.library-horizon-glow');assert.equal(await instances.count(),2);
  await example.waitForFunction(()=>[...document.querySelectorAll('.library-horizon-glow')].every(n=>n.dataset.renderer==='WebGL'));
  await instances.evaluateAll(list=>list.forEach(n=>n.libraryComponent.update({rest:41})));await example.waitForTimeout(900);
  const spot=await instances.first().boundingBox();await example.mouse.move(spot.x+spot.width*.5,spot.y+spot.height*.78);await example.waitForTimeout(900);
  assert.ok((await light(instances.first())).beam>.95&&(await light(instances.nth(1))).beam<.1,'instances are independent');
  await example.screenshot({path:path.join(output,'standalone.png')});
  const remounted=await instances.first().evaluate(n=>{const config=n.libraryComponent.getConfig();n.libraryComponent.destroy();const gone=!n.querySelector('canvas')&&!n.libraryComponent;const script=[...document.scripts].find(s=>s.textContent.includes('mountHorizonGlow'));return {gone,config,script:Boolean(script)};});
  assert.ok(remounted.gone&&remounted.script);assert.equal(await instances.nth(1).locator('canvas').count(),1);
  await example.close();pass('delivered code runs offline from file:// with two independent instances and clean destroy');

  const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const mobile=await phone.newPage();observe(mobile);await mobile.goto(new URL('single-web/components/background/horizon-glow-studio/index.html',base).href);await mobile.locator('body[data-library-ready=true]').waitFor();
  const touch=mobile.locator('#horizon-glow');await touch.scrollIntoViewIfNeeded();await mobile.waitForTimeout(500);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
  const area=await touch.boundingBox(),client=await phone.newCDPSession(mobile),at={x:area.x+area.width*.5,y:area.y+area.height*.78};
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});await mobile.waitForTimeout(900);
  assert.ok((await light(touch)).beam>.95);await mobile.screenshot({path:path.join(output,'mobile.png')});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.waitForTimeout(900);assert.ok((await light(touch)).beam<.05);
  await phone.close();pass('phone layout and press-hold-release touch');

  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console errors or failed requests');
})().then(()=>{report.ok=true;}).catch(error=>{report.ok=false;report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();
});
