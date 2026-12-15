/* Exercise the rendered Furnace Glow workbench and the exact delivered standalone code. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const readCodeDocument=require('./read-code-document.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve('output/furnace-glow');
const report={checks:[],errors:[],badResponses:[]};
const pass=text=>{report.checks.push(text);console.log('PASS:',text);};
const id='furnace-glow-studio';
// The template's own preview, 953×814 at 180.5167 s. Mean colours on a 24×21 grid (rows 4–20 from the top, 0-based) and single pixels down x = 476 from y = 560, every 2px.
const referenceTime=5415.5/30,referenceGrid=[
  '000000000000000000000000020101040202030101040202060203040202030101030101040101040202050202060303060303050202040101020101000000000000000000000000',
  '000000000000010000010101040202050202050202080303080404080303060203040101040101040101060202080404090404080303060202030101010000000000000000000000',
  '0401000200000300000401010702020803030a04040c05050b05050803040703030602020502020502020703030a04040c05050b0505090303050101030000020000020000040100',
  '1d06020f04000702000803010b04020c05040f06061107070f06070b04040803030703030602020803030c05050d05050f06060f06060d05040903010602000602000d03001c0502',
  '430e082f0a021305011005021005021107051308061509081207071108080e06070a04040b05060e06061309091006061309081408061308050f04020c03010f0400290a02410e08',
  '6b180f5b11062c0c02190702150602150905110603180c0a160a09190e0d180e0e0f06062218181408092115151408061c0f0d1808061d0c091707031306011f09014b0f0567180f',
  '852316971e11571305280c031606011305011406021507041608061408061006060d0405120707190a0a1b0b0a1909071909061e0a061d09041b0803200a013f10037e1a0e7f2216',
  '852f1cd02d1f981e0c4411041e09021707011707021908041607051608061307061206061507071b0b0a210d0b230d0a260d09270c07230b05210a03320d02741809af2619802e1c',
  '7a2719eb4332af220f6717063a0f042b0c04240b04210a05200a071d0a071b0a081b0a091f0c0c230e0c270f0d2b0f0b300f0a2f0f082d0d05330e03501304901c0ccf3a2b77291b',
  '6c170ef55e49da2c1bad220e881d0a6418084613073b120936110c2f100e2b0f0e2a0f0f2a100f2c100f2e100e39120d47160c55180b67190a731a09871b0aba2516e655426a180e',
  '7b1d17e05d48fe4332f2331fdb2c17b1251284200f762012651e164e1a174518164318174117163d15134416135e1c147e23169f2816c02917bd2716c02819ee3829d658447b1d17',
  '78201ad74847f94d3cfe3e2df83824e73321da3724d53b2bcc3d31b037319d353191333191333196322fa8352ec43c32dd4537f04737fb4131e93727e13425ee4534cc454479211c',
  '581a16b15351f1706cff726dff7d78ff9590ffb0aaffc2beffc7c4ffc4c1ffc1bfffbdbbffbbb9ffbdb8ffc1bdffd3d1ffe1deffe0dcffc7c2ff9490fd6d69e46965ad5350591b17',
  '2e0f0c6a3532a14340cb4140dc4b47ea5d58f0706bf3817cf68d87f48e8aec8887e37e7edf7676e2726fe8716ce86e69ec6c67ef6661e75854d14643bb3c3b983f3c6934322e0f0d',
  '0b0302250d0b4716125c151065160f681811651a13641d1868201c66211f6021205b1f20571e1e541d1c531b19541a175c1b16691b156d19135e161053140f451511250d0b0b0302',
  '0000000502010d03031103021605031906051c0807220b0a270d0d290e0e2a0e0e290d0e270d0d250c0c220b0b200a0a1f0a091f09081d08061705041103020c0302050201000000',
  '0000000000000000000100000401010702020c04041005051407071507071607071507071507071306061205061105061005050d04040a0303050202010000000000000000000000',
];
// Rows 14–17 of two later moments of the same recording, so speed and direction are checked as well as the still.
const referenceMotion={
  5461:[
    '7e1e18d95844ed3a2bcf2c1bb626138c1f0e651a0b52190c4a170f4215133f15143a14133813123b1412451714561a115d1a0d651a0b8b1f0db62513d22b1af0392ad658457b1d17',
    '80221dd44746f54838fd3b2bf33723cb2d1cb02d1d9f2c1f992b23942c28902e2c892f2e832d2c932f2da9322cb63328b83122b02c1cb6291acd2e1def3727f24635cc454479211c',
    '782521c45a57f6716eff726eff7e79ff8f8aff9d98ffaba6ffb1aeffb5b1ffb7b4feb6b4feb5b3ffbab6ffbcb6ffb7b3ffafa9ff9c96fd847ffc706bfd6863e56965ad5350591b17',
    '7929289b4544b84a48cc4240d34542db4d48dd5450de5d59dd6662df6c68de706ed96f6fda6f6ee2716ee7706be76964e45f5add534ed24944c53f3cb93b3a983f3c6934322e0f0d',
  ],
  5506.5:[
    '7c1d17e35e49fa3f30d02a1abd2514bb25129823117620115b1b134a18154718174719194719194016153912104c160f621a0e751c0d99210fb12412cf2b1af2392ad659457b1d17',
    '78201ad84847f84b3af33728e83220ec3220e63824ce3727ba352aa9332c99312e90313091313197302e952d28992a23b02c20c32d1dc82b1bcf2e1dec3626f24735cc454479211c',
    '581a16b05350ed6e6afe6e6aff7a75ff908bffaaa4ffbab4ffbdb9ffbdb8ffbab6ffb7b5feb5b3ffb6b3ffb5b1ffafacffa9a4ff9b96fe847ffd706bfd6863e56965ad5350591b17',
    '2e0f0c6a34329a413ec03e3dd34541e04f49ec5b55ec645eea6d67e5716bdf716ed76e6ed36c6cd56c6ad86966dc6460dd5c58dc534ece4843c43f3bb83b39983f3c6934322e0f0d',
  ],
};
const referenceColumn='3d15154017174a19194e1c1b431918481918501d1b4e1d1c541e1d4d1b1a521e1c541e1d59201f5c21215f22216522226824236c27267128277b2a2a8e32308d302e8f3232963636a03735a53b3bbe4240cb4745d14947e1504ef45653ff5f5dff6362ff6c6cff7978ff9292ff8f91ffaaacffb5b5ffb6b6ffc3c2ffd4d2ffe1dffff0eefffaf6fffffcfffffefffbf9fff6f3ffeeeeffeeefffe1e3ffc8caffcccfffaeafff999aff8989ff7e7dff6f70ff6666ff6160e05556dc5251c24748b84344b04041a73b3e9a36379033348c3233832e2f7b2b2c7528287228286924256221216021225d2121581f20541e1e4f1c1c4e1b1b4919194518184116173e14153e15163a13133611123712133410113311123010112e0f102d0f102c0f102c0f102a0e0e260c0c250c0d';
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
  const time=async root=>Number(await root.getAttribute('data-time'));
  const still=async root=>{const frame=await root.getAttribute('data-frame');await page.waitForTimeout(300);assert.equal(await root.getAttribute('data-frame'),frame,'idle does not redraw');};
  const settled=async(root,where=page)=>{for(let i=0;i<30;i++){const a=await time(root);await where.waitForTimeout(150);if(await time(root)===a)return a;}throw new Error('did not settle');};
  // Redraw and copy in one task, so the drawing buffer is still valid.
  const pixels=(root,points)=>root.evaluate((n,list)=>{
    n.libraryComponent.update({});const c=n.querySelector('canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;
    const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);
    return list.map(([u,v])=>[...g.getImageData(Math.round(u*(k.width-1)),Math.round(v*(k.height-1)),1,1).data].slice(0,3));
  },points);
  const luma=([r,g,b])=>.299*r+.587*g+.114*b,difference=(a,b)=>a.reduce((sum,c,i)=>sum+Math.abs(luma(c)-luma(b[i])),0)/a.length;
  const grid=[...Array(300)].map((_,i)=>[.03+(i%20)*.0495,.2+Math.floor(i/20)*.045]);

  for(const entry of ['index.html','single-web/components/index.html']){
    await ready(new URL(entry,base).href);
    await page.locator('[data-category=background]').click();await page.locator('#search').fill('Furnace Glow');await page.locator('[data-filter=hover]').click();
    assert.equal(await page.locator('.card').count(),1);
    const frame=page.frameLocator(`[data-project=${id}] iframe`),root=frame.locator('#furnace-glow');
    await frame.locator('body[data-library-ready=true]').waitFor();assert.equal(await root.getAttribute('data-renderer'),'WebGL');
    await page.mouse.move(2,2);await page.waitForTimeout(700);await still(root);
    assert.equal(await root.getAttribute('data-motion'),'idle');assert.equal(await time(root),0,'cover waits on its first frame');
    const before=await pixels(root,grid);
    if(entry==='index.html')await page.locator(`[data-project=${id}]`).screenshot({path:path.join(output,'cover-rest.png')});
    const box=await root.boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5,{steps:6});await page.waitForTimeout(1800);
    assert.equal(await root.getAttribute('data-motion'),'active');const running=await time(root);assert.ok(running>.8,'cover runs under the real pointer');
    assert.ok(difference(before,await pixels(root,grid))>.8,'picture changes while hovered');
    // White card titles must not sit on the white-hot floor line, 80% down the picture.
    const card=await page.locator(`[data-project=${id}]`).boundingBox(),info=await page.locator(`[data-project=${id}] .card-info`).boundingBox(),picture=await root.locator('canvas').boundingBox();
    const floor=picture.y+picture.height*.86;assert.ok(floor<card.y+card.height*.75&&floor<info.y+info.height,'floor line clears the title '+[floor-card.y,info.y-card.y,card.height]);
    if(entry==='index.html')await page.locator(`[data-project=${id}]`).screenshot({path:path.join(output,'cover-hover.png')});
    await page.mouse.move(2,2);const stop=await settled(root);assert.ok(stop>running&&stop-running<2,'cover eases to a stop');assert.equal(await root.getAttribute('data-motion'),'idle');await still(root);
    await page.locator(`[data-project=${id}] .card-info`).click();await page.locator('body[data-library-ready=true]').waitFor();assert.match(page.url(),/background\/furnace-glow-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();await page.locator('body[data-library-ready=true]').waitFor();assert.equal(await page.locator('#search').inputValue(),'Furnace Glow');
    await page.frameLocator(`[data-project=${id}] iframe`).locator('body[data-library-ready=true]').waitFor();
    await page.frameLocator(`[data-project=${id}] iframe`).locator('#furnace-glow').click();await page.waitForURL(/furnace-glow-studio\/index.html/);
    await page.reload();await page.locator('body[data-library-ready=true]').waitFor();
    pass(entry+': category/search/filter, real hover runs and leaving eases to a stop, both click targets, return and refresh');
  }

  const root=page.locator('#furnace-glow');
  assert.equal(await root.locator('canvas').count(),1);await page.mouse.move(2,2);const from=await time(root);await page.waitForTimeout(600);
  assert.equal(await root.getAttribute('data-motion'),'running');assert.ok(await time(root)>from);
  await page.screenshot({path:path.join(output,'desktop.png'),fullPage:true});pass('detail page flows continuously without a pointer');
  // A frame's timestamp can precede the wake that asked for it; the loop must survive that and never jump.
  for(let i=0;i<12;i++){await root.evaluate((n,wait)=>new Promise(r=>setTimeout(()=>{n.libraryComponent.replay();r();},wait)),i*3);await page.waitForTimeout(260);const t=await time(root);assert.ok(t>.03&&t<.6,'restart '+i+' reached '+t);}
  pass('twelve restarts at different frame offsets all keep flowing');

  // Same size and clock as the template preview.
  await root.evaluate(n=>{n.style.cssText='position:fixed;z-index:9999;left:0;top:0;width:953px;height:814px;min-height:0;aspect-ratio:auto';});await page.waitForTimeout(300);
  const measured=await root.evaluate((n,at)=>{
    n.libraryComponent.seek(at);const c=n.querySelector('canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);
    const d=g.getImageData(0,0,k.width,k.height).data,W=24,H=21,sum=new Float64Array(W*H*3),count=new Float64Array(W*H),column={};
    for(let y=0;y<k.height;y++)for(let x=0;x<k.width;x++){const q=Math.floor(y*H/k.height)*W+Math.floor(x*W/k.width),i=(y*k.width+x)*4;count[q]++;for(let z=0;z<3;z++)sum[q*3+z]+=d[i+z];if(x===476)column[y]=[d[i],d[i+1],d[i+2]];}
    return {size:[k.width,k.height],cells:[...sum].map((v,i)=>v/count[Math.floor(i/3)]),column};
  },referenceTime);
  assert.deepEqual(measured.size,[953,814]);
  const hex=text=>text.match(/../g).map(v=>parseInt(v,16)),mean=list=>list.reduce((a,b)=>a+b,0)/list.length,round=v=>Math.round(v*100)/100;
  const rows=referenceGrid.map((text,r)=>mean(hex(text).map((v,i)=>Math.abs(v-measured.cells[(r+4)*24*3+i]))));
  const column=hex(referenceColumn).map((v,i)=>Math.abs(v-measured.column[560+Math.floor(i/3)*2][i%3]));
  report.reference={gridMean:round(mean(rows)),worstRow:round(Math.max(...rows)),columnMean:round(mean(column)),columnMax:Math.max(...column)};
  assert.ok(report.reference.gridMean<2&&report.reference.worstRow<6&&report.reference.columnMean<6,JSON.stringify(report.reference));
  const trough=at=>root.evaluate((n,s)=>{
    n.libraryComponent.seek(s);const k=document.createElement('canvas');k.width=953;k.height=814;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(n.querySelector('canvas'),0,0);
    const d=g.getImageData(0,0,953,814).data,sum=new Float64Array(24*21*3),count=new Float64Array(24*21);
    for(let y=0;y<814;y++)for(let x=0;x<953;x++){const q=Math.floor(y*21/814)*24+Math.floor(x*24/953),i=(y*953+x)*4;count[q]++;for(let z=0;z<3;z++)sum[q*3+z]+=d[i+z];}
    return [...sum].map((v,i)=>v/count[Math.floor(i/3)]).slice(14*72,18*72);
  },at);
  report.reference.motion={};
  for(const [frame,lines] of Object.entries(referenceMotion)){
    const wanted=hex(lines.join('')),error=async offset=>round(mean((await trough((Number(frame)+offset)/30)).map((v,i)=>Math.abs(v-wanted[i]))));
    const [early,exact,late]=[await error(-15),await error(0),await error(15)];report.reference.motion[frame]={early,exact,late};
    assert.ok(exact<2.5&&early>exact*1.5&&late>exact*1.5,'moment '+frame+' '+JSON.stringify(report.reference.motion[frame]));
  }
  await root.evaluate((n,s)=>n.libraryComponent.seek(s),referenceTime);
  await root.screenshot({path:path.join(output,'reference-size.png')});pass('953×814 frames match the template at three moments: '+JSON.stringify(report.reference));

  // Both pulses travel in their own direction and wrap once per cycle.
  const pulse=at=>root.evaluate((n,s)=>{n.libraryComponent.seek(s);return n.libraryComponent.getPulses();},at);
  const [a,b,c]=[await pulse(0),await pulse(1),await pulse(1/(.6*.21))];
  assert.ok(Math.abs(b.left-a.left-.378)<1e-6&&Math.abs(b.right-a.right-.27)<1e-6&&b.core===a.core);assert.ok(Math.abs(c.left-a.left)<1e-6||Math.abs(Math.abs(c.left-a.left)-3)<1e-6);
  const peakX=async(at,y,other)=>{await root.evaluate((n,o)=>n.libraryComponent.update({fogDensity:0,fogScatter:0,glow:0,dots:0,title:'',coreThickness:0,...o}),other);await pulse(at);const row=await pixels(root,[...Array(96)].map((_,i)=>[i/95,y]));const m=row.map(luma);return m.indexOf(Math.max(...m))/95;};
  const ltr=[await peakX(4.4,.7817,{rightThickness:0}),await peakX(5.4,.7817,{rightThickness:0})],rtl=[await peakX(1,.8176,{leftThickness:0,rightThickness:6}),await peakX(2,.8176,{leftThickness:0,rightThickness:6})];
  // Anchors −0.8% and 94.85%: 37.8% of the width per second rightwards, 27% leftwards.
  [[ltr,[.1552,.5332]],[rtl,[.8285,.5585]]].forEach(([seen,wanted])=>seen.forEach((x,i)=>assert.ok(Math.abs(x-wanted[i])<.04,'pulse positions '+seen+' / '+wanted)));
  await root.evaluate(n=>{n.style.cssText='';});await page.locator('#reset').click();assert.equal(await time(root),0);pass('pulses cross in opposite directions and repeat every 100/(0.6·speed) seconds');

  // Reduced motion holds the frame.
  await page.locator('#preview-tab').click();await page.waitForTimeout(300);
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);assert.equal(await root.getAttribute('data-motion'),'reduced');await root.hover();await page.waitForTimeout(100);await still(root);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.mouse.move(2,2);const resumedAt=await time(root);await page.waitForTimeout(500);assert.ok(await time(root)>resumedAt);pass('reduced motion holds the picture still and resumes afterwards');

  const step=async(control,key)=>{await page.locator('#'+control).focus();await page.keyboard.press(key);};
  await step('fogDensity','ArrowRight');await step('coreLength','ArrowLeft');await step('leftSpeed','ArrowRight');await step('dotPitch','ArrowRight');
  const word=page.locator('#title');await word.fill('');await page.keyboard.type('EMBER <1>');assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().title),'EMBER <1>');
  await page.locator('[data-stage-theme=light]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#ffffff');
  assert.ok(luma((await pixels(root,[[.5,.06]]))[0])>245,'light ground');await page.screenshot({path:path.join(output,'desktop-light.png'),fullPage:true});
  await page.locator('[data-stage-theme=dark]').click();assert.equal(await root.evaluate(n=>n.libraryComponent.getConfig().background),'#000000');
  await page.locator('#copy-prompt').click();const prompt=await page.evaluate(()=>navigator.clipboard.readText());
  for(const pattern of [/"fogDensity":50/,/"coreLength":41\.3/,/"leftSpeed":22/,/"dotPitch":9/,/EMBER <1>/,/Pin light/,/"autoplay":true/])assert.match(prompt,pattern);
  const delivery=await readCodeDocument(page);assert.match(delivery.code,/"fogDensity":50/);assert.match(delivery.code,/EMBER \\u003c1>/);assert.match(delivery.code,/font-family:LibraryFurnaceInter/);assert.match(delivery.code,/SIL OPEN FONT LICENSE/i);
  assert.ok(!delivery.code.includes('settings-scroll')&&!delivery.code.includes('library-header'));await fs.writeFile(path.join(output,delivery.filename),delivery.markdown);
  await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('"fogDensity":50'));
  await page.locator('#reset').click();const restored=await root.evaluate(n=>n.libraryComponent.getConfig());
  assert.deepEqual([restored.fogDensity,restored.coreLength,restored.leftSpeed,restored.dotPitch,restored.title],[49,41.4,21,8,'FURNACE']);assert.equal(await word.inputValue(),'FURNACE');
  await page.locator('#preview-tab').click();await page.waitForFunction(()=>document.getElementById('furnace-glow').dataset.running==='true');
  const layout=await page.evaluate(()=>{
    const settings=document.querySelector('.settings'),footer=document.querySelector('.settings-footer'),scroll=document.querySelector('.settings-scroll');
    const before=footer.getBoundingClientRect().y;scroll.scrollTop=scroll.scrollHeight;
    return {width:settings.getBoundingClientRect().width,before,after:footer.getBoundingClientRect().y,scroll:scroll.scrollTop,title:getComputedStyle(document.querySelector('h1')).fontSize};
  });
  assert.equal(layout.width,360);assert.equal(layout.before,layout.after);assert.ok(layout.scroll>0);assert.equal(layout.title,'28px');
  pass('real parameter and text edits, themes, prompt clipboard, current code document, reset and fixed 360px footer');

  await page.locator('#replay-animation').click();await page.waitForFunction(()=>Number(document.getElementById('furnace-glow').dataset.time)>.2);
  await page.locator('#autoplay').uncheck();await settled(root);await still(root);
  await root.hover();await page.waitForTimeout(300);assert.equal(await root.getAttribute('data-motion'),'active');const hovered=await time(root);await page.waitForTimeout(200);assert.ok(await time(root)>hovered);await page.mouse.move(2,2);await settled(root);await still(root);
  await page.locator('#autoplay').check();await page.waitForFunction(()=>document.getElementById('furnace-glow').dataset.running==='true');
  await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='offscreen-test-space';spacer.style.height='200vh';document.body.append(spacer);scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});});
  await page.waitForFunction(()=>document.getElementById('furnace-glow').getBoundingClientRect().bottom<0);await page.waitForTimeout(200);await still(root);
  await root.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const resumed=await time(root);await page.waitForTimeout(250);assert.ok(await time(root)>resumed);
  await page.evaluate(()=>document.getElementById('offscreen-test-space').remove());pass('replay, hover-only mode, offscreen suspension and resumption');

  const example=await context.newPage();observe(example);
  const html=delivery.code.replace('<!-- CSS','<div class="library-furnace-glow" role="img" aria-label="Second independent instance"></div>\n<!-- CSS');
  const file=path.join(output,'standalone-two-instances.html');
  await fs.writeFile(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#242424;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px}body>.library-furnace-glow{height:560px}</style>'+html);
  await example.goto(pathToFileURL(file).href);const instances=example.locator('.library-furnace-glow');assert.equal(await instances.count(),2);
  await example.waitForFunction(()=>[...document.querySelectorAll('.library-furnace-glow')].every(n=>n.dataset.renderer==='WebGL'&&Number(n.dataset.time)>.3));
  assert.ok(await example.evaluate(()=>document.fonts.check('400 20px LibraryFurnaceInter')),'embedded font is available offline');
  await instances.first().evaluate(n=>n.libraryComponent.update({autoplay:false}));await settled(instances.first(),example);
  const frozen=await time(instances.first()),moving=await time(instances.nth(1));await example.waitForTimeout(300);assert.equal(await time(instances.first()),frozen);assert.ok(await time(instances.nth(1))>moving,'instances are independent');
  await example.screenshot({path:path.join(output,'standalone.png')});
  const gone=await instances.first().evaluate(n=>{n.libraryComponent.destroy();return !n.querySelector('canvas')&&!n.libraryComponent&&n.dataset.motion==='destroyed'&&!n.hasAttribute('tabindex');});assert.ok(gone);assert.equal(await instances.nth(1).locator('canvas').count(),1);
  await example.close();pass('delivered code runs offline from file:// with two independent instances and clean destroy');

  const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const mobile=await phone.newPage();observe(mobile);await mobile.goto(new URL('single-web/components/background/furnace-glow-studio/index.html',base).href);await mobile.locator('body[data-library-ready=true]').waitFor();
  const touch=mobile.locator('#furnace-glow');await touch.scrollIntoViewIfNeeded();await touch.evaluate(n=>n.libraryComponent.update({autoplay:false}));await settled(touch,mobile);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
  const area=await touch.boundingBox(),client=await phone.newCDPSession(mobile),at={x:area.x+area.width*.5,y:area.y+area.height*.5},held=await time(touch);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});await mobile.waitForTimeout(900);assert.ok(await time(touch)>held+.3,'runs while held');await mobile.screenshot({path:path.join(output,'mobile.png')});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settled(touch,mobile);assert.equal(await touch.getAttribute('data-motion'),'idle');
  await phone.close();pass('phone layout and press-hold-release touch');

  assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no console errors or failed requests');
})().then(()=>{report.ok=true;}).catch(error=>{report.ok=false;report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{
  await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();
});
