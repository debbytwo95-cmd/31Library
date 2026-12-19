/* Roll Links, adapted from the user-supplied DesignBookmark reference.
   Unit-mass springs; no dependencies, autoplay or shared animation loop. */
(() => {
    'use strict';
    const defaults = { words:['Work','Studio','Journal','Contact'], fontSize:32, stagger:30, stiffness:380, damping:24, gap:2, dim:0.48 };
    function normalize(input) {
        const config = { ...defaults, ...input };
        config.words = (Array.isArray(config.words) ? config.words : defaults.words).map(word => String(word).trim()).filter(Boolean).slice(0, 12).map(word => Array.from(word).slice(0, 40).join(''));
        if (!config.words.length) config.words = [...defaults.words];
        for (const [key,min,max] of [['fontSize',16,72],['stagger',0,80],['stiffness',160,700],['damping',12,40],['gap',0,20],['dim',0.2,1]]) {
            config[key] = Math.max(min,Math.min(max,Number.isFinite(Number(config[key])) ? Number(config[key]) : defaults[key]));
        }
        return config;
    }
    function mount(root, input = {}) {
        root.libraryComponent?.destroy();
        let config = normalize(input), links = [], hovered = -1, focused = -1, active = -1;
        let frame = 0, last = 0, disposed = false, releaseAt = 0;
        const media = matchMedia('(prefers-reduced-motion: reduce)'), cleanups = [];
        const on = (node,type,listener) => { node.addEventListener(type,listener);cleanups.push(() => node.removeEventListener(type,listener)); };
        function paint() {
            root.dataset.active = String(active);
            root.classList.toggle('is-hot',active >= 0);
            links.forEach((link,index) => {
                link.el.classList.toggle('is-active',index === active);
                link.letters.forEach(letter => { letter.node.style.transform = `translateY(${(-letter.x * 50).toFixed(3)}%)`; });
            });
        }
        function stop() { cancelAnimationFrame(frame);frame = 0;root.dataset.moving = 'false'; }
        function animate() {
            if (disposed || frame || media.matches) return;
            root.dataset.moving = 'true';last = performance.now();frame = requestAnimationFrame(tick);
        }
        function tick(now) {
            frame = 0;
            const dt = Math.min((now-last)/1000,1/30)/4;last = now;
            if (releaseAt && now >= releaseAt) { releaseAt = 0;setActive(hovered >= 0 ? hovered : focused); }
            let moving = Boolean(releaseAt);
            links.forEach(link => link.letters.forEach(letter => {
                if (letter.at && now >= letter.at) { letter.t = letter.next;letter.at = 0; }
                if (letter.at) moving = true;
                for (let k=0;k<4;k++) {
                    letter.v += (-config.stiffness*(letter.x-letter.t)-config.damping*letter.v)*dt;
                    letter.x += letter.v*dt;
                }
                if (Math.abs(letter.x-letter.t)<0.0001 && Math.abs(letter.v)<0.001) { letter.x=letter.t;letter.v=0; }
                else moving = true;
            }));
            paint();
            if (moving) { root.dataset.moving='true';if (!frame) frame=requestAnimationFrame(tick); }
            else stop();
        }
        function setActive(index, replay = false) {
            if (disposed || (active === index && !replay)) return;
            active = index;const now = performance.now();
            links.forEach((link,i) => link.letters.forEach((letter,k) => {
                const target = i === index ? 1 : 0;
                if (replay && i === index) { letter.x=0;letter.v=0; }
                letter.next = target;
                if (media.matches) { letter.x=letter.t=target;letter.v=0;letter.at=0; }
                else { letter.at=now+k*config.stagger; }
            }));
            paint();animate();
        }
        function reset() {
            if(disposed) return;
            hovered=focused=active=-1;releaseAt=0;stop();
            links.forEach(link => link.letters.forEach(letter => { letter.x=letter.v=letter.t=letter.at=letter.next=0; }));paint();
        }
        function fit() {
            if(disposed || !root.parentElement) return;
            root.style.fontSize=config.fontSize+'px';
            const parent=root.parentElement, style=getComputedStyle(parent);
            const available=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
            const natural=Math.max(...links.map(link => link.el.scrollWidth),1);
            if(available>0 && natural>available) root.style.fontSize=Math.max(1,config.fontSize*available/natural)+'px';
        }
        function build() {
            root.replaceChildren();root.setAttribute('aria-label',root.getAttribute('aria-label') || 'Roll Links');
            const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined,{ granularity:'grapheme' }) : null;
            links = config.words.map((word,index) => {
                const el=document.createElement('button'), label=document.createElement('span'), number=document.createElement('span');
                el.type='button';el.className='library-roll-links-item';el.setAttribute('aria-label',word);
                label.className='library-roll-links-word';label.setAttribute('aria-hidden','true');
                const chars=segmenter ? Array.from(segmenter.segment(word),part => part.segment) : Array.from(word);
                const letters=chars.map(char => {
                    const clip=document.createElement('span'), drum=document.createElement('span');
                    clip.className='library-roll-links-char';drum.className='library-roll-links-drum';
                    for (let k=0;k<2;k++) { const face=document.createElement('span');face.textContent=char;drum.append(face); }
                    clip.append(drum);label.append(clip);
                    return { node:drum,x:0,v:0,t:0,next:0,at:0 };
                });
                number.className='library-roll-links-number';number.textContent=String(index+1).padStart(2,'0');number.setAttribute('aria-hidden','true');
                el.append(label,number);root.append(el);
                return { el,letters };
            });
            root.style.setProperty('--roll-links-size',config.fontSize+'px');
            root.style.setProperty('--roll-links-gap',config.gap+'px');
            root.style.setProperty('--roll-links-dim',config.dim);
            reset();fit();
        }
        // Delegated listeners survive word edits and do not accumulate on rebuild.
        const indexOf = event => links.findIndex(link => link.el === event.target.closest('.library-roll-links-item'));
        on(root,'pointerover',event => {
            if (!event.isTrusted || event.pointerType==='touch') return;
            const index=indexOf(event);if(index<0) return;hovered=index;releaseAt=0;setActive(index);
        });
        on(root,'pointerout',event => {
            if (!event.isTrusted || event.pointerType==='touch') return;
            if(event.target.closest('.library-roll-links-item')?.contains(event.relatedTarget)) return;
            hovered=-1;releaseAt=0;setActive(focused);
        });
        on(root,'focusin',event => {
            if (!event.isTrusted || !event.target.matches(':focus-visible')) return;
            focused=indexOf(event);setActive(focused);
        });
        on(root,'focusout',() => { focused=-1;setActive(hovered); });
        on(root,'click',event => {
            if (!event.isTrusted) return;
            const index=indexOf(event);if(index<0) return;
            setActive(index,true);
            root.dispatchEvent(new CustomEvent('roll-links:activate',{ bubbles:true,detail:{ index,word:config.words[index] } }));
            if(hovered<0 && focused<0) {
                if(media.matches) reset();
                else { releaseAt=performance.now()+(links[index].letters.length-1)*config.stagger+650;animate(); }
            }
        });
        on(root,'pointercancel',reset);on(window,'blur',reset);
        on(document,'visibilitychange',() => { if(document.hidden) reset(); });
        on(media,'change',reset);
        const observer=new ResizeObserver(fit);if(root.parentElement) observer.observe(root.parentElement);
        document.fonts?.ready.then(fit);
        const api = {
            update(next) { if(disposed) return;config=normalize({ ...config,...next });build(); },
            reset,
            inspect() { return { active,moving:Boolean(frame),config:{ ...config,words:[...config.words] },positions:links.map(link => link.letters.map(letter => letter.x)) }; },
            destroy() { if(disposed) return;reset();disposed=true;observer.disconnect();cleanups.splice(0).forEach(cleanup => cleanup());if(root.libraryComponent===api) delete root.libraryComponent; }
        };
        build();root.libraryComponent=api;return api;
    }
    window.LibraryRollLinks = { mount,defaults };
})();
