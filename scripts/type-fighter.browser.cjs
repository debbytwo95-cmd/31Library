/* Build and run npm run preview first. Exercise the real Vue workbench and delivered runtime. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const readDocument=require('./read-code-document.cjs');
const {writeExample}=require('./code-document-example.cjs');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const relative='single-web/components/input/type-fighter-studio/index.html',detail=new URL(relative,base).href;
const output=path.resolve(__dirname,'../output/type-fighter'),report={checks:[],errors:[],badResponses:[],motion:{}};
let browser;
const pass=name=>{report.checks.push(name);console.log('PASS:',name);};
const record=(page,ms)=>page.evaluate(ms=>{
    window.__fighterFrames=[];const start=performance.now();
    window.__fighterRecording=new Promise(resolve=>{
        function tick(){
            const root=document.getElementById('type-fighter'),state=root.libraryComponent.inspect();
            window.__fighterFrames.push({t:performance.now()-start,...state,
                flyers:[...root.querySelectorAll('.tf-flight')].map(n=>({text:n.textContent,transform:getComputedStyle(n).transform,filter:getComputedStyle(n).filter})),
                strokes:[...root.querySelectorAll('.tf-hand path')].map(n=>Number(getComputedStyle(n).strokeDashoffset.replace('px',''))),
                reveals:[...root.querySelectorAll('.tf-glyph')].map(n=>({text:n.textContent,clip:getComputedStyle(n).clipPath,transform:getComputedStyle(n).transform}))
            });
            if(performance.now()-start<ms)requestAnimationFrame(tick);else resolve(window.__fighterFrames);
        }requestAnimationFrame(tick);
    });
},ms);
const frames=page=>page.evaluate(()=>window.__fighterRecording);
async function main(){
    await fs.mkdir(output,{recursive:true});
    browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
    const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
    const page=await context.newPage();
    const observe=p=>{p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400)report.badResponses.push([r.status(),r.url()]);});};observe(page);
    const ready=()=>page.locator('body[data-library-ready=true]').waitFor();
    const root=page.locator('#type-fighter'),input=root.locator('input');
    const state=()=>root.evaluate(n=>n.libraryComponent.inspect());
    const settled=()=>page.waitForFunction(()=>document.getElementById('type-fighter').dataset.moving==='false');
    const range=async(id,value)=>{
        // Keyboard drives the real range and its input events.
        const field=page.locator('#'+id),bounds=await field.evaluate(n=>({min:Number(n.min),max:Number(n.max),step:Number(n.step)}));
        await field.focus();await field.press('Home');
        const steps=Math.round((value-bounds.min)/bounds.step);for(let i=0;i<steps;i++)await field.press('ArrowRight');
        assert.ok(Math.abs(Number(await field.inputValue())-value)<.001);
    };
    const reset=async()=>{await page.locator('#reset').click();await settled();};
    for(const entry of ['index.html','single-web/components/index.html']){
        await page.goto(new URL(entry,base).href);await ready();
        await page.locator('[data-category=input]').click();await page.locator('#search').fill('Type Fighter');await page.locator('[data-filter=input]').click();
        assert.equal(await page.locator('.card').count(),1);
        const card=page.locator('[data-project=type-fighter-studio]'),cover=page.frameLocator('[data-project=type-fighter-studio] iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        assert.equal(await cover.locator('#type-fighter').getAttribute('data-value'),'');
        assert.equal(await cover.locator('#type-fighter').getAttribute('data-moving'),'false');
        await cover.locator('#preview-panel').hover();
        assert.equal(await cover.locator('input.tf-input').evaluate(n=>n===document.activeElement),true);
        await cover.locator('input.tf-input').pressSequentially('Cover');await cover.locator('#type-fighter[data-moving=false]').waitFor();
        assert.equal(await cover.locator('#type-fighter').getAttribute('data-value'),'Cover');
        assert.equal(await cover.locator('.stage-themes').isVisible(),false);assert.equal(await card.evaluate(n=>getComputedStyle(n).boxShadow),'none');
        await page.locator('#search').hover();assert.equal(await cover.locator('#type-fighter').getAttribute('data-value'),'');
        await card.locator('.card-info').click();await page.waitForURL(detail);await ready();
        await page.locator('.breadcrumbs a').first().click();await ready();assert.equal(await page.locator('#search').inputValue(),'Type Fighter');
        await page.reload();await ready();assert.equal(await page.locator('.card').count(),1);
        pass(entry+': input category/filter, search, real cover focus/typing, leave reset, title entry, return and refresh');
    }
    await page.goto(detail);await ready();await page.evaluate(()=>document.fonts.ready);
    assert.equal((await state()).value,'');await page.waitForTimeout(400);assert.equal((await state()).moving,false);
    assert.equal(await input.evaluate(n=>getComputedStyle(n).fontSize),'16px');
    const box=await root.boundingBox();assert.equal(box.width,420);assert.equal(box.height,48);
    assert.equal(await page.locator('.settings').evaluate(n=>n.getBoundingClientRect().width),360);
    await page.screenshot({path:path.join(output,'desktop-light.png')});
    await input.click();await record(page,900);await input.pressSequentially('Fighter');report.motion.comet=await frames(page);
    assert.ok(report.motion.comet.some(f=>f.flights>1),'concurrent live input flights');
    assert.ok(report.motion.comet.some(f=>f.flyers.some(n=>n.filter!=='blur(0px)')),'visible blur during flight');
    assert.ok(report.motion.comet.some(f=>f.sparks>0),'impact sparks exist');
    assert.ok(report.motion.comet.some(f=>f.reveals.some(n=>/matrix/.test(n.transform)&&n.transform.split(',').at(-1)!==' 0)')),'impact passes through displacement');
    assert.equal(report.motion.comet.at(-1).moving,false);assert.equal((await state()).value,'Fighter');assert.equal(await root.locator('.tf-flight,.tf-spark').count(),0);
    await range('flyDuration',.8);await input.click();await input.press('End');await input.pressSequentially(' Fly');
    await page.locator('#preview-panel').screenshot({path:path.join(output,'comet-flight.png')});await settled();
    pass('normal motion: concurrent flying glyphs, changing transforms and blur, impact sparks, bump, settled text and no residue');
    await reset();await input.click();await input.pressSequentially('abcdef');await input.press('Home');await input.press('ArrowRight');await input.press('ArrowRight');
    await input.press('Shift+ArrowRight');await input.press('Shift+ArrowRight');await input.pressSequentially('XY');await settled();
    assert.equal((await state()).value,'abXYef');
    let undos=0;do{await input.press('Control+Z');undos++;}while((await state()).value!=='abcdef'&&undos<3);
    await settled();assert.equal((await state()).value,'abcdef');
    for(let i=0;i<undos;i++)await input.press('Control+Y');
    await settled();assert.equal((await state()).value,'abXYef');await input.press('Home');await input.press('Delete');assert.equal((await state()).value,'bXYef');
    await input.press('End');await input.press('Backspace');assert.equal((await state()).value,'bXYe');
    await page.evaluate(()=>navigator.clipboard.writeText('中文 👩🏽‍💻 input'));
    await input.press('Control+A');await input.press('Control+V');await settled();assert.equal((await state()).value,'中文 👩🏽‍💻 input');
    assert.ok((await root.locator('.tf-glyph').allTextContents()).includes('👩🏽‍💻'),'emoji grapheme is not split');
    // Composition event sequence is exercised separately from real clipboard/keyboard input.
    await input.dispatchEvent('compositionstart');await input.fill('合成中');assert.equal((await state()).composing,true);
    assert.notEqual((await state()).value,'合成中');assert.equal(await input.evaluate(n=>getComputedStyle(n).color),'rgb(23, 23, 23)');
    await input.dispatchEvent('compositionend',{data:'合成中'});assert.equal((await state()).value,'合成中');assert.equal((await state()).composing,false);
    await input.pressSequentially(' cancel');await input.dispatchEvent('pointercancel');assert.equal((await state()).moving,false);
    await input.pressSequentially(' blur');await page.locator('#placeholder').focus();assert.equal((await state()).moving,false);
    await page.locator('#disabled').check({force:true});assert.equal(await input.isDisabled(),true);await reset();
    pass('real mid-string selection, replace, undo/redo, Delete/Backspace, native Chinese/emoji paste, IME event sequence, cancel, blur and disabled');
    await page.locator('#mode').selectOption('cursive');await range('penSpeed',120);await input.click();await record(page,2400);await input.pressSequentially('Hello');
    await page.locator('#preview-panel').screenshot({path:path.join(output,'cursive-writing.png')});report.motion.cursive=await frames(page);
    assert.ok(report.motion.cursive.some(f=>f.strokes.some(n=>n>0&&n<1)),'partial actual stroke is present');
    assert.ok(report.motion.cursive.some(f=>f.strokes.includes(1)&&f.strokes.includes(0)),'pen draws queued strokes in order');
    await settled();assert.ok((await root.locator('.tf-hand path').count())>5);assert.equal((await state()).value,'Hello');
    await page.locator('#preview-panel').screenshot({path:path.join(output,'cursive-complete.png')});
    // Pointer positions are based on visible cursive advances, including reverse drag selection.
    const cursorX=await root.locator('.tf-glyph').nth(2).evaluate(n=>n.getBoundingClientRect().x);
    const ib=await input.boundingBox();await page.mouse.click(cursorX+.5,ib.y+24);assert.equal((await state()).selection[0],2);
    await page.mouse.move(cursorX+.5,ib.y+24);await page.mouse.down();await page.mouse.move(ib.x+16,ib.y+24);await page.mouse.up();
    assert.deepEqual((await state()).selection,[0,2]);assert.ok(await root.locator('.tf-selection').evaluate(n=>n.getBoundingClientRect().width>10));
    await input.pressSequentially('Y');assert.equal((await state()).value,'Yllo');await input.press('Control+A');await input.pressSequentially('中文');await settled();
    assert.equal(await root.locator('.tf-hand').count(),0);assert.equal(await root.locator('.tf-glyph').allTextContents().then(a=>a.join('')),'中文');
    await range('width',180);await input.press('Control+A');await input.pressSequentially('This is a longer handwritten sentence');await settled();assert.ok((await state()).scroll>0);
    await input.press('Home');assert.equal((await state()).scroll,0);await input.press('End');assert.ok((await state()).scroll>0);
    await page.locator('#mode').selectOption('comet');assert.equal((await state()).moving,false);assert.equal((await state()).value,'This is a longer handwritten sentence');
    pass('normal cursive stroke progress/order/completion, pointer and reverse selection aligned to handwriting, fallback characters, long text scroll and mode switch');
    await reset();await range('width',320);await range('flyDuration',.65);await range('sparkCount',25);await page.locator('#placeholder').fill('Write your story');
    await page.locator('#label').fill('Story');await page.locator('[data-stage-theme=dark]').click();await input.fill('Delivery sample');await settled();
    await page.locator('#copy-prompt').click();await page.locator('.delivery-status[data-state=success]').waitFor();
    const prompt=await page.evaluate(()=>navigator.clipboard.readText());assert.ok(prompt.includes('"flyDuration":0.65'));assert.ok(prompt.includes('"sparkCount":25'));assert.ok(prompt.includes('Delivery sample'));assert.ok(prompt.includes('dark'));
    const doc=await readDocument(page);assert.ok(doc.markdown.includes('"width":320'));assert.ok(doc.code.includes('data:font/ttf;base64'));assert.ok(doc.code.includes('Inter font license'));assert.ok(doc.code.includes('Write your story'));
    await fs.writeFile(path.join(output,doc.filename),doc.markdown);
    await page.locator('#code-tab').click();await page.waitForFunction(()=>document.getElementById('source-code').textContent.includes('LibraryTypeFighter.mount'));
    await page.locator('#reset').click();assert.equal(await page.locator('#code-panel').isVisible(),true);assert.equal(await root.getAttribute('data-appearance'),'dark');assert.equal((await state()).value,'');
    await page.locator('#preview-tab').click();await page.screenshot({path:path.join(output,'desktop-dark.png')});
    const footer=await page.locator('.settings-footer').boundingBox();await page.locator('.settings-scroll').evaluate(n=>n.scrollTop=n.scrollHeight);
    assert.deepEqual(await page.locator('.settings-footer').boundingBox(),footer);
    assert.equal(await page.locator('.settings-foot').evaluate(n=>n.getBoundingClientRect().top-document.getElementById('copy-prompt').getBoundingClientRect().bottom),10);
    pass('edited parameters/content/theme in actual prompt and document, embedded fonts/license, reset preserves theme/tab, 360px panel and fixed footer with 10px gap');
    const staticPage=await context.newPage();observe(staticPage);
    await staticPage.addInitScript(()=>new MutationObserver(()=>document.querySelector('meta[name=library-file-clipboard]')?.remove()).observe(document,{childList:true,subtree:true}));
    await staticPage.goto(detail);await staticPage.locator('body[data-library-ready=true]').waitFor();const downloaded=await readDocument(staticPage);assert.equal(downloaded.filename,'type-fighter-component.md');await staticPage.close();
    pass('static-host Markdown download');
    const file=path.join(output,'standalone-two-instances.html');
    await writeExample(file,'<h1 id="existing">Existing page</h1><button id="existing-button">Existing button</button>'+doc.code.replace('<div class="library-type-fighter"','<div id="first" class="library-type-fighter"')+'<div id="second" class="library-type-fighter" data-appearance="light"></div>');
    const offline=await context.newPage();observe(offline);const external=[];offline.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    await offline.goto(pathToFileURL(file).href);await offline.evaluate(()=>{
        window.first=document.getElementById('first').libraryComponent;
        window.second=LibraryTypeFighter.mount(document.getElementById('second'),{mode:'cursive',defaultValue:'Independent',width:240});
    });await offline.evaluate(()=>document.fonts.ready);
    assert.equal(await offline.locator('#first').evaluate(n=>n.libraryComponent.getValue()),'Delivery sample');
    assert.equal(await offline.locator('#first').evaluate(n=>n.libraryComponent.inspect().moving),false);
    await offline.locator('#first input').click();await offline.locator('#first input').press('End');await offline.locator('#first input').pressSequentially(' First');
    assert.equal(await offline.locator('#second').evaluate(n=>n.libraryComponent.getValue()),'Independent');
    await offline.locator('#second input').click();await offline.locator('#second input').press('End');await offline.locator('#second input').pressSequentially(' Second');
    assert.equal(await offline.locator('#first').evaluate(n=>n.libraryComponent.getValue()),'Delivery sample First');
    await offline.waitForFunction(()=>!second.inspect().moving);assert.equal(await offline.locator('#existing-button').evaluate(n=>getComputedStyle(n).fontSize),'13.3333px');
    const offlineIME=await offline.context().newCDPSession(offline);
    for(const id of ['first','second']){
        await offline.locator('#'+id+' input').click();await offline.locator('#'+id+' input').press('End');
        await offlineIME.send('Input.imeSetComposition',{text:'zhongwen',selectionStart:8,selectionEnd:8});
        await offlineIME.send('Input.insertText',{text:'中文'});
        assert.equal(await offline.locator('#'+id).evaluate(n=>n.libraryComponent.inspect().moving),true,'delivered runtime animates native Chinese IME in both modes');
        await offline.waitForFunction(id=>!document.getElementById(id).libraryComponent.inspect().moving,id);
        assert.ok((await offline.locator('#'+id).evaluate(n=>n.libraryComponent.getValue())).endsWith('中文'));
    }
    await offline.locator('#first input').click();await offline.locator('#first input').pressSequentially('Destroy');
    await offline.evaluate(()=>{window.oldInput=document.querySelector('#first input');first.destroy();oldInput.value='Dead';oldInput.dispatchEvent(new Event('input',{bubbles:true}));});
    assert.equal(await offline.locator('#first').evaluate(n=>n.children.length),0);assert.equal(await offline.evaluate(()=>first.inspect().moving),false);
    await offline.evaluate(()=>LibraryTypeFighter.mount(document.getElementById('first'),{defaultValue:'Remounted'}));
    assert.equal(await offline.locator('#first').evaluate(n=>n.libraryComponent.getValue()),'Remounted');assert.deepEqual(external,[]);
    await offline.screenshot({path:path.join(output,'standalone-two-instances.png')});await offline.close();
    pass('exact document code offline, two independent instances on existing page, scoped CSS, no network resources, destroy mid-motion/stale events and remount');
    await page.emulateMedia({reducedMotion:'reduce'});await reset();await input.click();await input.pressSequentially('Reduced');assert.equal((await state()).moving,false);assert.equal(await root.locator('.tf-flight,.tf-spark').count(),0);
    await page.locator('#mode').selectOption('cursive');await input.click();await input.press('End');await input.pressSequentially(' pen');assert.equal((await state()).moving,false);
    await page.emulateMedia({reducedMotion:'no-preference'});await input.pressSequentially('switch');await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>{const s=document.getElementById('type-fighter').libraryComponent.inspect();return s.reducedMotion&&!s.moving;});
    const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'}),phone=await mobile.newPage();observe(phone);
    await phone.goto(detail);await phone.locator('body[data-library-ready=true]').waitFor();await phone.locator('#type-fighter input').tap();await phone.locator('#type-fighter input').pressSequentially('Touch');
    await phone.waitForFunction(()=>!document.getElementById('type-fighter').libraryComponent.inspect().moving);
    await phone.locator('#mode').selectOption('cursive');await phone.locator('#type-fighter input').tap();await phone.locator('#type-fighter input').press('End');await phone.locator('#type-fighter input').pressSequentially(' Write');
    await phone.locator('#type-fighter input').dispatchEvent('pointercancel',{pointerType:'touch'});assert.equal(await phone.locator('#type-fighter').evaluate(n=>n.libraryComponent.inspect().moving),false);
    const phoneIME=await mobile.newCDPSession(phone);
    await phoneIME.send('Input.imeSetComposition',{text:'zhongwen',selectionStart:8,selectionEnd:8});await phoneIME.send('Input.insertText',{text:'中文'});
    assert.equal(await phone.locator('#type-fighter').evaluate(n=>n.libraryComponent.inspect().moving),true);
    await phone.waitForFunction(()=>!document.getElementById('type-fighter').libraryComponent.inspect().moving);
    assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await phone.locator('.settings-scroll').evaluate(n=>n.clientHeight<=innerHeight*.6+1));
    await phone.screenshot({path:path.join(output,'mobile.png'),fullPage:true});await mobile.close();
    pass('both reduced-motion modes and preference change, 390px touch focus/typing/cancel, stacked layout and no horizontal overflow');
    await page.reload();await ready();assert.equal((await state()).value,'');
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('refresh resets safely; no console errors or failed resources');
}
main().catch(e=>{report.failure=e.stack;console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));});
