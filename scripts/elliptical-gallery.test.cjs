const readTestPage = require('./read-test-page.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const directory='single-web/components/gallery/elliptical-gallery-studio/';
class Node{
    constructor(tag=''){this.tagName=tag;this.handlers=new Map();this.dataset={};this.attributes={};this.children=[];this.capture=new Set();this.style={setProperty(){}};this.classList={toggle(){}};this.rect={width:1100,height:520};}
    addEventListener(type,fn,options={}){const handlers=this.handlers.get(type)||[];handlers.push(fn);this.handlers.set(type,handlers);options.signal?.addEventListener('abort',()=>this.removeEventListener(type,fn),{once:true});}
    removeEventListener(type,fn){this.handlers.set(type,(this.handlers.get(type)||[]).filter(handler=>handler!==fn));}
    emit(type,data={}){const event={type,target:this,preventDefault(){this.prevented=true;},...data};for(const fn of [...this.handlers.get(type)||[]])fn(event);return event;}
    setAttribute(key,value){this.attributes[key]=String(value);}
    getAttribute(key){return this.attributes[key]??null;}
    removeAttribute(key){delete this.attributes[key];if(key.startsWith('data-'))delete this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())];}
    replaceChildren(...nodes){this.children=nodes;nodes.forEach(node=>{if(node&&typeof node==='object')node.parent=this;});}
    append(...nodes){nodes.forEach(node=>{node.parent=this;this.children.push(node);});}
    contains(node){return node===this||this.children.some(child=>child.contains?.(node));}
    closest(selector){return selector==='.'+this.className?this:this.parent?.closest(selector)||null;}
    getBoundingClientRect(){return this.rect;}
    setPointerCapture(id){this.capture.add(id);}
    hasPointerCapture(id){return this.capture.has(id);}
    releasePointerCapture(id){this.capture.delete(id);}
}
const images=['apple-gradient-blur.jpg','orange-petals-macro.jpg','red-flower-motion-blur.jpg','yellow-lily-sky.jpg','face-orange-petals-blur.jpg','peach-gradient-blur.jpg','orange-lily-blur.jpg','white-flower-motion-blur.jpg','coral-bloom-grain.jpg','peach-flower-blur.jpg','pink-petals-motion-blur.jpg','doves-orange-silhouette.jpg'];
const items=[{src:'a.jpg',alt:'甲',ratio:.75},{src:'b.jpg',alt:'乙',ratio:16/9},{src:'c.jpg',alt:'丙'}];
function environment(reduced=false){
    let now=1,id=0;const frames=new Map(),resizes=[],intersections=[],timers=[];
    const window=new Node(),document=new Node(),media=new Node();media.matches=reduced;
    document.createElement=tag=>new Node(tag);
    const context=vm.createContext({window,document,AbortController,Promise,matchMedia:()=>media,performance:{now:()=>now},setTimeout:fn=>timers.push(fn),
        requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),
        ResizeObserver:class{constructor(fn){this.fn=fn;resizes.push(this);}observe(){}disconnect(){this.disconnected=true;}},
        IntersectionObserver:class{constructor(fn){this.fn=fn;intersections.push(this);}observe(){}disconnect(){this.disconnected=true;}}});
    vm.runInContext(fs.readFileSync(directory+'effect.js','utf8'),context);
    const api=window.LibraryEllipticalGallery;
    return {api,context,window,document,media,frames,resizes,intersections,timers,
        create(config={},list=items){const root=new Node();return{root,runtime:api.mount(root,config,list)};},
        wait(ms){now+=ms;},
        tick(count=1){for(let i=0;i<count;i++){now+=16;const jobs=[...frames.values()];frames.clear();jobs.forEach(fn=>fn(now));}}};
}
const phase=root=>Number(root.dataset.phase);
const scaleOf=node=>Number(node.style.transform.match(/scale\(([\d.]+)\)/)[1]);
const xOf=node=>Number(node.style.transform.match(/translate\(([-\d.]+)px/g)[0].match(/[-\d.]+/)[0]);
test('projection keeps reference depth, image ratios, counter-clockwise travel, entrance and bounds',()=>{
    const {api}=environment(),config=api.normalize(),front=api.project(0,0,config,1100,520),back=api.project(0,Math.PI,config,1100,520),g=api.geometry(1100,520,config);
    assert.deepEqual([config.ellipse,config.size,config.depth,config.direction,config.intro],[31.3,20,40.7,-1,true]);
    assert.ok(front.scale>back.scale);assert.ok(front.layer>back.layer);assert.equal(front.blur,0);assert.ok(back.blur>0);assert.ok(front.opacity>back.opacity);
    assert.ok(Math.abs(g.back/g.front-.84)<1e-9);
    assert.ok(api.project(0,.1,config,1100,520).x>front.x,'increasing phase moves the front of the orbit to the right');
    const portrait=api.project(0,0,config,1100,520,{ratio:.75}),landscape=api.project(0,0,config,1100,520,{ratio:16/9});
    assert.ok(Math.abs(portrait.height/portrait.width-4/3)<1e-9);assert.ok(Math.abs(landscape.width/portrait.width-1.5)<1e-9);
    const start=api.project(3,0,config,1100,520,{reveal:0}),hovered=api.project(0,Math.PI,config,1100,520,{hover:1,lift:1.7});
    assert.equal(start.opacity,0);assert.equal(start.y,g.center);assert.ok(Math.abs(start.x)<=g.rx*.35+1e-9);
    assert.equal(hovered.blur,0);assert.equal(hovered.opacity,1);assert.ok(Math.abs(hovered.scale/back.scale-1.7)<1e-9);
    for(const sample of [config,api.normalize({size:20,depth:50,spread:94,ellipse:40,count:24}),api.normalize({size:8,depth:0,spread:50,ellipse:15,count:6})])for(const [width,height] of [[1440,900],[1100,520],[348,320],[295,320],[255,325],[270,840],[640,840],[390,844]]){
        const g=api.geometry(width,height,sample);
        for(let step=0;step<100;step++)for(let i=0;i<g.count;i++)for(const ratio of [.5,.75,1,16/9,3]){
            const base=api.project(i,step/100*Math.PI*2,sample,width,height,{ratio}),lift=api.liftLimit(base,width,height,sample),p=api.project(i,step/100*Math.PI*2,sample,width,height,{ratio,hover:1,lift});
            assert.ok(lift>=1&&lift<=(base.z>0?1.3:1.7)+1e-9);
            // The phone layout runs past the side edges, as in the reference.
            for(const q of [base,p]){if(!g.compact)assert.ok(Math.abs(q.x)+q.width*q.scale/2<width/2);assert.ok(Math.abs(q.y)+q.height*q.scale/2<height/2);}
        }
    }
});
test('canvas geometry follows the reference viewport: 1440x900 desktop, scaled frames and the phone layout',()=>{
    const {api}=environment(),config=api.normalize(),near=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<=tolerance,a+' vs '+b);
    // Measured on melius.com at 1440x900: radii 633.6 / 282 / 237, card width 124.8, orbit centre 486px, perspective 0.9 x 633.6 / 1400.
    // The reference card width is 13.9%; the default is widened to 20%.
    const reference=api.normalize({size:13.9}),g=api.geometry(1440,900,reference);
    near(g.rx,633.6,1e-9);near(g.front,282,.5);near(g.back,237,.5);near(g.base,124.8,.5);near(g.center+450,486,1e-9);near(g.perspective,.9*633.6/1400,.001);
    assert.equal(g.compact,false);assert.equal(g.count,17);
    const scaled=api.geometry(1160,725,reference),k=725/900;
    for(const key of ['rx','front','back','base','center'])near(scaled[key],g[key]*k,.6);near(scaled.perspective,g.perspective,.001);
    near(api.geometry(1920,1080,config).rx,700,1e-9);
    // At 20% the cards are 180px on a 900px canvas; the front radius narrows so front cards keep above the bottom band.
    const wide=api.geometry(1440,900,config),near20=.72/(1-wide.perspective);near(wide.base,180,1e-9);near(wide.front,876-486-180*1.4*near20/2,1e-6);near(wide.back,wide.front*.84,1e-9);
    const portrait=api.project(0,0,config,1440,900,{ratio:.5,geometry:{...wide,base:200,center:0,front:0}});
    const lift=api.liftLimit(portrait,1440,900,config);near(lift,.3*20/13.9*900/(portrait.height*portrait.scale),1e-9);assert.ok(lift>1.1&&lift<1.3,'a tall front card still lifts when cards are wider than the reference');
    // Phones (390x844): 10 cards, radius 105% of the width, 164px cards, centre at 104 + 47% of the band, perspective 0.9 x rx / 1400 scaled by height.
    const phone=api.geometry(390,844,config);
    assert.equal(phone.compact,true);assert.equal(phone.count,10);near(phone.rx,409.5,1e-9);near(phone.base,164,1e-9);near(phone.center+422,104+724*.47,1e-9);near(phone.front,268,5);
    assert.equal(api.geometry(348,320,config).compact,false,'a near-square cover keeps the desktop orbit');
    assert.equal(api.geometry(640,700,config).compact,false);assert.equal(api.geometry(699,840,config).compact,true);assert.equal(api.geometry(700,1200,config).compact,false);
});
test('images cycle through cards, labels come from alt text and missing ratios use the loaded size',()=>{
    const env=environment(),a=env.create({intro:false});
    assert.equal(a.root.children.length,17);assert.equal(a.root.children[3].children[0].src,'a.jpg');assert.equal(a.root.children[4].children[0].src,'b.jpg');
    assert.equal(a.root.children[0].children[0].alt,'');assert.equal(a.root.children[1].attributes['aria-label'],'乙，暂停或继续旋转');
    const image=a.root.children[2].children[0],before=a.root.children[2].style.height;image.naturalWidth=900;image.naturalHeight=1600;image.emit('load');
    assert.notEqual(a.root.children[2].style.height,before);assert.ok(Math.abs(parseFloat(a.root.children[2].style.width)/parseFloat(a.root.children[2].style.height)-1/1.4)<.01,"tall images use the 1.4 height cap");
    a.runtime.update({},[{src:'d.jpg',alt:'丁',ratio:1},{src:''}]);assert.equal(a.root.children.length,17);assert.ok(a.root.children.every(card=>card.children[0].src==='d.jpg'));
    const empty=env.create({intro:false},[]);assert.equal(empty.root.children[0].children.length,0);assert.equal(empty.root.children[0].attributes['aria-label'],'图片 1，暂停或继续旋转');
    a.runtime.destroy();empty.runtime.destroy();
    const eight=env.create({intro:false},Array.from({length:8},(_,i)=>({src:i+'.jpg',ratio:.75}))),src=i=>eight.root.children[i].children[0].src;
    assert.equal(src(8),'0.jpg');assert.equal(src(16),'4.jpg','the last card does not repeat the first card beside it');eight.runtime.destroy();
    const phone=new Node();phone.rect={width:270,height:840};const runtime=env.api.mount(phone,{intro:false},items);assert.equal(phone.children.length,10,'the phone layout shows 10 of 17 cards');
    phone.rect={width:1100,height:520};env.resizes.at(-1).fn();assert.equal(phone.children.length,17);runtime.update({count:24});assert.equal(phone.children.length,24);
    phone.rect={width:270,height:840};env.resizes.at(-1).fn();assert.equal(phone.children.length,14);runtime.destroy();
});
test('entrance spirals in once, waits for the host page to settle and is skipped for reduced motion',async()=>{
    const env=environment(),a=env.create({autoplay:false});
    assert.equal(a.root.children[0].style.opacity,'0.000');env.tick(30);
    assert.ok(Number(a.root.children[0].style.opacity)>0);env.tick(50);assert.equal(env.frames.size,0,'entrance ends without autoplay');
    const settled=a.root.children[0].style.transform;env.tick(10);assert.equal(a.root.children[0].style.transform,settled);a.runtime.destroy();
    let finish;const arriving={playState:'running',effect:{target:{contains:()=>true},getComputedTiming:()=>({endTime:600})},finished:new Promise(done=>{finish=done;})};
    env.document.getAnimations=()=>[arriving];const b=env.create({autoplay:false});env.tick(40);assert.equal(b.root.children[0].style.opacity,'0.000','held while the page fades in');
    finish();await new Promise(done=>setImmediate(done));env.tick(80);assert.ok(Number(b.root.children[0].style.opacity)>.3);b.runtime.destroy();
    env.document.getAnimations=()=>[{...arriving,finished:new Promise(()=>{})}];const c=env.create({autoplay:false});env.tick(2);env.timers.forEach(fn=>fn());await new Promise(done=>setImmediate(done));
    env.tick(80);assert.ok(Number(c.root.children[0].style.opacity)>.3,'a long host animation stops holding after the timeout');c.runtime.destroy();
    const reduced=environment(true),d=reduced.create();assert.ok(Number(d.root.children[0].style.opacity)>0);assert.equal(reduced.frames.size,0);d.runtime.destroy();
});
test('autoplay cruises counter-clockwise, hover eases to a stop and lifts, leave resumes, reset stays paused',()=>{
    const env=environment(),a=env.create({intro:false});env.tick(240);const before=phase(a.root);
    env.tick(62);const travel=phase(a.root)-before;assert.ok(Math.abs(travel-8*Math.PI/180*62*16/1000)<.002,'cruise is 8 degrees per second');
    const card=a.root.children[0],rest=scaleOf(card);
    a.root.emit('pointerover',{pointerType:'mouse',target:card});env.tick(10);
    assert.equal(card.dataset.active,'true');assert.equal(card.style.zIndex,'300');assert.ok(scaleOf(card)>rest&&scaleOf(card)<rest*1.3,'lift eases in over 340ms');
    env.tick(110);assert.equal(env.frames.size,0);const still=phase(a.root);assert.ok(still-before-travel<.04,'the orbit glides briefly before stopping');
    assert.ok(scaleOf(card)>rest*1.05);env.tick(30);assert.equal(phase(a.root),still);
    a.root.emit('pointerleave',{pointerType:'mouse'});env.tick(90);assert.ok(phase(a.root)>still);assert.equal(card.dataset.active,'false');
    a.runtime.update({direction:1});env.tick(240);const reverse=phase(a.root);env.tick(20);assert.ok(phase(a.root)<reverse,'clockwise reverses the travel');
    a.runtime.reset();assert.equal(env.frames.size,0);assert.equal(a.root.dataset.phase,'0.2200');env.tick(90);assert.equal(a.root.dataset.phase,'0.2200');
    a.runtime.update({speed:12});assert.equal(env.frames.size,0);a.runtime.resume();env.tick(30);assert.notEqual(a.root.dataset.phase,'0.2200');a.runtime.destroy();
});
test('drag flings with momentum, held release does not, and touch keeps vertical scroll and tap selection',()=>{
    const env=environment(),a=env.create({autoplay:false,intro:false});
    a.root.emit('pointerdown',{pointerId:1,pointerType:'mouse',button:0,clientX:100,clientY:100});
    for(let k=1;k<=6;k++){env.wait(16);a.root.emit('pointermove',{pointerId:1,pointerType:'mouse',buttons:1,clientX:100+k*20,clientY:100});}
    assert.equal(a.root.dataset.dragging,'true');const dragged=phase(a.root);assert.ok(dragged>.22);
    env.window.emit('pointerup',{pointerId:1});assert.equal(a.root.capture.size,0);assert.equal(a.root.dataset.dragging,undefined);
    env.tick(20);const glide=phase(a.root);assert.ok(glide>dragged+.05,'release keeps the drag speed');env.tick(600);assert.equal(env.frames.size,0,'paused orbit glides to rest');
    const rest=a.root.dataset.phase;a.root.emit('click',{target:a.root.children[0],detail:1});assert.equal(a.root.dataset.phase,rest);assert.equal(env.frames.size,0,'drag release suppresses accidental click');
    a.root.emit('pointerdown',{pointerId:2,pointerType:'mouse',button:0,clientX:100,clientY:100});env.wait(16);a.root.emit('pointermove',{pointerId:2,pointerType:'mouse',buttons:1,clientX:160,clientY:100});
    env.wait(200);a.root.emit('pointerup',{pointerId:2});assert.equal(env.frames.size,0,'a pointer held still releases without a fling');
    a.root.emit('click',{target:a.root,detail:1});
    a.root.emit('pointerdown',{pointerId:3,pointerType:'touch',button:0,clientX:100,clientY:100,target:a.root.children[1]});a.root.emit('pointermove',{pointerId:3,pointerType:'touch',clientX:102,clientY:130});
    assert.equal(a.root.dataset.dragging,undefined);a.root.emit('pointerup',{pointerId:3});
    a.root.emit('pointerleave',{pointerType:'touch'});a.root.emit('click',{target:a.root.children[1],detail:1});env.tick(30);assert.equal(a.root.children[1].dataset.active,'true','first tap lifts');
    a.root.emit('focusin',{target:{...a.root.children[1],matches:()=>false}});a.root.emit('pointerleave',{pointerType:'touch'});env.tick(30);assert.equal(a.root.children[1].dataset.active,'true');
    a.root.emit('pointerdown',{pointerId:4,pointerType:'touch',button:0,clientX:100,clientY:100,target:a.root.children[1]});a.root.emit('pointerup',{pointerId:4});
    a.root.emit('click',{target:a.root.children[1],detail:1});env.tick(30);assert.equal(a.root.children[1].dataset.active,'false','second tap releases');
    a.root.emit('click',{target:a.root.children[2],detail:1});a.root.emit('pointerdown',{pointerId:5,pointerType:'touch',button:0,clientX:5,clientY:5,target:a.root});env.tick(30);assert.equal(a.root.children[2].dataset.active,'false','tapping empty space releases');
    a.root.emit('pointerup',{pointerId:5});a.runtime.destroy();
});
test('keyboard, focus, offscreen, blur and reduced motion retain correct state',()=>{
    const env=environment(),a=env.create({autoplay:false,intro:false});
    a.root.emit('keydown',{key:'Home'});assert.equal(a.root.dataset.phase,'0.2200');a.root.emit('keydown',{key:'ArrowRight'});assert.equal(a.root.dataset.phase,'0.4200');
    a.root.emit('focusin',{target:a.root.children[4]});env.tick(30);assert.equal(a.root.children[4].dataset.active,'true');a.root.emit('focusout',{relatedTarget:null});env.tick(30);assert.equal(a.root.children[4].dataset.active,'false');
    a.root.emit('keydown',{key:' ',target:a.root});assert.equal(a.root.dataset.playing,'true');a.root.emit('click',{target:a.root.children[0],detail:0});assert.equal(a.root.dataset.playing,'false','Enter on a card toggles the orbit');
    a.runtime.resume();env.tick(10);env.window.emit('blur');assert.equal(env.frames.size,0);env.window.emit('focus');assert.equal(env.frames.size,1);
    env.intersections[0].fn([{isIntersecting:false}]);assert.equal(env.frames.size,0);env.intersections[0].fn([{isIntersecting:true}]);assert.equal(env.frames.size,1);
    env.media.matches=true;env.media.emit('change');assert.equal(env.frames.size,0);a.root.emit('keydown',{key:'ArrowRight'});assert.equal(env.frames.size,0);
    a.root.emit('pointerover',{pointerType:'mouse',target:a.root.children[0]});assert.equal(env.frames.size,0);assert.ok(scaleOf(a.root.children[0])>0);
    a.root.emit('pointerdown',{pointerId:1,pointerType:'mouse',button:0,clientX:100,clientY:100});env.wait(16);a.root.emit('pointermove',{pointerId:1,pointerType:'mouse',buttons:1,clientX:180,clientY:100});
    a.root.emit('pointerup',{pointerId:1});assert.equal(env.frames.size,0,'reduced motion drops the fling');a.runtime.destroy();
});
test('instances, parameter changes, remount and destroy clean up independent resources',()=>{
    const env=environment(),a=env.create({intro:false}),b=env.create({intro:false});a.runtime.pause();const still=a.root.dataset.phase;env.tick(30);assert.equal(a.root.dataset.phase,still);assert.notEqual(b.root.dataset.phase,still);
    a.runtime.update({count:24,speed:999,depth:NaN,palette:'vivid'});assert.equal(a.root.children.length,24);assert.equal(a.runtime.getConfig().speed,24);assert.equal(a.runtime.getConfig().depth,40.7);
    const old=a.runtime,replacement=env.api.mount(a.root,{autoplay:false,intro:false},items);old.resume();assert.equal(a.root.children.length,17);replacement.destroy();b.runtime.destroy();
    assert.equal(env.frames.size,0);assert.ok(env.resizes.every(observer=>observer.disconnected));assert.ok(env.intersections.every(observer=>observer.disconnected));
    a.root.emit('keydown',{key:' '});assert.equal(env.frames.size,0);assert.equal(a.root.children.length,0);assert.equal(a.root.attributes.role,undefined);
});
test('workbench images exist, delivery embeds them with the edited parameters, reset retains theme and tab',async()=>{
    for(const file of images)assert.ok(fs.statSync('assets/images/'+file).size>0,file);
    const env=environment(),ids=new Map(),html=readTestPage(directory+'index.html'),app=fs.readFileSync(directory+'app.js','utf8');
    for(const file of images)assert.match(app,new RegExp("'"+file.replace('.','\\.')+"'"));
    assert.doesNotMatch(html,/id="palette"/);
    for(const tag of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){
        const node=new Node();for(const key of ['min','max','value'])node[key]=tag[0].match(new RegExp('\\b'+key+'="([^"]*)"'))?.[1];node.hidden=tag[0].includes(' hidden');ids.set(tag[1],node);
    }
    for(const [key,value] of Object.entries(env.api.defaults))if(ids.get(key)?.value!==undefined)assert.equal(Number(ids.get(key).value),value,key+' default matches the slider');
    const themes=['light','dark'].map(theme=>{const node=new Node();node.dataset.stageTheme=theme;return node;});const tabs=new Node();ids.get('elliptical-gallery').dataset.appearance='light';
    Object.assign(env.document,{documentElement:{hasAttribute:()=>false},getElementById:id=>ids.get(id),querySelectorAll:()=>themes,querySelector:()=>tabs,createTextNode:text=>text});
    let delivery;
    const read=async(url,binary)=>{const file=new URL(url).pathname.replace('/31Library/','');return binary?new Uint8Array(fs.readFileSync(file)).buffer:fs.readFileSync(file,'utf8');};
    Object.assign(env.context,{LibraryEllipticalGallery:env.api,LibraryDelivery:{read,register:options=>{delivery=options;return{refresh(){}};}},location:{href:'http://library.test/31Library/'+directory+'index.html'},URL,btoa});
    vm.runInContext(app,env.context);
    assert.equal(ids.get('elliptical-gallery').children.length,17);assert.match(ids.get('elliptical-gallery').children[0].children[0].src,/^\.\.\/\.\.\/\.\.\/\.\.\/assets\/images\/apple-gradient-blur\.jpg$/);
    ids.get('count').value='21';ids.get('count').emit('input');ids.get('speed').value='12';ids.get('speed').emit('input');ids.get('direction').value='1';ids.get('direction').emit('change');themes[1].emit('click');ids.get('code-tab').emit('click');
    const pending=delivery.bundle();ids.get('speed').value='20';ids.get('speed').emit('input');const bundle=await pending;
    assert.match(bundle.js,/"count":21/);assert.match(bundle.js,/"speed":12/);assert.match(bundle.js,/"direction":1/);assert.match(bundle.prompt,/12 度\/秒/);assert.match(bundle.prompt,/顺时针/);assert.match(bundle.html,/data-appearance="dark"/);
    const embedded=JSON.parse(bundle.js.match(/const items = (\[.*\]);/)[1]);assert.equal(embedded.length,images.length);
    embedded.forEach((item,index)=>{assert.equal(item.src,'data:image/jpeg;base64,'+fs.readFileSync('assets/images/'+images[index]).toString('base64'));assert.ok(item.alt&&item.ratio>0);});
    assert.doesNotMatch(bundle.html,/<img|main-shell|library-header|settings/);assert.doesNotMatch(bundle.css,/url\(/);assert.doesNotMatch(bundle.js,/assets\/images/);new vm.Script(bundle.js);
    if(process.env.ELLIPTICAL_QA_DIR){
        const path=require('node:path'),out=process.env.ELLIPTICAL_QA_DIR;fs.mkdirSync(out,{recursive:true});
        const deliveryContext=vm.createContext({window:{},document:{currentScript:{src:'http://library.test/31Library/assets/delivery.js'}},URL,Blob,TextEncoder});vm.runInContext(fs.readFileSync('assets/delivery.js','utf8'),deliveryContext);
        const example=deliveryContext.window.LibraryDelivery.example(bundle,delivery.title);fs.writeFileSync(path.join(out,'index.html'),example);fs.writeFileSync(path.join(out,'two-instances.html'),example.replace(bundle.html,bundle.html+'\n'+bundle.html));
    }
    ids.get('reset').emit('click');assert.equal(ids.get('count').value,17);assert.equal(ids.get('direction').value,'-1');assert.equal(ids.get('preview-panel').dataset.theme,'dark');assert.equal(ids.get('code-panel').hidden,false);assert.equal(ids.get('elliptical-gallery').dataset.playing,'false');
});
