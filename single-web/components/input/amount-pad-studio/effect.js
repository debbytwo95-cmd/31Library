/* Amount Pad: source-derived glyph identity and spring phases, standalone DOM runtime. */
(() => {
    'use strict';
    const defaults = Object.freeze({ currency:'$', decimals:2, max:100000, size:64, width:420, label:'Amount', defaultValue:'' });
    let sequence = 0;
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [], glyphs = new Map();
        let config = { ...defaults }, raw = '', dead = false, frame = 0, last = 0, ghost = null, limitUntil = 0;
        let scale = 1, scaleV = 0, scaleTarget = 1, shake = 0, shakeV = 0, total = 0;
        const id = 'amount-pad-' + ++sequence;
        root.classList.add('library-amount-pad');
        root.innerHTML = '<label class="amount-pad-label"></label><div class="amount-pad-box"><input type="text" autocomplete="off"><div class="amount-pad-line" aria-hidden="true"></div></div><div class="amount-pad-message" role="status" aria-live="polite"></div>';
        const label = root.querySelector('label'), box = root.querySelector('.amount-pad-box'), input = root.querySelector('input');
        const line = root.querySelector('.amount-pad-line'), message = root.querySelector('.amount-pad-message');
        input.id = id; label.htmlFor = id; message.id = id + '-limit';
        function on(node, name, fn) { node.addEventListener(name, fn); listeners.push(() => node.removeEventListener(name, fn)); }
        function format(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits:config.decimals }); }
        function descriptions() {
            const [int, frac] = raw.split('.'), list = [{ key:'currency', ch:config.currency, kind:'currency' }];
            for (let i=0; i<int.length; i++) {
                list.push({ key:'d'+i, ch:int[i], kind:'digit' });
                const left = int.length-i-1;
                if (left>0 && left%3===0) list.push({ key:'g'+left/3, ch:',', kind:'sep' });
            }
            if (frac!==undefined) {
                list.push({ key:'point', ch:'.', kind:'sep' });
                for (let i=0; i<config.decimals; i++) list.push({ key:(i<frac.length?'f':'s')+i, ch:frac[i]??'0', kind:i<frac.length?'digit':'slot' });
            }
            if (!raw) list.push({ key:'empty', ch:'0', kind:'empty' });
            list.push({ key:'caret', ch:'', kind:'caret' });
            return list;
        }
        function make(item, immediate) {
            const node = document.createElement('span'); node.className = 'amount-pad-glyph amount-pad-'+item.kind;
            node.textContent = item.ch; line.append(node);
            const g = { ...item, node, x:0, vx:0, target:0, p:immediate?1:0, vp:0, exit:0, delay:0 };
            glyphs.set(item.key,g); return g;
        }
        function layout(immediate=false, sweep=false) {
            const now = performance.now(), list = descriptions(), wanted = new Set(list.map(g => g.key));
            const removed = [...glyphs.values()].filter(g => !wanted.has(g.key) && !g.exit);
            removed.forEach((g,i) => { g.exit=now; g.delay=sweep?(removed.length-i-1)*35:0; });
            const active = list.map(item => {
                let g = glyphs.get(item.key);
                if (!g) g=make(item, immediate || media.matches);
                g.exit=0; g.kind=item.kind; g.ch=item.ch; g.node.textContent=item.ch;
                g.node.className='amount-pad-glyph amount-pad-'+g.kind;
                return g;
            });
            const widths = active.map(g => g.node.offsetWidth);
            total = widths.reduce((sum,w,i) => sum+w+(active[i].kind==='sep'?-config.size*.06:active[i].kind==='currency'?config.size*.02:0),0);
            let offset=-total/2;
            active.forEach((g,i) => {
                if (g.kind==='sep') offset-=config.size*.03;
                g.target=offset; if (g.p===0) g.x=offset;
                offset+=widths[i]+(g.kind==='sep'?-config.size*.03:g.kind==='currency'?config.size*.02:0);
            });
            scaleTarget=Math.min(1,Math.max(1,box.clientWidth-8)/Math.max(1,total));
            root.dataset.value=raw; root.dataset.empty=String(!raw);
            input.value=raw?config.currency+format(raw)+(raw.endsWith('.')?'.':''):'';
            pin();
            if (immediate || media.matches) settle(); else start();
        }
        function pin() { const end=input.value.length; if(input.selectionStart!==end || input.selectionEnd!==end) input.setSelectionRange(end,end); }
        function spring(value, velocity, target, dt, bounce, duration) {
            const z=1-bounce, w=5.5/(z*duration);
            velocity+=((target-value)*w*w-2*z*w*velocity)*dt;
            return [value+velocity*dt,velocity];
        }
        function paint(g, y=0, opacity=1, grow=1, blur=0, rotate=0) {
            g.node.style.transform=`translate(${g.x}px,${y}px) scale(${grow}) rotate(${rotate}deg)`;
            g.node.style.opacity=opacity; g.node.style.filter=blur?`blur(${blur}px)`:'';
        }
        function removeGhost() { ghost?.node.remove(); ghost=null; root.dataset.refused='false'; }
        function draw(time, dt) {
            let moving=false;
            for (const g of glyphs.values()) {
                if (g.exit) {
                    const t=Math.max(0,(time-g.exit-g.delay)/220);
                    if(t>=1) { g.node.remove();glyphs.delete(g.key);continue; }
                    const p=Math.min(1,t*t), fade=media.matches || ['slot','empty'].includes(g.kind);
                    paint(g,fade?0:p*config.size*.5,1-p,fade?1:1-p*.2,fade?0:p*5);moving=true;continue;
                }
                for(let i=0;i<4;i++) {
                    [g.x,g.vx]=spring(g.x,g.vx,g.target,dt/4,.12,.36);
                    [g.p,g.vp]=spring(g.p,g.vp,1,dt/4,.38,.42);
                }
                if(Math.abs(g.x-g.target)>.01 || Math.abs(g.vx)>.05 || Math.abs(g.p-1)>.001 || Math.abs(g.vp)>.01) moving=true;
                else { g.x=g.target;g.vx=0;g.p=1;g.vp=0; }
                const fade=media.matches || ['slot','empty'].includes(g.kind);
                paint(g,fade?0:(g.p-1)*config.size*.42,Math.min(1,Math.max(0,g.p)),fade?1:.8+.2*g.p,fade?0:Math.max(0,1-g.p)*5);
            }
            for(let i=0;i<4;i++) {
                [scale,scaleV]=spring(scale,scaleV,scaleTarget,dt/4,.12,.36);
                shakeV+=(-shake*900-shakeV*20)*dt/4;shake+=shakeV*dt/4;
            }
            if(Math.abs(scale-scaleTarget)>.0001 || Math.abs(scaleV)>.001 || Math.abs(shake)>.01 || Math.abs(shakeV)>.05) moving=true;
            else {scale=scaleTarget;scaleV=0;shake=0;shakeV=0;}
            line.style.transform=`translateX(${shake}px) scale(${scale})`;
            if(ghost) {
                const t=(time-ghost.time)/600;
                if(t>=1) removeGhost();
                else {
                    const entry=Math.min(1,t/.28), fall=Math.max(0,(t-.6)/.4), eased=1-(1-entry)**2;
                    paint(ghost,media.matches?0:(-.3*(1-eased)+.5*fall*fall)*config.size,Math.min(1,entry*3)*(1-fall),media.matches?1:.85+.15*eased-.2*fall,0,media.matches?0:10*fall);moving=true;
                }
            }
            if(limitUntil) {
                if(time>=limitUntil) {limitUntil=0;message.textContent='';input.removeAttribute('aria-describedby');}
                else moving=true;
            }
            return moving;
        }
        function tick(time) {
            if(dead) return;
            const moving=draw(time,Math.min((time-(last||time-16.67))/1000,1/30));last=time;
            if(moving) frame=requestAnimationFrame(tick);else {frame=0;last=0;root.dataset.moving='false';}
        }
        function start() { if(dead) return;root.dataset.moving='true';if(!frame) frame=requestAnimationFrame(tick); }
        function settle() {
            if(dead) return;
            cancelAnimationFrame(frame);frame=0;last=0;
            for(const g of glyphs.values()) {
                if(g.exit) { g.node.remove();glyphs.delete(g.key);continue; }
                g.x=g.target;g.vx=0;g.p=1;g.vp=0;paint(g);
            }
            scale=scaleTarget;scaleV=0;shake=0;shakeV=0;removeGhost();
            limitUntil=0;message.textContent='';input.removeAttribute('aria-describedby');
            line.style.transform=`scale(${scale})`;root.dataset.moving='false';
        }
        function refuse(ch, overLimit) {
            if(!media.matches) shakeV=-260;
            if(/^\d$/.test(ch)) {
                removeGhost();const node=document.createElement('span');node.className='amount-pad-glyph amount-pad-ghost';node.textContent=ch;line.append(node);
                ghost={node,x:glyphs.get('caret').target,time:performance.now()};root.dataset.refused='true';
            }
            if(overLimit) {message.textContent='Up to '+config.currency+format(config.max);limitUntil=performance.now()+1400;input.setAttribute('aria-describedby',message.id);}
            start();
        }
        function notify() {const amount=Number(raw)||0;root.dispatchEvent(new CustomEvent('amount-pad:change',{bubbles:true,detail:{value:raw,amount}}));options.onChange?.(raw,amount);}
        function commit(next, sweep=false, immediate=false) {raw=next;layout(immediate,sweep);notify();}
        function press(key) {
            if(dead) return;
            if(key==='back') {if(raw) commit(raw.slice(0,-1));return;}
            if(key==='.') {if(!config.decimals || raw.includes('.')) return refuse(key,false);commit((raw||'0')+'.');return;}
            if(!/^\d$/.test(key)) return;
            const base=raw==='0'?'':raw, [int,frac]=base.split('.');
            if((frac!==undefined && frac.length>=config.decimals) || (frac===undefined && int.length>=12)) return refuse(key,false);
            const next=base+key;if(Number(next)>config.max) return refuse(key,true);commit(next);
        }
        function clear() {if(!dead && raw) commit('',true);}
        function paste(text) {
            if(dead) return;
            let clean=String(text).replace(/[^0-9.,]/g,'');
            clean=/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(clean)?clean.replaceAll(',',''):clean.replaceAll(',','.');
            if(!clean) return;
            raw='';for(const ch of clean) press(ch);
        }
        function update(next={}, immediate=true) {
            if(dead) return;
            config={...config,...next};
            for(const [key,min,max] of [['decimals',0,6],['max',0,999999999999],['size',24,120],['width',180,720]]) {
                const n=Number(config[key]);config[key]=Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaults[key];
            }
            config.decimals=Math.round(config.decimals);config.currency=String(config.currency).slice(0,12);config.label=String(config.label||'Amount');
            root.style.width=config.width+'px';root.style.setProperty('--amount-pad-size',config.size+'px');
            label.textContent=config.label;input.inputMode=config.decimals?'decimal':'numeric';
            const [int,frac]=raw.split('.');raw=int.slice(0,12)+(frac!==undefined&&config.decimals?'.'+frac.slice(0,config.decimals):'');
            if(Number(raw)>config.max) {
                const precision=10**config.decimals;
                raw=String(Math.floor(config.max*precision)/precision);
            }
            layout(immediate);
        }
        on(box,'pointerdown',event=>{if(event.target!==input){event.preventDefault();input.focus();}});
        on(input,'select',pin);
        on(input,'beforeinput',event=>{
            if(!event.isTrusted) return;event.preventDefault();
            if(event.inputType==='deleteContentBackward') press('back');
            else if(event.inputType.startsWith('delete')) clear();
            else if(event.inputType.startsWith('insert')) for(const ch of (event.data??'').replaceAll(',','.')) press(ch);
        });
        on(input,'paste',event=>{if(!event.isTrusted) return;event.preventDefault();paste(event.clipboardData.getData('text'));});
        on(input,'keydown',event=>{if(event.isTrusted && event.key==='Escape'){event.preventDefault();clear();}});
        on(input,'input',()=>{ input.value=raw?config.currency+format(raw)+(raw.endsWith('.')?'.':''):'';pin(); });
        on(input,'blur',settle);on(root,'pointercancel',settle);on(window,'blur',settle);
        on(document,'visibilitychange',()=>{if(document.hidden) settle();});on(media,'change',settle);
        const observer=new ResizeObserver(()=>{if(!dead) layout(true);});observer.observe(box);
        update(options);raw=String(options.defaultValue??'').replace(/[^0-9.]/g,'').match(/^\d*(?:\.\d*)?/)[0];update({});
        const api={update,press,clear,paste,settle,setValue(value){if(!dead){if(String(value))paste(String(value));else commit('');}},reset(){if(!dead){raw='';update(defaults);notify();}},getConfig(){return {...config};},inspect(){return {value:raw,amount:Number(raw)||0,moving:!!frame,scale,targetScale:scaleTarget,refused:!!ghost,limit:!!limitUntil,glyphs:[...glyphs.values()].map(g=>({key:g.key,ch:g.ch,x:g.x,target:g.target,progress:g.p,exiting:!!g.exit})),config:{...config}};},destroy(){if(dead)return;settle();dead=true;observer.disconnect();listeners.splice(0).forEach(remove=>remove());glyphs.clear();if(root.libraryComponent===api)delete root.libraryComponent;root.replaceChildren();}};
        root.libraryComponent=api;
        if(options.autoFocus)input.focus();
        document.fonts?.ready.then(()=>{if(!dead)layout(true);});
        return api;
    }
    window.LibraryAmountPad={mount,defaults};
})();
