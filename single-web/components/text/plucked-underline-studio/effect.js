/* Plucked Underline — adapted from microinteractions.dev/plucked-underline/.
   The path is fixed during each ring; CSS scaleY and linear() carry the motion. */
(() => {
    'use strict';
    if (window.LibraryPluckedUnderline) return;
    const defaults = { words:['Bio','Work','Notes','Archive','Projects','Get in touch'], hrefs:['#bio','#work','#notes','#archive','#projects','#contact'], fontSize:32, msPerPixel:13, depthLimit:5, strokeWidth:1.5, gap:4 };
    let touchedAt = -Infinity;
    const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
    function normalize(input) {
        const config = { ...defaults,...input };
        config.words = (Array.isArray(config.words) ? config.words : defaults.words).map(word => Array.from(String(word).trim()).slice(0,40).join('')).filter(Boolean).slice(0,12);
        if (!config.words.length) config.words = [...defaults.words];
        config.hrefs = config.words.map((_,i) => {
            const href = String(config.hrefs?.[i] || '#section-'+(i+1)).trim();
            try { return ['http:','https:','mailto:','tel:','file:'].includes(new URL(href,document.baseURI).protocol) && !/[\u0000-\u001f]/.test(href) ? href : '#'; }
            catch { return '#'; }
        });
        for (const [key,min,max] of [['fontSize',16,72],['msPerPixel',5,22],['depthLimit',2,8],['strokeWidth',0.5,3],['gap',0,32]]) {
            config[key] = clamp(Number.isFinite(Number(config[key])) ? Number(config[key]) : defaults[key],min,max);
        }
        return config;
    }
    function mount(root,input = {}) {
        root.libraryComponent?.destroy();
        let config = normalize(input), links = [], disposed = false, last;
        let linkController;
        const controller = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)');
        const on = (node,type,listener,signal=controller.signal) => node.addEventListener(type,listener,{ signal,passive:true });
        function commit(link,callback) {
            link.svg.style.transition = link.path.style.transition = 'none';
            callback();
            void getComputedStyle(link.svg).clipPath;
            void getComputedStyle(link.path).transform;
            link.svg.style.transition = link.path.style.transition = '';
        }
        function settle(link) {
            if (!link.el.hasAttribute('data-plucked') && !link.svg.getAnimations().length) link.el.removeAttribute('data-ringing');
        }
        function release(link) {
            link.el.removeAttribute('data-plucked');
            settle(link);
        }
        function reset() {
            if (disposed) return;
            links.forEach(link => {
                clearTimeout(link.quiet);link.armed = false;link.keyboard = false;
                commit(link,() => {
                    link.el.removeAttribute('data-plucked');link.el.removeAttribute('data-ringing');
                    link.el.setAttribute('data-resting','');
                });
            });
        }
        function measure() {
            if (disposed) return;
            links.forEach(link => {
                link.width = link.svg.getBoundingClientRect().width;
                link.duration = Math.round(clamp(link.width*config.msPerPixel,400,1200));
                link.el.style.setProperty('--pluck-duration',link.duration+'ms');
            });
        }
        const resize = new ResizeObserver(measure);
        function pluck(link,clientX) {
            const box = link.svg.getBoundingClientRect();
            if (box.width <= 0) return;
            clearTimeout(link.quiet);
            const x = clamp((clientX-box.left)/box.width*100,15,85), depth = clamp(box.width/18,2,config.depthLimit);
            commit(link,() => {
                link.el.removeAttribute('data-plucked');link.el.removeAttribute('data-ringing');link.el.removeAttribute('data-resting');
                link.el.style.setProperty('--pluck-x',x+'%');
                link.path.setAttribute('d',`M0 6 Q${x.toFixed(1)} ${(6+2*depth).toFixed(1)} 100 6`);
            });
            link.el.setAttribute('data-plucked','');link.el.setAttribute('data-ringing','');
        }
        function build() {
            reset();resize.disconnect();linkController?.abort();linkController = new AbortController();
            const signal = linkController.signal;
            root.replaceChildren();
            root.style.setProperty('--pluck-font-size',config.fontSize+'px');
            root.style.setProperty('--pluck-gap',config.gap+'px');
            root.style.setProperty('--pluck-stroke',config.strokeWidth+'px');
            links = config.words.map((word,i) => {
                const wrapper = document.createElement('plucked-underline'), el = document.createElement('a'), text = document.createElement('span');
                const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'), path = document.createElementNS(svg.namespaceURI,'path');
                el.className = 'pluck-link';el.href = config.hrefs[i];el.setAttribute('data-pluck','');
                text.className = 'pluck-text';text.textContent = word;el.title = word;
                svg.classList.add('pluck-string');svg.setAttribute('viewBox','0 0 100 12');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
                path.setAttribute('d','M0 6 Q50 16 100 6');svg.append(path);el.append(text,svg);wrapper.append(el);root.append(wrapper);
                const link = { el,svg,path,armed:false,keyboard:false,quiet:0,width:0,duration:400 };
                const touchedRecently = () => performance.now()-touchedAt < 50;
                on(el,'pointerenter',event => { if (event.isTrusted && event.pointerType==='mouse' && !touchedRecently()) link.armed = true; },signal);
                on(el,'pointermove',event => {
                    if (!event.isTrusted || !link.armed || event.pointerType!=='mouse' || touchedRecently()) return;
                    const moved = event.movementX!==0 || event.movementY!==0 || !last || last.x!==event.clientX || last.y!==event.clientY;
                    if (!moved) return;
                    link.armed = false;pluck(link,event.clientX);
                },signal);
                on(el,'pointerleave',event => { if (event.pointerType==='mouse') { link.armed = false;release(link); } },signal);
                on(el,'pointerdown',event => {
                    if (!event.isTrusted || event.pointerType==='mouse') return;
                    touchedAt = performance.now();pluck(link,event.clientX);
                    link.quiet = setTimeout(() => release(link),(media.matches ? 0 : link.duration)+400);
                },signal);
                on(el,'pointerup',event => { if (event.pointerType!=='mouse') touchedAt = performance.now(); },signal);
                on(el,'pointercancel',event => {
                    if (event.pointerType!=='mouse') touchedAt = performance.now();
                    clearTimeout(link.quiet);link.armed = false;
                    commit(link,() => { release(link);link.el.removeAttribute('data-ringing');link.el.setAttribute('data-resting',''); });
                },signal);
                on(el,'focus',() => { link.keyboard = el.matches(':focus-visible');el.removeAttribute('data-resting'); },signal);
                on(el,'blur',() => {
                    const keyboard = link.keyboard;link.keyboard = false;
                    if (keyboard && !el.hasAttribute('data-plucked')) commit(link,() => settle(link));
                },signal);
                for (const type of ['transitionend','transitioncancel']) on(svg,type,event => { if (event.target===svg) settle(link); },signal);
                resize.observe(el);
                return link;
            });
            measure();
        }
        const remember = event => { last = { x:event.clientX,y:event.clientY }; };
        on(document,'pointermove',remember);on(document,'pointerdown',remember);
        on(window,'blur',reset);on(window,'pagehide',reset);on(root,'pointercancel',reset);
        on(document,'visibilitychange',() => { if (document.hidden) reset(); });on(media,'change',reset);
        const api = {
            update(next) { if (disposed) return;config = normalize({ ...config,...next });build(); },
            reset,
            inspect() { return { config:{ ...config,words:[...config.words],hrefs:[...config.hrefs] },links:links.map(link => ({ width:link.width,duration:link.duration,plucked:link.el.hasAttribute('data-plucked'),ringing:link.el.hasAttribute('data-ringing'),armed:link.armed,path:link.path.getAttribute('d'),scale:getComputedStyle(link.path).transform,animations:link.path.getAnimations().length })) }; },
            destroy() { if (disposed) return;reset();disposed = true;resize.disconnect();linkController?.abort();controller.abort();if (root.libraryComponent===api) delete root.libraryComponent; }
        };
        build();document.fonts?.ready.then(measure);root.libraryComponent = api;return api;
    }
    window.LibraryPluckedUnderline = { defaults,mount };
})();
