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
  const ready=async(url)=>{const response=await page.goto(url);assert.equal(response.status(),200);await page.locator('body[data-library-ready=true]').waitFor();};
  const still=async(root)=>{const frame=await root.getAttribute('data-frame');await page.waitForTimeout(220);assert.equal(await root.getAttribute('data-frame'),frame,'idle does not redraw');};
  for(const entry of ['index.html','single-web/components/index.html']){
    await ready(new URL(entry,base).href);
    await page.locator('[data-category=background]').click();await page.locator('#search').fill('Data Mosaic');await page.locator('[data-filter=hover]').click();
    assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator('[data-project=data-mosaic-studio] iframe'),root=frame.locator('#data-mosaic');
    await frame.locator('body[data-library-ready=true]').waitFor();assert.equal(await root.getAttribute('data-renderer'),'WebGL');
    await page.mouse.move(2,2);await page.waitForTimeout(900);await still(root);assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
    assert.equal(await frame.locator('#preview-panel').getAttribute('data-theme'),'dark');
    const raster=()=>root.evaluate(n=>[...n.querySelectorAll('canvas')].map(c=>c.toDataURL()));
    const initialRaster=await raster();
    const before=await root.screenshot();
    await root.hover();await page.waitForTimeout(250);assert.equal(await root.getAttribute('data-motion'),'active');
    assert.ok(Number(await root.getAttribute('data-time'))>0);assert.ok(!before.equals(await root.screenshot()));
    await page.mouse.move(2,2);await page.waitForFunction(()=>document.querySelector('[data-project=data-mosaic-studio] iframe').contentDocument.querySelector('#data-mosaic').dataset.motion==='idle');
    await still(root);const restored=await root.screenshot(),restoredRaster=await raster();
    assert.deepEqual(restoredRaster,initialRaster,'both WebGL and tracking overlay return to identical initial pixels');
    if(!before.equals(restored)){await fs.writeFile(path.join(output,'cover-before.png'),before);await fs.writeFile(path.join(output,'cover-restored.png'),restored);}
    assert.ok(before.equals(restored),'cover returns to identical initial pixels');
    await page.locator('[data-project=data-mosaic-studio] .card-info').click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/background\/data-mosaic-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Data Mosaic');
    await page.frameLocator('[data-project=data-mosaic-studio] iframe').locator('body[data-library-ready=true]').waitFor();
    await page.frameLocator('[data-project=data-mosaic-studio] iframe').locator('#data-mosaic').click();await page.waitForURL(/data-mosaic-studio\/index.html/);
    await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': category/search/filter, black cover with real hover/reset, both click targets, return and refresh on repository subpath');
  }
  const root=page.locator('#data-mosaic'),canvas=root.locator('canvas').first();
  await page.locator('#replay-animation').click();
  const blueEnergy=()=>canvas.evaluate(c=>{const gl=c.getContext('webgl'),p=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let sum=0;for(let i=2;i<p.length;i+=4)sum+=p[i];return sum/(c.width*c.height);});
  const opening=await blueEnergy();await root.screenshot({path:path.join(output,'entrance-start.png')});
  await page.waitForFunction(()=>Number(document.getElementById('data-mosaic').dataset.entrance)>.55);
  await root.screenshot({path:path.join(output,'entrance-middle.png')});
  await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.entrance==='1.0000');
  const opened=await blueEnergy();assert.ok(opened>opening*3,'center grain expands into the complete field');
  await root.screenshot({path:path.join(output,'entrance-complete.png')});report.entrance={opening,opened};pass('observed 1.5s center-grain reveal, completion, continuous motion and a real replay control');
  await page.mouse.move(2,2);await page.waitForTimeout(900);assert.equal(await root.getAttribute('data-motion'),'running');
  const noHover=await canvas.screenshot();await page.waitForTimeout(300);assert.ok(!noHover.equals(await canvas.screenshot()),'geometry runs without hovering');
  await page.screenshot({path:path.join(output,'desktop-dark.png'),fullPage:true});
  const before=await canvas.screenshot();await root.hover();await page.waitForTimeout(350);
  assert.equal(await root.getAttribute('data-motion'),'active');assert.ok(!before.equals(await canvas.screenshot()));
  const middle=await canvas.screenshot();await page.waitForTimeout(300);assert.ok(!middle.equals(await canvas.screenshot()),'ongoing geometric recomposition, beyond static pointer brightness');
  await root.screenshot({path:path.join(output,'motion-dark.png')});
  await page.mouse.move(2,2);await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  const elapsed=Number(await root.getAttribute('data-time'));await page.waitForTimeout(180);assert.ok(Number(await root.getAttribute('data-time'))>elapsed,'pointer leave retains ongoing block movement');
  const pixels=await canvas.evaluate(c=>{const gl=c.getContext('webgl'),p=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let blue=0;for(let i=0;i<p.length;i+=4)if(p[i+2]>p[i]+20&&p[i+1]>p[i]+10)blue++;return {blue,total:c.width*c.height};});
  assert.ok(pixels.blue>pixels.total*.015,'GPU output contains a visible cyan pixel field');report.pixels=pixels;
  await root.focus();assert.equal(await root.getAttribute('data-motion'),'running');
  await page.keyboard.down('Enter');await page.waitForTimeout(150);assert.equal(await root.getAttribute('data-motion'),'active');await page.keyboard.up('Enter');await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  await page.keyboard.down('Space');await page.waitForTimeout(120);await page.locator('#reset').click();await page.keyboard.up('Space');assert.equal(await root.getAttribute('data-motion'),'idle');
  await still(root);assert.equal(await root.getAttribute('data-time'),'0.0000');
  pass('black default, ongoing movement without hover and after leave, keyboard halo and a reset that pauses cleanly');
  // Remove all temporal grain and tracking. Changes must now come from real
  // rectangle boundaries, not from a new random pixel fill every frame.
  await root.evaluate(n=>{n.libraryComponent.update({autoplay:true,grain:0,gradient:0,density:0,tracking:0,response:0,flow:0,dither:0});n.libraryComponent.reset();});
  const boundaries=()=>canvas.evaluate(c=>{
    const gl=c.getContext('webgl'),data=new Uint8Array(c.width*4),rows=[];
    for(const fraction of [.34,.42,.5,.58,.66]){
      gl.readPixels(0,Math.floor(c.height*fraction),c.width,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
      const runs=[];let start=-1;
      for(let x=0;x<c.width;x++){const lit=data[x*4+2]>85;if(lit&&start<0)start=x;if((!lit||x===c.width-1)&&start>=0){if(x-start>5)runs.push([start,x]);start=-1;}}
      rows.push(runs);
    }return rows;
  });
  const geometryBefore=await boundaries();await root.screenshot({path:path.join(output,'geometry-before.png')});
  await root.evaluate(n=>n.libraryComponent.play());await page.waitForTimeout(1200);await root.evaluate(n=>n.libraryComponent.pause());
  const geometryAfter=await boundaries();await root.screenshot({path:path.join(output,'geometry-after.png')});
  assert.ok(geometryBefore.some((runs,i)=>runs.some(([a,b])=>geometryAfter[i].some(([c,d])=>Math.min(b,d)-Math.max(a,c)>8&&Math.abs(a-c)+Math.abs(b-d)>8))),'actual block edges translate/resize with all noise, dots, labels and halo disabled');
  report.geometry={before:geometryBefore,after:geometryAfter};pass('GPU boundary samples prove real rectangle movement and resizing with every flickering overlay disabled');
  // Freeze the partition, evolution, dither and pointer. Correlate only
  // rectangle interiors: the source must travel right underneath fixed bounds.
  // Magnify the smaller calibrated cells to leave a safe interior margin for
  // correlation in both directions; preserve the same shader and motion.
  await root.evaluate(n=>{const api=n.libraryComponent;api.update({scale:155,partitionSpeed:0,flow:27,noiseSpeed:0,dither:0,grain:100,gradient:0,density:0,tracking:0});api.reset();});
  await canvas.evaluate(c=>{const gl=c.getContext('webgl');window.flowBefore=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,window.flowBefore);window.fixedRegions=c.parentElement.libraryComponent.getRegions();});
  await root.evaluate(n=>n.libraryComponent.play());await page.waitForFunction(()=>Number(document.getElementById('data-mosaic').dataset.time)>.31);await root.evaluate(n=>n.libraryComponent.pause());
  const flow=await canvas.evaluate(c=>{
    const gl=c.getContext('webgl'),after=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,after);
    const api=c.parentElement.libraryComponent,regions=api.getRegions(),sx=c.width/c.getBoundingClientRect().width,sy=c.height/c.getBoundingClientRect().height,costs=[];
    for(let dx=-35;dx<=35;dx++){
      let error=0,count=0;
      for(const box of window.fixedRegions){const left=Math.ceil(box.x*sx)+38,right=Math.floor((box.x+box.width)*sx)-38,top=Math.ceil(box.y*sy)+4,bottom=Math.floor((box.y+box.height)*sy)-4;
        if(left<38||right>=c.width-38||left>=right)continue;
        for(let y=top;y<bottom;y+=3)for(let x=left;x<right;x+=2){if(y<0||y>=c.height)continue;const row=c.height-1-y,i=(row*c.width+x)*4+2,j=(row*c.width+x-dx)*4+2;error+=Math.abs(after[i]-window.flowBefore[j]);count++;}
      }costs.push({dx,error:error/Math.max(1,count),count});
    }
    const best=[...costs].sort((a,b)=>a.error-b.error)[0];return {best,zero:costs.find(p=>p.dx===0),regionsFixed:regions.every(p=>{const q=window.fixedRegions.find(r=>r.id===p.id);return !!q&&Math.abs(p.cx-q.cx)+Math.abs(p.cy-q.cy)<.001;})};
  });
  assert.ok(flow.regionsFixed&&flow.best.count>30&&flow.best.dx>5&&flow.best.error<flow.zero.error*.85,'source texture moves right within fixed partitions, independent of a moving light band: '+JSON.stringify(flow));
  report.flow=flow;await root.screenshot({path:path.join(output,'perlin-drift.png')});pass('GPU interior correlation proves rightward Perlin drift underneath fixed geometry');
  await root.evaluate(n=>{n.libraryComponent.update({scale:100,flow:0,noiseSpeed:0,partitionSpeed:0,dither:0,grain:0,gradient:90});n.libraryComponent.reset();});
  const stable=await canvas.evaluate(c=>c.toDataURL());await root.evaluate(n=>n.libraryComponent.play());await page.waitForTimeout(350);await root.evaluate(n=>n.libraryComponent.pause());
  assert.equal(await canvas.evaluate(c=>c.toDataURL()),stable,'all independent motion sources disabled leaves exact GPU pixels unchanged');
  await root.evaluate(n=>{n.libraryComponent.update({dither:39,ditherSpeed:50});n.libraryComponent.reset();});
  const ditherBefore=await canvas.evaluate(c=>c.toDataURL());await root.evaluate(n=>n.libraryComponent.play());await page.waitForTimeout(450);await root.evaluate(n=>n.libraryComponent.pause());
  assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),ditherBefore,'animated blue-noise thresholds change pixels with noise and geometry frozen');
  await root.screenshot({path:path.join(output,'blue-noise-dither.png')});pass('full-field blue-noise dithering animates independently, and all clocks can freeze exactly');
  await root.evaluate(n=>{n.libraryComponent.update({scale:155,flow:0,dither:0,noiseSpeed:10,partitionSpeed:17,grain:0,density:0});n.libraryComponent.reset();});
  // A flat, noise-free rectangle is the control. Look for brightness changes
  // entirely inside a previously uniform fill, away from its moving edges.
  await root.evaluate(n=>{n.libraryComponent.update({autoplay:false,gradient:0});n.libraryComponent.reset();});
  await canvas.evaluate(c=>{const gl=c.getContext('webgl');window.gradientBefore=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,window.gradientBefore);});
  await root.screenshot({path:path.join(output,'gradient-disabled.png')});
  await root.evaluate(n=>n.libraryComponent.update({gradient:100}));
  const gradient=await canvas.evaluate(c=>{
    const gl=c.getContext('webgl'),after=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,after);
    const before=window.gradientBefore,samples=[];let maximum=0,total=0;
    for(let y=Math.floor(c.height*.28);y<c.height*.72-18;y+=3)for(let x=4;x<c.width-4;x+=3){
      const i=(y*c.width+x)*4,reference=before[i+2];if(reference<85||reference>230)continue;
      let uniform=true;for(let dy=1;dy<=18;dy++){if(Math.abs(before[((y+dy)*c.width+x)*4+2]-reference)>2){uniform=false;break;}}
      if(!uniform)continue;const j=((y+18)*c.width+x)*4,difference=Math.abs(after[i+2]-after[j+2]);
      if(difference>25){total++;maximum=Math.max(maximum,difference);if(samples.length<8)samples.push({x,y,flat:[before[i+2],before[j+2]],gradient:[after[i+2],after[j+2]]});}
    }return {total,maximum,samples};
  });
  assert.ok(gradient.total>25&&gradient.maximum>40,'individual uniform block interiors acquire a substantial gradient with geometry/time frozen: '+JSON.stringify(gradient));
  report.gradient=gradient;await root.screenshot({path:path.join(output,'gradient-enabled.png')});pass('GPU interior profiles prove block-local gradients independently of the global field fade, grain and motion');
  // Freeze geometry so black-gap illumination measures the halo in isolation.
  await root.evaluate(n=>{n.libraryComponent.update({scale:100,autoplay:false,speed:0,response:100});n.libraryComponent.reset();});
  const haloPoint=await canvas.evaluate(c=>{const gl=c.getContext('webgl');window.haloBefore=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,window.haloBefore);let best={x:0,y:0,count:-1};for(let y=Math.floor(c.height*.42);y<c.height*.58;y+=12)for(let x=Math.floor(c.width*.2);x<c.width*.8;x+=12){let count=0;for(let dy=-12;dy<=12;dy++)for(let dx=-12;dx<=12;dx++)if(window.haloBefore[((y+dy)*c.width+x+dx)*4+2]<4)count++;if(count>best.count)best={x,y,count};}window.haloPoint=best;return {x:best.x/c.width,y:1-best.y/c.height};});
  const haloBox=await root.boundingBox();await root.hover({position:{x:haloPoint.x*haloBox.width,y:haloPoint.y*haloBox.height}});await page.waitForTimeout(400);
  const halo=await canvas.evaluate(c=>{
    const gl=c.getContext('webgl'),after=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,after);
    let gaps=0,gain=0;const p=window.haloPoint;for(let y=p.y-12;y<=p.y+12;y++)for(let x=p.x-12;x<=p.x+12;x++){const i=(y*c.width+x)*4;if(window.haloBefore[i+2]<4&&after[i+2]>8){gaps++;gain+=after[i+2]-window.haloBefore[i+2];}}return {gaps,meanGain:gain/Math.max(1,gaps)};
  });assert.ok(halo.gaps>100&&halo.meanGain<50,'a subtle independent halo illuminates previously black gaps');report.halo=halo;
  await root.screenshot({path:path.join(output,'halo.png')});await page.mouse.move(2,2);await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='idle');
  await root.evaluate(n=>{n.libraryComponent.update({autoplay:true,speed:60,flow:27,dither:39,grain:80,gradient:90,density:70,tracking:14,response:35});n.libraryComponent.reset();n.libraryComponent.play();});
  const connections=[];for(let i=0;i<22;i++){await page.waitForTimeout(160);connections.push({count:Number(await root.getAttribute('data-links')),energy:Number(await root.getAttribute('data-link-energy'))});if(i===4||i===15)await root.screenshot({path:path.join(output,'connections-'+i+'.png')});}
  assert.ok(new Set(connections.map(value=>value.count)).size>1);assert.ok(connections.every(value=>value.count<14));assert.ok(new Set(connections.map(value=>value.energy)).size>5);
  report.connections=connections;pass('isolated GPU halo on black gaps and sparse intermittent data connections with changing energy');
  await page.waitForFunction(()=>Number(document.getElementById('data-mosaic').dataset.links)>=3&&Number(document.getElementById('data-mosaic').dataset.linkEnergy)>2);
  const signal=await root.locator('canvas').nth(1).evaluate(c=>{
    const api=c.parentElement.libraryComponent,ctx=c.getContext('2d');api.pause();
    const before=ctx.getImageData(0,0,c.width,c.height).data;
    api.update({connectionBrightness:0});const after=ctx.getImageData(0,0,c.width,c.height).data;
    let brightLinePixels=0,peak=0;for(let i=0;i<before.length;i+=4){const difference=before[i+3]-after[i+3];if(before[i+2]>160&&difference>100)brightLinePixels++;peak=Math.max(peak,difference);}
    api.update({connectionBrightness:130});api.pause();return {brightLinePixels,peak};
  });assert.ok(signal.brightLinePixels>150&&signal.peak>180,'clear, bright data-link pixels remain distinguishable from both grain and persistent labels');
  report.signal=signal;await root.screenshot({path:path.join(output,'connections-bright.png')});await root.evaluate(n=>n.libraryComponent.play());pass('bright connection layer is independently measurable and its brightness control hides links without hiding nodes');
  const registration=await canvas.evaluate(c=>{
    const api=c.parentElement.libraryComponent;api.pause();const trackers=api.getTrackers(),regions=api.getTrackingCells();
    const gl=c.getContext('webgl'),data=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    const box=c.getBoundingClientRect(),sx=c.width/box.width,sy=c.height/box.height;
    return trackers.map(p=>{
      const region=regions.find(r=>r.id===p.id);let peak=0;
      if(region)for(let y=Math.ceil(region.y*sy);y<Math.floor((region.y+region.height)*sy);y+=3)for(let x=Math.ceil(region.x*sx);x<Math.floor((region.x+region.width)*sx);x+=3){const a=Math.max(0,Math.min(c.width-1,x)),b=Math.max(0,Math.min(c.height-1,c.height-1-y));peak=Math.max(peak,data[(b*c.width+a)*4+2]);}
      return {id:p.id,registered:!!region&&Math.abs(p.x-region.cx)<region.width*.36+3&&Math.abs(p.y-region.cy)<region.height*.32+3,peak,size:p.size,mean:region?.mean,motion:region?.motion,offset:region?Math.hypot(p.x-region.cx,p.y-region.cy):0};
    });
  });
  assert.ok(registration.length>=3&&registration.every(p=>p.registered&&p.mean>.024),'tracker coordinates and signal statistics belong to measured grid cells');
  assert.ok(registration.filter(p=>p.peak>25).length>=registration.length*.7,'selected cells contain actual visible GPU signal');
  report.registration=registration;await root.evaluate(n=>n.libraryComponent.play());
  const locks=[];for(let i=0;i<8;i++){await page.waitForTimeout(170);locks.push(await root.evaluate(n=>n.libraryComponent.getTrackers().map(p=>({id:p.id,motion:p.motion,offset:Math.hypot(p.x-p.box.x-p.box.width/2,p.y-p.box.y-p.box.height/2)}))));}
  assert.ok(locks.some(list=>list.some(p=>p.motion>.01)),'actual frame-to-frame signal movement drives activity scores');
  assert.ok(new Set(locks.map(list=>list.map(p=>p.id).join(','))).size>1,'selected cells change as actual signal changes');
  assert.ok(locks.slice(1).some((list,i)=>list.some(p=>locks[i].some(q=>q.id===p.id))),'previous active cells persist across samples');
  assert.ok(locks.some(list=>list.some(p=>p.offset>3)),'local signal centroid moves nodes beyond cosmetic jitter without leaving their sample cells');
  report.locks=locks;pass('GPU sampled lattice detects motion, retains active targets, and changes locks as signal moves');
  const setRange=async(id,value)=>{const input=page.locator('#'+id);await input.focus();if(id==='scale'&&value===155){await input.press('End');for(let i=0;i<3;i++)await input.press('PageDown');assert.equal(Number(await input.inputValue()),value);return;}await input.press('Home');for(let i=Number(await input.getAttribute('min'));i<value;i++)await input.press('ArrowRight');};
  await setRange('scale',155);await setRange('tracking',5);await page.locator('#connections').uncheck();
  await page.locator('#gradient').focus();await page.keyboard.press('ArrowLeft');await page.locator('#connectionBrightness').focus();await page.keyboard.press('ArrowRight');
  await page.locator('[data-stage-theme=light]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#f7f7f8');await page.screenshot({path:path.join(output,'desktop-light.png'),fullPage:true});
  await page.locator('[data-stage-theme=dark]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
  await root.hover();await page.waitForTimeout(350);await page.mouse.move(2,2);
  try{await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');}catch(error){console.log('resume diagnostic',await root.evaluate(n=>({data:{...n.dataset},config:n.libraryComponent.getConfig(),visible:!document.hidden,rect:n.getBoundingClientRect().toJSON(),hover:n.matches(':hover')})));await page.screenshot({path:path.join(output,'resume-failure.png'),fullPage:true});throw error;}
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(prompt,/"scale":155/);assert.match(prompt,/"flow":27/);assert.match(prompt,/"dither":39/);assert.match(prompt,/"tracking":5/);assert.match(prompt,/"gradient":89/);assert.match(prompt,/"connectionBrightness":131/);assert.match(prompt,/"connections":false/);assert.match(prompt,/"autoplay":true/);assert.match(prompt,/#000000/);
  const delivery=await readCodeDocument(page);assert.match(delivery.markdown,/"scale":155/);assert.match(delivery.code,/#000000/);
  assert.ok(!delivery.code.includes('settings-scroll')&&!delivery.code.includes('library-header'));
  await fs.writeFile(path.join(output,delivery.filename),delivery.markdown);
  await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('"scale":155'));
  await page.locator('#reset').click();assert.equal(await page.locator('#preview-panel').isVisible(),false);assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().scale),100);assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
  assert.equal(await root.getAttribute('data-motion'),'idle');await page.locator('#preview-tab').click();await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.running==='true');
  const layout=await page.evaluate(()=>{
    const settings=document.querySelector('.settings'),footer=document.querySelector('.settings-footer'),scroll=document.querySelector('.settings-scroll');
    const before=footer.getBoundingClientRect().y;scroll.scrollTop=scroll.scrollHeight;
    return {width:settings.getBoundingClientRect().width,before,after:footer.getBoundingClientRect().y,scroll:scroll.scrollTop,gap:document.querySelector('.settings-foot').getBoundingClientRect().top-document.querySelector('.settings-actions').getBoundingClientRect().bottom,title:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  assert.equal(layout.width,360);assert.equal(layout.before,layout.after);assert.ok(layout.scroll>0);assert.equal(layout.gap,10);assert.equal(layout.title,'28px');
  await page.screenshot({path:path.join(output,'desktop-controls.png'),fullPage:true});
  pass('real parameter edits, dark theme, prompt clipboard, current code document, code tab/reset preservation and fixed 360px footer');
  await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(2,2);
  await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&document.getElementById('data-mosaic').dataset.time==='0.0000');
  await root.hover();assert.equal(await root.getAttribute('data-motion'),'reduced');assert.equal(await root.getAttribute('data-time'),'0.0000');await still(root);
  await page.mouse.move(2,2);assert.equal(await root.getAttribute('data-motion'),'idle');await page.emulateMedia({reducedMotion:'no-preference'});
  pass('reduced motion freezes time and RAF while retaining direct feedback');
  await page.locator('#autoplay').uncheck();await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='idle');await still(root);
  await root.hover();await page.waitForTimeout(180);assert.equal(await root.getAttribute('data-motion'),'active');
  await page.mouse.move(2,2);await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='idle');await page.locator('#autoplay').check();
  await page.waitForFunction(()=>document.getElementById('data-mosaic').dataset.running==='true');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='offscreen-test-space';spacer.style.height='200vh';document.body.append(spacer);scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
  await page.waitForFunction(()=>document.getElementById('data-mosaic').getBoundingClientRect().bottom<0);
  await page.waitForTimeout(200);await still(root);
  await root.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const resumed=Number(await root.getAttribute('data-time'));await page.waitForTimeout(160);assert.ok(Number(await root.getAttribute('data-time'))>resumed);
  await page.evaluate(()=>document.getElementById('offscreen-test-space').remove());
  pass('continuous-motion switch, hover-only mode, offscreen suspension and visible resumption');
  const example=await context.newPage();observe(example);
  const html=delivery.code.replace('<!-- CSS','<div class="library-data-mosaic" role="group" aria-label="Second independent instance"></div>\n<!-- CSS');
  const file=path.join(output,'standalone-two-instances.html');
  await fs.writeFile(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#242424;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px}body>.library-data-mosaic{height:440px}</style>'+html);
  await example.goto(pathToFileURL(file).href);const instances=example.locator('.library-data-mosaic');assert.equal(await instances.count(),2);
  await example.waitForFunction(()=>[...document.querySelectorAll('.library-data-mosaic')].every(n=>n.dataset.renderer==='WebGL'));
  await instances.nth(0).hover();await example.waitForTimeout(220);assert.equal(await instances.nth(0).getAttribute('data-motion'),'active');assert.equal(await instances.nth(1).getAttribute('data-motion'),'running');
  assert.equal(await instances.nth(1).evaluate(n=>n.libraryComponent.getConfig().scale),155);
  await instances.nth(0).evaluate(n=>{window.destroyed=n.libraryComponent;n.libraryComponent.destroy();});assert.equal(await instances.nth(0).locator('canvas').count(),0);
  await instances.nth(1).hover();await example.waitForTimeout(150);assert.equal(await instances.nth(1).getAttribute('data-motion'),'active');
  const js=delivery.code.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];await example.addScriptTag({content:js});
  assert.equal(await instances.nth(0).locator('canvas').count(),2);assert.equal(await instances.nth(1).locator('canvas').count(),2);
  await example.mouse.move(1,1);await example.waitForTimeout(1000);
  await example.screenshot({path:path.join(output,'standalone-two-instances.png')});
  await instances.evaluateAll(nodes=>nodes.forEach(n=>n.libraryComponent.destroy()));
  assert.equal(await example.locator('canvas').count(),0);await example.close();
  pass('exact document code runs offline in an existing two-column page: independent input, disposal, remount without duplicate canvases');
  const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const mobile=await phone.newPage();observe(mobile);await mobile.goto(new URL('single-web/components/background/data-mosaic-studio/index.html',base).href);await mobile.locator('body[data-library-ready=true]').waitFor();
  const mobileRoot=mobile.locator('#data-mosaic');await mobileRoot.scrollIntoViewIfNeeded();
  const box=await mobileRoot.boundingBox(),cdp=await phone.newCDPSession(mobile);
  const touch={x:box.x+box.width*.5,y:box.y+box.height*.45};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(180);assert.equal(await mobileRoot.getAttribute('data-motion'),'active');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x+20,y:touch.y+3}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await mobile.waitForTimeout(120);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.waitForFunction(()=>document.getElementById('data-mosaic').dataset.motion==='running');
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.screenshot({path:path.join(output,'mobile.png'),fullPage:true});
  pass('390px phone: real touch start/move/release/cancel and no horizontal overflow');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console exceptions or failed resource requests');
})().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();});
