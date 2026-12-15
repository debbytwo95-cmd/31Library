/* Slide Counter. Reference: https://www.tobiadonadon.com/projects/construct/design?kind=component&block=slide-counter
 * Independently implemented from the visible preview and public two-edge spring excerpt; no Pro source used. */
(() => {
    'use strict';
    const defaults = Object.freeze({ total:9, initial:2, width:460, speed:1, tone:'auto' });
    const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
    function normalize(input) {
        const number = (key,min,max) => clamp(Number.isFinite(Number(input[key])) ? Number(input[key]) : defaults[key],min,max);
        const total = Math.round(number('total',2,24));
        return { total, initial:Math.round(clamp(number('initial',1,24),1,total)), width:number('width',260,680), speed:number('speed',.5,2), tone:['auto','white','butter','ink'].includes(input.tone) ? input.tone : 'auto' };
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = normalize({ ...defaults,...options }), value = config.initial;
        let left = value-1, right = value, lv = 0, rv = 0, direction = 1;
        let frame = 0, last = 0, pointer = null, destroyed = false;
        const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [], digitAnimations = new Set();
        root.classList.add('library-slide-counter');
        root.innerHTML = '<div class="sc-main"><div class="sc-numbers"><span class="sc-odometer" aria-hidden="true"></span><span class="sc-total" aria-hidden="true"></span></div><div class="sc-hit" role="slider" tabindex="0" aria-label="幻灯页码" aria-valuemin="1"><div class="sc-track"><span class="sc-ticks" aria-hidden="true"></span><span class="sc-thumb"></span></div></div></div><div class="sc-buttons"><button type="button" class="sc-button sc-previous" aria-label="上一页"><span class="sc-icon" aria-hidden="true"></span></button><button type="button" class="sc-button sc-next" aria-label="下一页"><span class="sc-icon" aria-hidden="true"></span></button></div>';
        const $ = selector => root.querySelector(selector), hit = $('.sc-hit'), thumb = $('.sc-thumb'), odo = $('.sc-odometer');
        // Host supplies the shared icon URL. Missing icons keep their layout space.
        if (options.chevronIcon) root.style.setProperty('--sc-icon','url('+JSON.stringify(options.chevronIcon)+')');
        function on(target,type,handler) { target.addEventListener(type,handler); listeners.push(() => target.removeEventListener(type,handler)); }
        function phase() { root.dataset.phase = frame || digitAnimations.size ? 'moving' : 'idle'; }
        function paint() {
            thumb.style.setProperty('--sc-left',left); thumb.style.setProperty('--sc-right',right); thumb.style.setProperty('--sc-count',config.total);
        }
        function cancelDigits() { for (const animation of digitAnimations) animation.cancel(); digitAnimations.clear(); }
        function digits(animate) {
            const text = String(value).padStart(2,'0');
            if (!odo.children.length) {
                for (let index=0;index<2;index++) {
                    const wheel = document.createElement('span'), column = document.createElement('span');
                    wheel.className = 'sc-wheel'; column.className = 'sc-column';
                    for (let digit=0;digit<10;digit++) { const row=document.createElement('span'); row.textContent=digit; column.append(row); }
                    wheel.append(column); odo.append(wheel);
                }
            }
            [...odo.children].forEach((wheel,index) => {
                const column=wheel.firstElementChild, target='translateY(-'+Number(text[index])*10+'%)';
                const from=getComputedStyle(column).transform;
                for (const animation of [...digitAnimations]) if (animation.effect.target === column) { animation.cancel(); digitAnimations.delete(animation); }
                const changed=column.dataset.digit !== text[index];
                column.dataset.digit=text[index]; column.style.transform=target;
                if (animate && changed && !media.matches) {
                    const animation=column.animate([{transform:from==='none'?'translateY(0%)':from},{transform:target}],{duration:620/config.speed,delay:(index===0?70:0)/config.speed,easing:'cubic-bezier(.3,1.35,.5,1)'});
                    digitAnimations.add(animation);
                    animation.onfinish=() => { digitAnimations.delete(animation); animation.cancel(); phase(); };
                }
            });
        }
        function settle() {
            cancelAnimationFrame(frame); frame=0; last=0; lv=rv=0; left=value-1; right=value;
            cancelDigits(); digits(false); paint(); phase();
        }
        function tick(now) {
            frame=0;
            let remaining=Math.min((now-last)/1000,.032)*config.speed; last=now;
            const kl=direction<0?420:150, kr=direction>0?420:150;
            while (remaining>0) {
                const dt=Math.min(remaining,1/240); remaining-=dt;
                lv+=(kl*(value-1-left)-2*Math.sqrt(kl)*.72*lv)*dt;
                rv+=(kr*(value-right)-2*Math.sqrt(kr)*.72*rv)*dt;
                left+=lv*dt; right+=rv*dt;
            }
            if (Math.abs(left-value+1)+Math.abs(right-value)+Math.abs(lv)+Math.abs(rv)<.001) {
                left=value-1;right=value;lv=rv=0;last=0;
            } else frame=requestAnimationFrame(tick);
            paint();phase();
        }
        function go(next, settings = {}) {
            if (destroyed || !Number.isFinite(Number(next))) return;
            next=clamp(Math.round(Number(next)),1,config.total);
            if (next===value) return;
            direction=next>value?1:-1; value=next;
            hit.setAttribute('aria-valuenow',value); hit.setAttribute('aria-valuetext','第 '+value+' 页，共 '+config.total+' 页');
            root.dataset.value=value; digits(settings.animate !== false);
            if (media.matches || settings.animate===false) settle();
            else if (!frame) { last=performance.now();frame=requestAnimationFrame(tick); }
            phase();
            const detail={ value,total:config.total };
            root.dispatchEvent(new CustomEvent('slide-counter:change',{bubbles:true,detail})); options.onChange?.(detail);
        }
        function step(amount) { go(((value-1+amount)%config.total+config.total)%config.total+1); }
        function release() {
            if (pointer !== null && hit.hasPointerCapture(pointer)) hit.releasePointerCapture(pointer);
            pointer=null; delete root.dataset.drag;
        }
        function interrupt() { release();settle(); }
        function scrub(event) {
            const rect=hit.getBoundingClientRect();
            if (rect.width) go(Math.floor(clamp((event.clientX-rect.left)/rect.width,0,1)*config.total)+1);
        }
        function render() {
            root.style.setProperty('--sc-width',config.width+'px');root.dataset.tone=config.tone;
            $('.sc-total').textContent=String(config.total).padStart(2,'0');
            $('.sc-ticks').replaceChildren(...Array.from({length:config.total},() => document.createElement('i')));
            hit.setAttribute('aria-valuemax',config.total); hit.setAttribute('aria-valuenow',value);
            hit.setAttribute('aria-valuetext','第 '+value+' 页，共 '+config.total+' 页'); root.dataset.value=value;
            settle();
        }
        on(hit,'pointerdown',event => {
            if (event.button!==0 || pointer!==null) return;
            event.preventDefault(); pointer=event.pointerId; hit.setPointerCapture(pointer); root.dataset.drag='true'; hit.focus({preventScroll:true});scrub(event);
        });
        on(hit,'pointermove',event => { if (event.pointerId===pointer) scrub(event); });
        on(hit,'pointerup',event => { if (event.pointerId===pointer) { scrub(event);release(); } });
        on(hit,'pointercancel',interrupt);on(hit,'lostpointercapture',release);
        on(hit,'keydown',event => {
            if (!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End','Escape'].includes(event.key)) return;
            event.preventDefault();
            if (event.key==='Escape') interrupt();
            else if (event.key==='Home') go(1);
            else if (event.key==='End') go(config.total);
            else step(['ArrowRight','ArrowUp'].includes(event.key)?1:-1);
        });
        on($('.sc-previous'),'click',() => step(-1));on($('.sc-next'),'click',() => step(1));
        on(root,'keydown',event => { if (event.key==='Escape') interrupt(); });
        on(window,'blur',interrupt);on(window,'pagehide',interrupt);
        on(document,'visibilitychange',() => { if (document.hidden) interrupt(); });
        on(media,'change',interrupt);
        const api = {
            go, settle:interrupt,
            update(patch = {}) {
                if (destroyed) return;
                interrupt();config=normalize({...config,...patch});value=Object.hasOwn(patch,'initial')?config.initial:clamp(value,1,config.total);render();
            },
            reset(patch) { if (destroyed) return;interrupt();if(patch)config=normalize({...defaults,...patch});value=config.initial;render(); },
            getConfig:() => ({...config}),
            getState:() => ({value,left,right,lv,rv,dragging:pointer!==null,phase:root.dataset.phase,animations:digitAnimations.size,frame:Boolean(frame),destroyed}),
            destroy() {
                if (destroyed) return; interrupt();destroyed=true;listeners.splice(0).forEach(remove => remove());
                root.replaceChildren();root.style.removeProperty('--sc-width');root.style.removeProperty('--sc-icon');
                for (const key of ['value','phase','tone','drag']) delete root.dataset[key];
                if (root.libraryComponent===api) delete root.libraryComponent;
            }
        };
        root.libraryComponent=api;render();return api;
    }
    window.LibrarySlideCounter={defaults,mount};
})();
