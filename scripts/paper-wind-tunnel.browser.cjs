/* Exercise the Paper Wind Tunnel workbench, both indexes and the exact delivered standalone code. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const readCodeDocument=require('./read-code-document.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve('output/paper-wind-tunnel');
const report={checks:[],errors:[],badResponses:[]};
const pass=text=>{report.checks.push(text);console.log('PASS:',text);};
let browser;
// Final WebGL2 frame (preserveDrawingBuffer) as top-down luminance at canvas resolution.
const readLuma=canvas=>canvas.evaluate(c=>{
  const gl=c.getContext('webgl2'),w=c.width,h=c.height,p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
  const out=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4;out[y*w+x]=(p[i]+p[i+1]+p[i+2])/3;}
  return {w,h,data:[...out]};
});
const difference=(a,b)=>{let sum=0;for(let i=0;i<a.data.length;i++)sum+=Math.abs(a.data[i]-b.data[i]);return sum/a.data.length;};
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
  const still=async root=>{const frame=await root.getAttribute('data-frame');await page.waitForTimeout(220);assert.equal(await root.getAttribute('data-frame'),frame,'idle does not redraw');};
  for(const entry of ['index.html','single-web/components/index.html']){
    await ready(new URL(entry,base).href);
    await page.locator('[data-category=gallery]').click();await page.locator('#search').fill('Paper Wind Tunnel');await page.locator('[data-filter=hover]').click();
    assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator('[data-project=paper-wind-tunnel-studio] iframe'),root=frame.locator('#paper-tunnel');
    await frame.locator('body[data-library-ready=true]').waitFor();assert.equal(await root.getAttribute('data-renderer'),'WebGL');
    await frame.locator('#paper-tunnel[data-images="8"]').waitFor();
    await page.mouse.move(2,2);await page.waitForTimeout(600);await still(root);
    assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#ffffff');assert.equal(await root.getAttribute('data-time'),'0.0000');
    assert.equal(await frame.locator('#preview-panel').getAttribute('data-theme'),'light');
    const raster=()=>root.evaluate(n=>n.querySelector('canvas').toDataURL());
    const initial=await raster(),before=await root.screenshot();
    const box=await root.boundingBox();
    await page.mouse.move(box.x+box.width*.2,box.y+box.height*.5);await page.mouse.move(box.x+box.width*.8,box.y+box.height*.45,{steps:12});
    await page.waitForTimeout(300);assert.equal(await root.getAttribute('data-motion'),'active');
    assert.ok(Number(await root.getAttribute('data-time'))>0);assert.ok(!before.equals(await root.screenshot()),'cover moves under a real pointer');
    await page.mouse.move(2,2);
    await page.waitForFunction(()=>document.querySelector('[data-project=paper-wind-tunnel-studio] iframe').contentDocument.querySelector('#paper-tunnel').dataset.motion==='idle');
    await still(root);assert.equal(await root.getAttribute('data-time'),'0.0000');
    assert.equal(await raster(),initial,'cover returns to the identical first frame, including the cleared air trail');
    await page.locator('[data-project=paper-wind-tunnel-studio] .card-info').click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/gallery\/paper-wind-tunnel-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Paper Wind Tunnel');
    await page.frameLocator('[data-project=paper-wind-tunnel-studio] iframe').locator('body[data-library-ready=true]').waitFor();
    await page.frameLocator('[data-project=paper-wind-tunnel-studio] iframe').locator('#paper-tunnel').click();await page.waitForURL(/paper-wind-tunnel-studio\/index.html/);
    await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': category/search/filter, light cover with real hover and exact first-frame reset, both click targets, return and refresh on repository subpath');
  }
  const root=page.locator('#paper-tunnel'),canvas=root.locator('canvas');
  assert.equal(await canvas.count(),1);await page.locator('#paper-tunnel[data-images="8"]').waitFor();assert.equal(await root.getAttribute('data-trail'),'true');
  const notes=await page.locator('.integration-notes').innerText();
  assert.ok(!/unicorn|Remix|复刻|原场景/i.test(notes),'visible usage notes contain no reference source');
  assert.equal(await page.locator('[data-reference-source]').evaluateAll(nodes=>nodes.every(n=>n.hidden&&n.offsetParent===null)),true);
  await page.mouse.move(2,2);await page.waitForTimeout(600);assert.equal(await root.getAttribute('data-motion'),'running');
  const noHover=await canvas.screenshot();await page.waitForTimeout(300);assert.ok(!noHover.equals(await canvas.screenshot()),'sheets keep flying without hovering');
  await page.screenshot({path:path.join(output,'desktop-light.png'),fullPage:true});
  pass('detail page flies continuously on one WebGL2 canvas with 8 photos and a half-float air trail; source notes hidden');

  // Same scene clock as the reference capture (uTime 3000 = 100s at 50%) on a 16:10 frame. With the cards skipped
  // nothing else may remain: the centre text layer of the source scene is intentionally omitted.
  await root.evaluate(n=>{n.style.cssText='width:1022px;height:639px;min-height:0;aspect-ratio:auto;flex:none';n.libraryComponent.pause();});
  await page.waitForTimeout(200);
  const empty=await root.evaluate(n=>{
    const P=WebGL2RenderingContext.prototype,draw=P.drawArrays;P.drawArrays=function(m,f,c){if(c>4)return;return draw.call(this,m,f,c);};
    n.libraryComponent.seek(100);P.drawArrays=draw;
    const c=n.querySelector('canvas'),gl=c.getContext('webgl2'),w=c.width,h=c.height,p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
    let min=255;for(let y=Math.round(h*.1);y<h*.9;y++)for(let x=Math.round(w*.1);x<w*.9;x++){const i=(y*w+x)*4;min=Math.min(min,p[i],p[i+1],p[i+2]);}
    return min;
  });
  report.emptyCentreMin=empty;assert.ok(empty>=250,'without cards the frame is plain background, no centre text: '+empty);
  await root.evaluate(n=>n.libraryComponent.seek(100));await root.screenshot({path:path.join(output,'reference-time-3000.png')});
  pass('no centre text: with the sheets skipped the 16:10 frame is plain background (min channel '+empty+')');

  // Flight: the scene clock advances the cards; a frame later in time differs strongly from the paused one.
  const t0=await readLuma(canvas);await root.evaluate(n=>n.libraryComponent.seek(101.5));const t1=await readLuma(canvas);
  report.flight=difference(t0,t1);assert.ok(report.flight>2,'cards travel with the clock: '+report.flight);
  // Real pointer sweep at a frozen clock: only the air trail can move the sheets; reset must clear it again.
  await root.evaluate(n=>n.libraryComponent.seek(100));const calm=await readLuma(canvas);
  const box=await root.boundingBox();await page.mouse.move(box.x+box.width*.1,box.y+box.height*.62);
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.58,{steps:40});
  await root.evaluate(n=>{n.libraryComponent.pause();n.libraryComponent.seek(100);});const pushed=await readLuma(canvas);
  report.gust=difference(calm,pushed);assert.ok(report.gust>1.5,'a real pointer sweep pushes the sheets: '+report.gust);
  await root.screenshot({path:path.join(output,'pointer-gust.png')});
  await page.mouse.move(2,2);await root.evaluate(n=>{n.libraryComponent.reset();n.libraryComponent.seek(100);});
  assert.equal(difference(calm,await readLuma(canvas)),0,'reset clears the air trail exactly');
  await root.evaluate(n=>{n.style.cssText='';n.libraryComponent.replay();});
  pass('cards travel with the scene clock ('+report.flight.toFixed(2)+'), a real pointer gust displaces them ('+report.gust.toFixed(2)+') and reset clears the trail');

  // Reduced motion: no flight and no gusts; hovering only reports the reduced state.
  await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(2,2);
  await page.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.reduced==='true');
  const frozen=await root.getAttribute('data-time');const rbox=await root.boundingBox();
  await page.mouse.move(rbox.x+rbox.width*.3,rbox.y+rbox.height*.4);await page.mouse.move(rbox.x+rbox.width*.7,rbox.y+rbox.height*.4,{steps:10});
  await page.waitForTimeout(150);assert.equal(await root.getAttribute('data-motion'),'reduced');await still(root);assert.equal(await root.getAttribute('data-time'),frozen);
  await page.mouse.move(2,2);await page.emulateMedia({reducedMotion:'no-preference'});await root.evaluate(n=>n.libraryComponent.replay());
  pass('reduced motion freezes the clock and the air trail under a real pointer');

  const setRange=async(id,steps)=>{const input=page.locator('#'+id);await input.focus();for(let i=0;i<Math.abs(steps);i++)await page.keyboard.press(steps>0?'ArrowRight':'ArrowLeft');};
  await setRange('cardCount',4);await setRange('bend',-2);await setRange('aberration',2);await setRange('flySpeed',5);
  await page.locator('[data-stage-theme=dark]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#18181c');await page.screenshot({path:path.join(output,'desktop-dark.png'),fullPage:true});
  await page.locator('[data-stage-theme=light]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#ffffff');
  await page.locator('[data-stage-theme=dark]').click();
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());
  for(const pattern of [/"cardCount":20/,/"bend":70/,/"aberration":80/,/"flySpeed":45/,/"autoplay":true/,/#18181c/,/Cursor Trail/,/Chromatic abb\./,/Viewport/])assert.match(prompt,pattern);
  const delivery=await readCodeDocument(page);assert.match(delivery.markdown,/"cardCount":20/);assert.match(delivery.code,/#18181c/);assert.match(delivery.code,/webgl2/);
  assert.match(delivery.code,/data:image\/jpeg;base64,/);assert.ok(!/font\/ttf|IN FOCUS"/.test(delivery.code),'delivery carries no text layer or font');
  assert.ok(!delivery.code.includes('settings-scroll')&&!delivery.code.includes('library-header'));
  await fs.writeFile(path.join(output,delivery.filename),delivery.markdown);
  await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('"cardCount":20'));
  await page.locator('#reset').click();assert.equal(await page.locator('#preview-panel').isVisible(),false);
  assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().cardCount),16);assert.equal(await root.evaluate(n=>'text' in n.libraryComponent.getConfig()),false);
  assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#18181c');
  assert.equal(await root.getAttribute('data-motion'),'idle');assert.equal(await root.getAttribute('data-time'),'0.0000');
  await page.locator('#preview-tab').click();await page.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.running==='true');
  const layout=await page.evaluate(()=>{
    const settings=document.querySelector('.settings'),footer=document.querySelector('.settings-footer'),scroll=document.querySelector('.settings-scroll');
    const before=footer.getBoundingClientRect().y;scroll.scrollTop=scroll.scrollHeight;
    return {width:settings.getBoundingClientRect().width,before,after:footer.getBoundingClientRect().y,scroll:scroll.scrollTop,gap:document.querySelector('.settings-foot').getBoundingClientRect().top-document.querySelector('.settings-actions').getBoundingClientRect().bottom,title:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  assert.equal(layout.width,360);assert.equal(layout.before,layout.after);assert.ok(layout.scroll>0);assert.equal(layout.gap,10);assert.equal(layout.title,'28px');
  await page.screenshot({path:path.join(output,'desktop-controls.png'),fullPage:true});
  await page.locator('[data-stage-theme=light]').click();
  pass('real parameter edits, themes, prompt clipboard, current code document with embedded photos, code tab/reset and fixed 360px footer');

  await page.locator('#replay-animation').click();await page.waitForFunction(()=>Number(document.getElementById('paper-tunnel').dataset.time)>.2);
  await page.locator('#autoplay').uncheck();await page.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.motion==='idle');await still(root);
  await root.hover();await page.waitForTimeout(200);assert.equal(await root.getAttribute('data-motion'),'active');assert.ok(Number(await root.getAttribute('data-time'))>0);
  await page.mouse.move(2,2);await page.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.time==='0.0000');assert.equal(await root.getAttribute('data-motion'),'idle');
  await page.locator('#autoplay').check();await page.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.running==='true');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='offscreen-test-space';spacer.style.height='200vh';document.body.append(spacer);scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
  await page.waitForFunction(()=>document.getElementById('paper-tunnel').getBoundingClientRect().bottom<0);await page.waitForTimeout(200);await still(root);
  await root.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const resumed=Number(await root.getAttribute('data-time'));await page.waitForTimeout(160);assert.ok(Number(await root.getAttribute('data-time'))>resumed);
  await page.evaluate(()=>document.getElementById('offscreen-test-space').remove());
  pass('replay, hover-only mode returning to the first frame, offscreen suspension and resumption');

  const example=await context.newPage();observe(example);
  const html=delivery.code.replace('<!-- CSS','<div class="library-paper-tunnel" role="group" aria-label="Second independent instance"></div>\n<!-- CSS');
  const file=path.join(output,'standalone-two-instances.html');
  await fs.writeFile(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#242424;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px}body>.library-paper-tunnel{height:440px}</style>'+html);
  await example.route(/^https?:/,route=>route.abort());
  await example.goto(pathToFileURL(file).href);const instances=example.locator('.library-paper-tunnel');assert.equal(await instances.count(),2);
  await example.waitForFunction(()=>[...document.querySelectorAll('.library-paper-tunnel')].every(n=>n.dataset.renderer==='WebGL'&&n.dataset.images==='8'));
  await example.waitForTimeout(200);
  await instances.nth(0).hover();await example.waitForTimeout(220);assert.equal(await instances.nth(0).getAttribute('data-motion'),'active');assert.equal(await instances.nth(1).getAttribute('data-motion'),'running');
  assert.equal(await instances.nth(1).evaluate(n=>n.libraryComponent.getConfig().cardCount),20);
  await instances.nth(0).evaluate(n=>n.libraryComponent.destroy());assert.equal(await instances.nth(0).locator('canvas').count(),0);
  await instances.nth(1).hover();await example.waitForTimeout(150);assert.equal(await instances.nth(1).getAttribute('data-motion'),'active');
  const js=delivery.code.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];await example.addScriptTag({content:js});
  assert.equal(await instances.nth(0).locator('canvas').count(),1);assert.equal(await instances.nth(1).locator('canvas').count(),1);
  await example.mouse.move(1,1);await example.waitForTimeout(1500);
  await example.screenshot({path:path.join(output,'standalone-two-instances.png')});
  await instances.evaluateAll(nodes=>nodes.forEach(n=>n.libraryComponent.destroy()));
  assert.equal(await example.locator('canvas').count(),0);await example.close();
  pass('exact document code runs offline (network blocked) in an existing two-column page: independent input, disposal, remount without duplicate canvases');

  const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const mobile=await phone.newPage();observe(mobile);await mobile.goto(new URL('single-web/components/gallery/paper-wind-tunnel-studio/index.html',base).href);await mobile.locator('body[data-library-ready=true]').waitFor();
  const mobileRoot=mobile.locator('#paper-tunnel');await mobileRoot.scrollIntoViewIfNeeded();
  const mbox=await mobileRoot.boundingBox(),cdp=await phone.newCDPSession(mobile),touch={x:mbox.x+mbox.width*.5,y:mbox.y+mbox.height*.3};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(180);assert.equal(await mobileRoot.getAttribute('data-motion'),'active');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x+40,y:touch.y+3}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.motion==='running');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(120);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('paper-tunnel').dataset.motion==='running');
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.screenshot({path:path.join(output,'mobile.png'),fullPage:true});
  pass('390px phone: real touch start/move/release/cancel and no horizontal overflow');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console exceptions or failed resource requests');
})().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();});
