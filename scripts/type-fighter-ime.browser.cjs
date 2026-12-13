/* Browser-native IME protocol regression; no synthetic composition DOM events. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const base=process.argv[2]||'http://127.0.0.1:8181/31Library/';
const output=path.resolve(__dirname,'../output/type-fighter'),report={checks:[],errors:[],modes:{}};
const pass=name=>{report.checks.push(name);console.log('PASS:',name);};
let browser;
const record=(page,ms=1100)=>page.evaluate(ms=>{
    const start=performance.now();window.imeFrames=[];
    window.imeRecording=new Promise(resolve=>{
        const tick=()=>{
            const root=document.getElementById('type-fighter');
            imeFrames.push({t:performance.now()-start,...root.libraryComponent.inspect(),
                flyers:[...root.querySelectorAll('.tf-flight')].map(n=>({text:n.textContent,transform:getComputedStyle(n).transform})),
                glyphs:[...root.querySelectorAll('.tf-glyph')].map(n=>({text:n.textContent,clip:getComputedStyle(n).clipPath}))});
            if(performance.now()-start<ms)requestAnimationFrame(tick);else resolve(imeFrames);
        };requestAnimationFrame(tick);
    });
},ms);
(async()=>{
    await fs.mkdir(output,{recursive:true});
    browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
    try{
        const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write']});
        page.on('pageerror',e=>report.errors.push(e.message));
        await page.goto(new URL('single-web/components/input/type-fighter-studio/index.html',base).href);
        await page.locator('body[data-library-ready=true]').waitFor();
        const cdp=await page.context().newCDPSession(page),input=page.locator('#type-fighter input');
        const state=()=>page.locator('#type-fighter').evaluate(n=>n.libraryComponent.inspect());
        const settled=()=>page.waitForFunction(()=>!document.getElementById('type-fighter').libraryComponent.inspect().moving);
        const begin=async(text='nihao')=>{
            await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});
        };
        const commit=async text=>{await begin(text);await cdp.send('Input.insertText',{text});};
        await page.evaluate(()=>{
            window.imeEvents=[];window.imeChanges=[];
            document.getElementById('type-fighter').addEventListener('type-fighter:change',e=>imeChanges.push(e.detail.value));
            for(const type of ['compositionstart','compositionupdate','compositionend','beforeinput','input'])document.querySelector('#type-fighter input').addEventListener(type,e=>imeEvents.push({type:e.type,data:e.data,trusted:e.isTrusted,isComposing:e.isComposing,inputType:e.inputType,value:e.target.value}));
        });
        for(const mode of ['comet','cursive']){
            await page.locator('#reset').click();await page.locator('#mode').selectOption(mode);await input.click();
            await page.evaluate(()=>{imeChanges.length=0;});
            await begin('ni');await begin('nihao');await begin('你好');
            assert.equal((await state()).composing,true);assert.equal((await state()).value,'');assert.equal((await state()).moving,false);
            assert.equal(await input.inputValue(),'你好');assert.deepEqual(await page.evaluate(()=>imeChanges),[]);
            await record(page);await cdp.send('Input.insertText',{text:'你好'});
            assert.equal((await state()).moving,true,mode+': committed Chinese must animate');
            assert.equal((await state()).value,'你好');assert.equal((await state()).composing,false);
            await page.locator('#preview-panel').screenshot({path:path.join(output,'chinese-'+mode+'-motion.png')});
            const sampled=await page.evaluate(()=>imeRecording);report.modes[mode]={frames:sampled};
            assert.ok(sampled.some(f=>f.moving));assert.equal(sampled.at(-1).moving,false);
            if(mode==='comet'){
                assert.ok(sampled.some(f=>f.flyers.some(g=>g.text==='你')),'Chinese glyph actually flies');
                assert.ok(sampled.some(f=>f.sparks>0),'Chinese impacts emit sparks');
            }else{
                const partial=sampled.filter(f=>f.glyphs.some(g=>g.text==='你'&&g.clip!=='none'&&!g.clip.includes('100%')));
                assert.ok(partial.length>=3,'Chinese reveal is visible across multiple frames');
                assert.ok(sampled.some(f=>f.glyphs.some(g=>g.text==='你'&&g.clip==='none')&&f.glyphs.some(g=>g.text==='好'&&g.clip!=='none')),'Chinese glyphs reveal in order');
            }
            assert.deepEqual(await page.evaluate(()=>imeChanges),['你好'],'one committed word produces one change');
            assert.equal(await page.locator('#type-fighter .tf-flight,#type-fighter .tf-spark').count(),0);
            await page.locator('#preview-panel').screenshot({path:path.join(output,'chinese-'+mode+'-complete.png')});
            await input.press('End');await begin('shijie');await commit('世界');await settled();
            assert.equal((await state()).value,'你好世界');assert.deepEqual(await page.evaluate(()=>imeChanges),['你好','你好世界']);
            await input.press('Home');await input.press('Shift+ArrowRight');await input.press('Shift+ArrowRight');
            await begin('zhongwen');await commit('中文');await settled();assert.equal((await state()).value,'中文世界');
            await input.press('End');await input.pressSequentially(' Vue');await begin('shuru');await commit('输入');await settled();
            assert.equal((await state()).value,'中文世界 Vue输入');
            const previous=(await state()).value,changes=await page.evaluate(()=>imeChanges.length);
            await begin('quxiao');await cdp.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});await settled();
            assert.equal((await state()).value,previous);assert.equal(await input.inputValue(),previous);assert.equal(await page.evaluate(()=>imeChanges.length),changes);
            await page.evaluate(()=>navigator.clipboard.writeText('粘贴中文'));
            await input.press('Control+A');await input.press('Control+V');assert.equal((await state()).moving,true);await settled();assert.equal((await state()).value,'粘贴中文');
            await input.press('End');await begin('huifu');await commit('恢复');await input.dispatchEvent('pointercancel');assert.equal((await state()).moving,false);
            await input.press('End');await begin('shijiao');await commit('失焦');await page.locator('#placeholder').focus();assert.equal((await state()).moving,false);
            await page.emulateMedia({reducedMotion:'reduce'});await input.click();await input.press('End');await begin('jianshao');await commit('减少');
            assert.equal((await state()).moving,false);assert.ok((await state()).value.endsWith('减少'));
            await page.emulateMedia({reducedMotion:'no-preference'});
            pass(mode+': native IME candidate/commit, visible Chinese motion and end, once per commit, consecutive words, replacement, mixed text, cancel, paste, pointercancel, blur and reduced motion');
        }
        // A synthetic transaction following native IME must not inherit prior user activation.
        await page.locator('#reset').click();await input.click();
        await input.evaluate(n=>{
            n.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));n.value='合成事件';
            n.dispatchEvent(new InputEvent('input',{data:'合成事件',isComposing:true,bubbles:true}));
            n.dispatchEvent(new CompositionEvent('compositionend',{data:'合成事件',bubbles:true}));
        });assert.equal((await state()).moving,false);
        assert.equal((await state()).value,'合成事件');
        report.events=await page.evaluate(()=>imeEvents);
        report.untrustedCommitEnds=report.events.filter(e=>e.type==='compositionend'&&!e.trusted).length;
        assert.ok(report.events.some(e=>e.type==='input'&&e.isComposing&&e.trusted));assert.deepEqual(report.errors,[]);
        pass('synthetic composition stays static after native IME; no browser errors');
    }finally{await browser.close();}
})().catch(e=>{report.failure=e.stack;console.error(e);process.exitCode=1;}).finally(async()=>{await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'ime-report.json'),JSON.stringify(report,null,2));});
