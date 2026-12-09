/* Price Switch: source-derived Framer layout, independent DOM spring runtime. */
(() => {
    'use strict';
    const defaults = Object.freeze({ width:492, height:56, duration:400, bounce:0.2, freeLabel:'Free', premiumLabel:'Premium', monthlyLabel:'Monthly', annualLabel:'Annual', background:'#ebebeb', activeBackground:'#000000', freeText:'#ffffff', paidText:'#000000', inactiveText:'#999999', borderColor:'#c7c7c7', borderWidth:1, shadow:true });
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = { ...defaults }, selection = 'free', dead = false, frame = 0, last = 0, current, velocity, target;
        const listeners = [], media = matchMedia('(prefers-reduced-motion: reduce)');
        root.classList.add('library-price-switch');
        root.setAttribute('role', 'radiogroup');
        if (!root.hasAttribute('aria-label')) root.setAttribute('aria-label', '价格方案');
        root.innerHTML = '<span class="library-price-switch-main" aria-hidden="true"></span><span class="library-price-switch-sub" aria-hidden="true"></span><span class="library-price-switch-dot" aria-hidden="true"></span><button type="button" class="library-price-switch-free" role="radio"><span></span></button><button type="button" class="library-price-switch-premium" tabindex="-1"><span></span></button><button type="button" class="library-price-switch-monthly" role="radio"><span></span></button><button type="button" class="library-price-switch-annual" role="radio"><span></span></button>';
        const main = root.querySelector('.library-price-switch-main'), sub = root.querySelector('.library-price-switch-sub');
        const free = root.querySelector('.library-price-switch-free'), premium = root.querySelector('.library-price-switch-premium');
        const monthly = root.querySelector('.library-price-switch-monthly'), annual = root.querySelector('.library-price-switch-annual');
        const radios = [free, monthly, annual], values = ['free', 'monthly', 'annual'];
        function on(node, name, callback) { node.addEventListener(name, callback); listeners.push(() => node.removeEventListener(name, callback)); }
        function normalize(next) {
            const result = { ...config, ...next };
            for (const [key, min, max] of [['width',280,720],['height',48,80],['duration',150,1200],['bounce',0,0.5],['borderWidth',0,3]]) {
                const value = Number(result[key]); result[key] = Number.isFinite(value) ? clamp(value,min,max) : defaults[key];
            }
            for (const key of ['freeLabel','premiumLabel','monthlyLabel','annualLabel']) result[key] = String(result[key] ?? defaults[key]).slice(0,24) || defaults[key];
            for (const key of ['background','activeBackground','freeText','paidText','inactiveText','borderColor']) if (!/^#[\da-f]{6}$/i.test(result[key])) result[key] = defaults[key];
            result.shadow = Boolean(result.shadow);
            return result;
        }
        function layout() {
            const w = root.getBoundingClientRect().width, h = config.height, half = (w - 12) / 2, right = half + 8;
            const paid = selection !== 'free', month = selection === 'monthly';
            // [main x, secondary x/y/width/height, paid progress, monthly progress]
            return [paid ? right : 4, paid ? right + 4 + (month ? 0 : (half - 8) / 2) : right + half / 2 - 29,
                paid ? 8 : h / 2, paid ? (half - 8) / 2 : 58, paid ? h - 16 : 22, paid ? 1 : 0, month ? 1 : 0];
        }
        const mixColor = (a,b,t) => {
            const read = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
            const x=read(a), y=read(b); return 'rgb('+x.map((v,i) => Math.round(v+(y[i]-v)*clamp(t,0,1))).join(',')+')';
        };
        function paint() {
            const w = root.getBoundingClientRect().width, half = (w - 12) / 2, right = half + 8, h = config.height;
            const [x,sx,sy,sw,sh,p,m] = current, t=clamp(p,0,1);
            main.style.cssText = `left:${x}px;top:4px;width:${half}px;height:${h-8}px`;
            sub.style.cssText = `left:${sx}px;top:${sy}px;width:${Math.max(0,sw)}px;height:${Math.max(0,sh)}px;opacity:${t}`;
            root.querySelector('.library-price-switch-dot').style.cssText = `left:${right+half/2-1}px;top:${h/2+11}px;opacity:${1-t}`;
            free.style.cssText = `left:4px;top:4px;width:${half}px;height:${h-8}px;color:${mixColor(config.freeText,config.inactiveText,t)}`;
            premium.style.cssText = `left:${right}px;top:4px;width:${half}px;height:${h-8}px;opacity:${1-t};pointer-events:${selection==='free'?'auto':'none'}`;
            premium.firstElementChild.style.transform = `translateY(${-10-8*t}px)`;
            premium.setAttribute('aria-hidden', String(selection!=='free'));
            const inner = half - 8, slot = inner / 2;
            const paidSize = clamp((slot-10)/3.6,12,18);
            [monthly,annual].forEach((button,i) => {
                const text = button.firstElementChild;
                // Real buttons retain generous hit areas while their labels unfold from the subtitle row.
                button.style.cssText = `left:${right+4+i*slot}px;top:${4+(h-8)*0.52*(1-t)}px;width:${slot}px;height:${(h-8)*(0.48+0.52*t)}px;color:${mixColor(config.inactiveText,config.paidText,t*(i?1-clamp(m,0,1):clamp(m,0,1)))}`;
                text.style.cssText = `font-size:${12+(paidSize-12)*p}px;letter-spacing:${-0.02-0.02*t}em;transform:translateX(${(i?-1:1)*(slot/2-26)*(1-p)}px)`;
            });
        }
        function stop() { if(frame) cancelAnimationFrame(frame);frame=0;last=0;root.dataset.moving='false'; }
        function settle() { if(dead) return;stop();current=[...target];velocity=target.map(() => 0);paint(); }
        function tick(time) {
            if(dead) return;
            const dt = Math.min((time-(last||time-16.67))/1000,1/30)/4;last=time;
            // Framer-style perceptual duration and bounce, integrated at four substeps per frame.
            const dampingRatio=1-config.bounce, frequency=5.5/(dampingRatio*config.duration/1000);
            let moving=false;
            for(let step=0;step<4;step++) current.forEach((value,i) => {
                velocity[i] += ((target[i]-value)*frequency*frequency - 2*dampingRatio*frequency*velocity[i])*dt;
                current[i] += velocity[i]*dt;
            });
            current.forEach((value,i) => { if(Math.abs(value-target[i])>0.001 || Math.abs(velocity[i])>0.01) moving=true; });
            paint();
            if(moving) frame=requestAnimationFrame(tick);else settle();
        }
        function move(immediate=false) {
            target=layout();
            if(!current || immediate || media.matches) { settle();return; }
            root.dataset.moving='true';if(!frame) frame=requestAnimationFrame(tick);
        }
        function select(value, immediate=false, notify=true) {
            if(dead || !values.includes(value)) return;
            const changed=selection!==value;selection=value;root.dataset.value=value;
            radios.forEach((button,i) => { const active=values[i]===value;button.setAttribute('aria-checked',String(active));button.tabIndex=active?0:-1; });
            move(immediate);
            if(changed && notify) {
                const detail={ value, index:values.indexOf(value) };
                root.dispatchEvent(new CustomEvent('price-switch:change',{ bubbles:true,detail }));
                options.onChange?.(value,detail.index);
            }
        }
        function update(next={}) {
            if(dead) return;config=normalize(next);
            root.style.width=config.width+'px';root.style.height=config.height+'px';
            for(const [name,key] of [['bg','background'],['active','activeBackground'],['muted','inactiveText'],['border','borderColor']]) root.style.setProperty('--price-switch-'+name,config[key]);
            root.style.setProperty('--price-switch-border-width',config.borderWidth+'px');
            root.style.boxShadow=config.shadow?'0 20px 36px -10px rgba(0,0,0,.15)':'none';
            [free,premium,monthly,annual].forEach((button,i) => { button.firstElementChild.textContent=config[['freeLabel','premiumLabel','monthlyLabel','annualLabel'][i]]; });
            monthly.setAttribute('aria-label',config.premiumLabel+' '+config.monthlyLabel);
            annual.setAttribute('aria-label',config.premiumLabel+' '+config.annualLabel);
            select(selection,true,false);
        }
        radios.forEach((button,i) => on(button,'click',event => { if(event.isTrusted) select(values[i]); }));
        on(premium,'click',event => { if(event.isTrusted) select('annual'); });
        on(root,'keydown',event => {
            if(!event.isTrusted || !radios.includes(event.target) || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
            event.preventDefault();const i=values.indexOf(selection);
            const next=event.key==='Home'?0:event.key==='End'?2:(i+(['ArrowLeft','ArrowUp'].includes(event.key)?2:1))%3;
            select(values[next]);radios[next].focus();
        });
        on(root,'pointercancel',() => settle());on(window,'blur',() => settle());
        on(document,'visibilitychange',() => { if(document.hidden) settle(); });on(media,'change',() => settle());
        const observer=new ResizeObserver(() => { if(!dead) move(true); });observer.observe(root);
        const api={ select,update,settle,reset() { select('free',true); },inspect() { return { value:selection,moving:!!frame,positions:[...current],target:[...target],config:{ ...config } }; },destroy() {
            if(dead) return;settle();dead=true;observer.disconnect();listeners.splice(0).forEach(remove => remove());
            if(root.libraryComponent===api) delete root.libraryComponent;
        } };
        update(options);root.libraryComponent=api;return api;
    }
    window.LibraryPriceSwitch={ mount,defaults };
})();
