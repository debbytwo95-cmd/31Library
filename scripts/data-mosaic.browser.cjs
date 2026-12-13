/* Exercise the rendered Vue workbench and the exact delivered standalone code. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const readCodeDocument=require('./read-code-document.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve('output/data-mosaic');
const report={checks:[],errors:[],badResponses:[]};
const pass=text=>{report.checks.push(text);console.log('PASS:',text);};
let browser;
// Read the final WebGL2 frame (preserveDrawingBuffer) as top-down CSS-pixel samples of the blue channel.
const readBlue=canvas=>canvas.evaluate(c=>{
  const gl=c.getContext('webgl2'),w=c.width,h=c.height,p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
  const box=c.getBoundingClientRect(),W=Math.round(box.width),H=Math.round(box.height),s=w/W,out=new Uint8Array(W*H);
  for(let y=0;y<H;y++){const row=h-1-Math.min(h-1,Math.floor(y*s));for(let x=0;x<W;x++)out[y*W+x]=p[(row*w+Math.min(w-1,Math.floor(x*s)))*4+2];}
  return {W,H,data:[...out]};
});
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
    await page.locator('[data-category=background]').click();await page.locator('#search').fill('Data Mosaic');await page.locator('[data-filter=hover]').click();
    assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator('[data-project=data-mosaic-studio] iframe'),root=frame.locator('#data-mosaic');
    await frame.locator('body[data-library-ready=true]').waitFor();assert.equal(await root.getAttribute('data-renderer'),'WebGL');
    await page.mouse.move(2,2);await page.waitForTimeout(600);await still(root);
    assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');assert.equal(await root.getAttribute('data-time'),'0.0000');
    assert.equal(await frame.locator('#preview-panel').getAttribute('data-theme'),'dark');
    const raster=()=>root.evaluate(n=>n.querySelector('canvas').toDataURL());
    const initial=await raster(),before=await root.screenshot();
    await root.hover();await page.waitForTimeout(400);assert.equal(await root.getAttribute('data-motion'),'active');
    assert.ok(Number(await root.getAttribute('data-time'))>0);assert.ok(!before.equals(await root.screenshot()),'cover moves under a real pointer');
    await page.mouse.move(2,2);
    await page.waitForFunction(()=>document.querySelector('[data-project=data-mosaic-studio] iframe').contentDocument.querySelector('#data-mosaic').dataset.motion==='idle');
    await still(root);assert.equal(await root.getAttribute('data-time'),'0.0000');
    assert.equal(await raster(),initial,'cover returns to the identical first frame, including tracking state');
    await page.locator('[data-project=data-mosaic-studio] .card-info').click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/background\/data-mosaic-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Data Mosaic');
    await page.frameLocator('[data-project=data-mosaic-studio] iframe').locator('body[data-library-ready=true]').waitFor();
    await page.frameLocator('[data-project=data-mosaic-studio] iframe').locator('#data-mosaic').click();await page.waitForURL(/data-mosaic-studio\/index.html/);
    await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': category/search/filter, black cover with real hover and exact first-frame reset, both click targets, return and refresh on repository subpath');
  }
  const root=page.locator('#data-mosaic'),canvas=root.locator('canvas');
  assert.equal(await canvas.count(),1);assert.equal(await root.getAttribute('data-tracking'),'true');
  await page.mouse.move(2,2);await page.waitForTimeout(600);assert.equal(await root.getAttribute('data-motion'),'running');
  const noHover=await canvas.screenshot();await page.waitForTimeout(300);assert.ok(!noHover.equals(await canvas.screenshot()),'animation runs without hovering');
  await page.screenshot({path:path.join(output,'desktop-dark.png'),fullPage:true});
  pass('detail page runs continuously on one WebGL2 canvas with float tracking targets');

  // Reference-sized frame: compare blue-channel statistics with the recording measured in REFERENCE.md.
  await root.evaluate(n=>{n.style.cssText='width:1152px;height:720px;min-height:0;aspect-ratio:auto;flex:none';n.libraryComponent.replay();});
  // The recording figures average 68 mature frames, so average several frames here too.
  const frames=[];
  for(const at of [1.6,3,4.4,5.8,7.2,8.6]){
    await page.waitForFunction(t=>Number(document.getElementById('data-mosaic').dataset.time)>t,at);
    frames.push(await readBlue(canvas).then(({W,H,data})=>{
      const values=[],rows=new Array(H).fill(0);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const b=data[y*W+x];rows[y]+=b;if(y>=72&&y<384)values.push(b);}
      values.sort((a,b)=>a-b);const q=f=>values[Math.floor(f*(values.length-1))],peak=Math.max(...rows);
      return {mean:values.reduce((a,b)=>a+b,0)/values.length,p75:q(.75),p95:q(.95),band:rows.filter(e=>e>peak*.1).length,top:rows.slice(0,360).reduce((a,b)=>a+b,0),bottom:rows.slice(360).reduce((a,b)=>a+b,0)};
    }));
  }
  const average=key=>frames.reduce((sum,f)=>sum+f[key],0)/frames.length;
  const stats={mean:average('mean'),p75:average('p75'),p95:average('p95'),band:average('band'),top:average('top'),bottom:average('bottom'),frames};
  report.stats=stats;await root.screenshot({path:path.join(output,'reference-size.png')});
  assert.ok(stats.mean>24&&stats.mean<50,'blue mean near the recording (36.4): '+JSON.stringify(stats));
  assert.ok(stats.p95>140&&stats.p95<245&&stats.p75>15&&stats.p75<60,'blue percentiles near the recording (p75 33, p95 195)');
  assert.ok(stats.band>230&&stats.band<380&&stats.top>stats.bottom*3,'light band ~319px high in the upper part of the frame');
  pass('1152×720 frames match the recording statistics: '+JSON.stringify({mean:stats.mean.toFixed(1),p75:stats.p75.toFixed(1),p95:stats.p95.toFixed(1),band:stats.band.toFixed(0)}));

  // Isolate Noise Fill + Vignette and measure rightward travel against the shader clock.
  await root.evaluate(n=>{n.libraryComponent.update({mondrianAmount:0,ditherMix:0,blobCount:0,outlineOpacity:0,glowMix:0});n.libraryComponent.replay();});
  await page.waitForFunction(()=>Number(document.getElementById('data-mosaic').dataset.time)>.5);
  // Pause around each readback so the clock and the pixels belong to the same frame.
  const sample=async()=>{await root.evaluate(n=>n.libraryComponent.pause());const result={t:Number(await root.getAttribute('data-time')),...(await readBlue(canvas))};await root.evaluate(n=>n.libraryComponent.play());return result;};
  const first=await sample();await page.waitForTimeout(500);const second=await sample();
  const drift=(()=>{
    const {W}=first,costs=[];
    for(let dx=-10;dx<=80;dx++){let error=0,count=0;for(let y=150;y<300;y+=2)for(let x=100;x<W-100;x+=2){error+=Math.abs(second.data[y*W+x]-first.data[y*W+x-dx]);count++;}costs.push({dx,error:error/count});}
    const best=costs.sort((a,b)=>a.error-b.error)[0],dt=second.t-first.t;return {best,dt,speed:best.dx/dt,expected:.0964*720};
  })();
  report.drift=drift;
  assert.ok(drift.dt>.3&&Math.abs(drift.speed-drift.expected)<drift.expected*.2,'Noise Fill drifts right at ~69px/s on a 720px-high frame: '+JSON.stringify(drift));
  pass('Perlin drift travels right at '+drift.speed.toFixed(1)+'px/s (expected '+drift.expected.toFixed(1)+')');
  await root.evaluate(n=>{n.style.cssText='';n.libraryComponent.update({mondrianAmount:82,ditherMix:39,blobCount:8,outlineOpacity:67,glowMix:27});n.libraryComponent.replay();});

  // Mondrian alone (dither/outline/tracking off): mid-tone pixels become flat, matching both horizontal and vertical neighbours.
  const flatness=async amount=>{await root.evaluate((n,a)=>{n.libraryComponent.update({mondrianAmount:a,ditherMix:0,outlineOpacity:0,blobCount:0});n.libraryComponent.pause();},amount);
    const {W,H,data}=await readBlue(canvas);let equal=0,count=0;
    for(let y=Math.floor(H*.15)+1;y<Math.floor(H*.45);y++)for(let x=1;x<W;x++){const b=data[y*W+x];if(b>40&&b<230){count++;if(Math.abs(b-data[y*W+x-1])<=1&&Math.abs(b-data[(y-1)*W+x])<=1)equal++;}}
    return equal/Math.max(1,count);};
  const blocky=await flatness(82),smooth=await flatness(0);report.mondrian={blocky,smooth};
  assert.ok(blocky>.6&&blocky>smooth*2,'Mondrian turns fine noise into flat blocks: '+JSON.stringify(report.mondrian));
  await root.evaluate(n=>{n.libraryComponent.update({mondrianAmount:82,ditherMix:39,outlineOpacity:67,blobCount:8});n.libraryComponent.replay();});
  pass('Mondrian layer partitions the noise into flat rectangles');

  // Empty slots all spawn on the strongest cell in their first frame; collision checks spread them on the next.
  await page.waitForFunction(()=>new Set(document.getElementById('data-mosaic').libraryComponent.getTrackers().map(p=>p.u.toFixed(3)+','+p.v.toFixed(3))).size>=3,null,{timeout:15000});
  const trackers=await root.evaluate(n=>n.libraryComponent.getTrackers());report.trackers=trackers;
  assert.ok(trackers.length<=8&&trackers.every(p=>p.x>=0&&p.y>=0&&p.size>0&&p.confidence>=.1),'tracker slots stay within the 8-blob budget');
  const marks=async patch=>{await root.evaluate((n,p)=>{n.libraryComponent.pause();n.libraryComponent.update(p);},patch);return canvas.evaluate(c=>c.toDataURL());};
  const withMarks=await marks({}),noLinks=await marks({connections:false}),noLabels=await marks({connections:false,labels:false});
  assert.notEqual(withMarks,noLinks,'connector lines render');assert.notEqual(noLinks,noLabels,'size labels render');
  await root.evaluate(n=>{n.libraryComponent.update({connections:true,labels:true});n.libraryComponent.play();});
  await root.screenshot({path:path.join(output,'tracking.png')});
  pass('blob tracking finds '+trackers.length+' slots; dotted loop connectors and size labels are independently toggleable');

  // Reduced motion freezes the clocks, which makes the pointer glow directly measurable.
  await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(2,2);
  await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.reduced==='true');
  await root.evaluate(n=>n.libraryComponent.reset());assert.equal(await root.getAttribute('data-time'),'0.0000');
  const box=await root.boundingBox(),spot={x:box.width*.3,y:box.height*.32};
  await page.mouse.move(box.x+spot.x,box.y+spot.y);await page.waitForTimeout(150);assert.equal(await root.getAttribute('data-motion'),'reduced');await still(root);
  const glowAt=async()=>{const {W,data}=await readBlue(canvas);let sum=0,count=0;for(let y=Math.round(spot.y-25);y<spot.y+25;y++)for(let x=Math.round(spot.x-25);x<spot.x+25;x++){sum+=data[y*W+x];count++;}return sum/count;};
  const lit=await glowAt();await root.evaluate(n=>n.libraryComponent.update({glowMix:0}));const unlit=await glowAt();await root.evaluate(n=>n.libraryComponent.update({glowMix:27}));
  report.glow={lit,unlit};assert.ok(lit>unlit+3,'Circle glow brightens the scene under the pointer: '+JSON.stringify(report.glow));
  assert.equal(await root.getAttribute('data-time'),'0.0000');
  await page.mouse.move(2,2);await page.emulateMedia({reducedMotion:'no-preference'});await root.evaluate(n=>n.libraryComponent.replay());
  pass('reduced motion freezes time; the additive glow follows the real pointer');

  const setRange=async(id,value)=>{const input=page.locator('#'+id);await input.focus();await input.press('Home');const min=Number(await input.getAttribute('min'));for(let i=min;i<value;i++)await input.press('ArrowRight');};
  await setRange('blobCount',5);await page.locator('#connections').uncheck();
  await page.locator('#ditherMix').focus();await page.keyboard.press('ArrowLeft');await page.locator('#outlineOpacity').focus();await page.keyboard.press('ArrowRight');
  await page.locator('#noiseScale').focus();await page.keyboard.press('ArrowRight');
  await page.locator('[data-stage-theme=light]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#f7f7f8');await page.screenshot({path:path.join(output,'desktop-light.png'),fullPage:true});
  await page.locator('[data-stage-theme=dark]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());
  for(const pattern of [/"blobCount":5/,/"ditherMix":38/,/"outlineOpacity":68/,/"noiseScale":535/,/"connections":false/,/"autoplay":true/,/#000000/,/Mondrian/,/Blob Tracking/])assert.match(prompt,pattern);
  const delivery=await readCodeDocument(page);assert.match(delivery.markdown,/"blobCount":5/);assert.match(delivery.code,/#000000/);assert.match(delivery.code,/webgl2/);
  assert.ok(!delivery.code.includes('settings-scroll')&&!delivery.code.includes('library-header'));
  await fs.writeFile(path.join(output,delivery.filename),delivery.markdown);
  await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('"blobCount":5'));
  await page.locator('#reset').click();assert.equal(await page.locator('#preview-panel').isVisible(),false);
  assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().blobCount),8);assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
  assert.equal(await root.getAttribute('data-motion'),'idle');assert.equal(await root.getAttribute('data-time'),'0.0000');
  await page.locator('#preview-tab').click();await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.running==='true');
  const layout=await page.evaluate(()=>{
    const settings=document.querySelector('.settings'),footer=document.querySelector('.settings-footer'),scroll=document.querySelector('.settings-scroll');
    const before=footer.getBoundingClientRect().y;scroll.scrollTop=scroll.scrollHeight;
    return {width:settings.getBoundingClientRect().width,before,after:footer.getBoundingClientRect().y,scroll:scroll.scrollTop,gap:document.querySelector('.settings-foot').getBoundingClientRect().top-document.querySelector('.settings-actions').getBoundingClientRect().bottom,title:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  assert.equal(layout.width,360);assert.equal(layout.before,layout.after);assert.ok(layout.scroll>0);assert.equal(layout.gap,10);assert.equal(layout.title,'28px');
  await page.screenshot({path:path.join(output,'desktop-controls.png'),fullPage:true});
  pass('real parameter edits, themes, prompt clipboard, current code document, code tab/reset and fixed 360px footer');

  await page.locator('#replay-animation').click();await page.waitForFunction(()=>Number(document.getElementById('data-mosaic').dataset.time)>.2);
  await page.locator('#autoplay').uncheck();await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='idle');await still(root);
  await root.hover();await page.waitForTimeout(200);assert.equal(await root.getAttribute('data-motion'),'active');assert.ok(Number(await root.getAttribute('data-time'))>0);
  await page.mouse.move(2,2);await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.time==='0.0000');assert.equal(await root.getAttribute('data-motion'),'idle');
  await page.locator('#autoplay').check();await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.running==='true');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='offscreen-test-space';spacer.style.height='200vh';document.body.append(spacer);scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
  await page.waitForFunction(()=>document.getElementById('data-mosaic').getBoundingClientRect().bottom<0);await page.waitForTimeout(200);await still(root);
  await root.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const resumed=Number(await root.getAttribute('data-time'));await page.waitForTimeout(160);assert.ok(Number(await root.getAttribute('data-time'))>resumed);
  await page.evaluate(()=>document.getElementById('offscreen-test-space').remove());
  pass('replay, hover-only mode returning to the first frame, offscreen suspension and resumption');

  const example=await context.newPage();observe(example);
  const html=delivery.code.replace('<!-- CSS','<div class="library-data-mosaic" role="group" aria-label="Second independent instance"></div>\n<!-- CSS');
  const file=path.join(output,'standalone-two-instances.html');
  await fs.writeFile(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#242424;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px}body>.library-data-mosaic{height:440px}</style>'+html);
  await example.goto(pathToFileURL(file).href);const instances=example.locator('.library-data-mosaic');assert.equal(await instances.count(),2);
  await example.waitForFunction(()=>[...document.querySelectorAll('.library-data-mosaic')].every(n=>n.dataset.renderer==='WebGL'));
  await instances.nth(0).hover();await example.waitForTimeout(220);assert.equal(await instances.nth(0).getAttribute('data-motion'),'active');assert.equal(await instances.nth(1).getAttribute('data-motion'),'running');
  assert.equal(await instances.nth(1).evaluate(n=>n.libraryComponent.getConfig().blobCount),5);
  await instances.nth(0).evaluate(n=>n.libraryComponent.destroy());assert.equal(await instances.nth(0).locator('canvas').count(),0);
  await instances.nth(1).hover();await example.waitForTimeout(150);assert.equal(await instances.nth(1).getAttribute('data-motion'),'active');
  const js=delivery.code.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];await example.addScriptTag({content:js});
  assert.equal(await instances.nth(0).locator('canvas').count(),1);assert.equal(await instances.nth(1).locator('canvas').count(),1);
  await example.mouse.move(1,1);await example.waitForTimeout(1500);
  await example.screenshot({path:path.join(output,'standalone-two-instances.png')});
  await instances.evaluateAll(nodes=>nodes.forEach(n=>n.libraryComponent.destroy()));
  assert.equal(await example.locator('canvas').count(),0);await example.close();
  pass('exact document code runs offline in an existing two-column page: independent input, disposal, remount without duplicate canvases');

  const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const mobile=await phone.newPage();observe(mobile);await mobile.goto(new URL('single-web/components/background/data-mosaic-studio/index.html',base).href);await mobile.locator('body[data-library-ready=true]').waitFor();
  const mobileRoot=mobile.locator('#data-mosaic');await mobileRoot.scrollIntoViewIfNeeded();
  const mbox=await mobileRoot.boundingBox(),cdp=await phone.newCDPSession(mobile),touch={x:mbox.x+mbox.width*.5,y:mbox.y+mbox.height*.3};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(180);assert.equal(await mobileRoot.getAttribute('data-motion'),'active');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x+20,y:touch.y+3}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(120);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.screenshot({path:path.join(output,'mobile.png'),fullPage:true});
  pass('390px phone: real touch start/move/release/cancel and no horizontal overflow');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console exceptions or failed resource requests');
})().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();});
