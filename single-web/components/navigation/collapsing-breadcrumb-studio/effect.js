/* Natural-width folding, critically damped spring and staggered label reveal. */
(() => {
    'use strict';
    const defaults = {items:[{label:'Home',href:'#home'},{label:'Workspace',href:'#workspace'},{label:'Projects',href:'#projects'},{label:'Design system',href:'#design-system'},{label:'Components',href:'#components'},{label:'Breadcrumb'}],expandOn:'hover',maxVisible:0,separator:'chevron',width:440,duration:0.4,label:'Breadcrumb',chevronIcon:'',dotsIcon:''};
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = {...defaults,...options}, open = false, hidden = 0, widths = [], ellipsis = 0, states = [], raf = 0, hoverTimer = 0, disposed = false, lastTime = 0, initialized = false;
        const listeners = [], media = matchMedia('(prefers-reduced-motion: reduce)');
        const nav = document.createElement('nav'), measure = document.createElement('div'), list = document.createElement('ol');
        nav.className = 'lcb-nav'; measure.className = 'lcb-measure'; measure.inert = true; measure.setAttribute('aria-hidden','true'); list.className = 'lcb-list';
        nav.append(measure,list); root.replaceChildren(nav);
        const on = (node,type,fn) => { node.addEventListener(type,fn); listeners.push(() => node.removeEventListener(type,fn)); };
        let nodes = [], dotNode, dotButton;
        function icon(url, cls) {
            const span = document.createElement('span'); span.className = cls; span.setAttribute('aria-hidden','true');
            if(url) { const img = document.createElement('img'); img.src = url; img.alt = ''; span.append(img); }
            return span;
        }
        function separator() {
            const sep = document.createElement('span'); sep.className = 'lcb-sep'; sep.setAttribute('aria-hidden','true');
            if(config.separator === 'slash') { sep.classList.add('lcb-slash'); sep.textContent = '/'; }
            else sep.append(icon(config.chevronIcon,'lcb-chevron'));
            return sep;
        }
        function content(item,index) {
            const row = document.createElement('div'); row.className = 'lcb-row';
            if(index) row.append(separator());
            const current = index === config.items.length - 1;
            const body = document.createElement(!current && item.href ? 'a' : 'span'); body.className = 'lcb-crumb';
            if(body.tagName === 'A') body.setAttribute('href',item.href);
            if(current) body.setAttribute('aria-current','page');
            if(item.icon) body.append(icon(item.icon,'lcb-item-icon'));
            const text = document.createElement('span'); text.textContent = item.label; body.append(text); row.append(body); return row;
        }
        function cancelHover() { clearTimeout(hoverTimer); hoverTimer = 0; }
        function schedule(next,delay) { cancelHover(); hoverTimer = setTimeout(() => setOpen(next),delay); }
        function build() {
            cancelHover(); cancelAnimationFrame(raf); raf = 0; open = false; initialized = false;
            nodes.forEach(node => node.firstChild.getAnimations().forEach(a => a.cancel()));
            list.replaceChildren(); measure.replaceChildren(); nodes = []; states = []; dotNode = dotButton = null;
            nav.setAttribute('aria-label',config.label);
            config.items.forEach((item,index) => {
                const row = content(item,index), natural = row.cloneNode(true); measure.append(natural);
                const li = document.createElement('li'); li.className = 'lcb-item'; li.append(row); nodes.push(li); list.append(li);
                if(index === config.items.length - 1) li.classList.add('lcb-current');
                if(index === 0 && config.items.length > 2) {
                    dotNode = document.createElement('li'); dotNode.className = 'lcb-item lcb-ellipsis';
                    const box = document.createElement('div'); box.className = 'lcb-row'; box.append(separator());
                    dotButton = document.createElement('button'); dotButton.type = 'button'; dotButton.className = 'lcb-more'; dotButton.append(icon(config.dotsIcon,'lcb-dots')); box.append(dotButton); dotNode.append(box); list.append(dotNode); measure.append(box.cloneNode(true));
                    dotButton.addEventListener('click',event => {
                        if(!event.isTrusted) return;
                        cancelHover(); setOpen(!open);
                        if(open && event.detail === 0) nodes[1]?.querySelector('a')?.focus({preventScroll:true});
                    });
                    dotButton.addEventListener('pointerenter',event => { if(event.isTrusted && config.expandOn === 'hover' && event.pointerType === 'mouse') schedule(true,80); });
                    dotButton.addEventListener('pointerleave',event => { if(event.pointerType === 'mouse' && !open) cancelHover(); });
                }
            });
            // Keep the measurement children in trail order followed by the ellipsis.
            if(config.items.length > 2) measure.append(measure.children[1]);
            states = nodes.map(() => ({x:0,v:0,target:0,start:0}));
            if(config.items.length > 2) states.push({x:0,v:0,target:0,start:0});
            root.style.width = config.width + 'px'; read();
        }
        function read() {
            if(disposed) return;
            widths = Array.from(measure.children).slice(0,config.items.length).map(node => Math.ceil(node.getBoundingClientRect().width));
            ellipsis = Math.ceil(measure.lastElementChild?.getBoundingClientRect().width || 0);
            let used = widths.reduce((a,b) => a+b,0); hidden = 0;
            while(hidden < config.items.length - 2 && used + (hidden ? ellipsis : 0) > nav.clientWidth) used -= widths[1 + hidden++];
            if(config.items.length > 2 && config.maxVisible > 0) hidden = Math.max(hidden,Math.min(config.items.length - 2,config.items.length - Math.max(config.maxVisible,2)));
            apply(!initialized); initialized = true;
        }
        function fade(node,shown,index,immediate) {
            const el = node.firstChild, previous = el.dataset.shown;
            if(previous === String(shown) && !immediate) return;
            const computed = getComputedStyle(el), from = {opacity:computed.opacity,transform:computed.transform};
            el.getAnimations().forEach(a => a.cancel());
            el.dataset.shown = String(shown); el.style.opacity = shown ? '1' : '0'; el.style.transform = shown ? 'translateX(0)' : 'translateX(-6px)';
            if(!immediate && !media.matches) el.animate([from,{opacity:shown ? 1 : 0,transform:el.style.transform}],{duration:shown ? 300 : 150,delay:shown && open ? index * 30 + 50 : 0,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
        }
        function apply(immediate = false) {
            const now = performance.now();
            nodes.forEach((node,index) => {
                const shown = !(index >= 1 && index <= hidden) || open;
                node.inert = !shown; node.setAttribute('aria-hidden',String(!shown));
                if(index === config.items.length - 1) { node.style.flexShrink = open ? '0' : '1'; return; }
                const s = states[index], target = shown ? widths[index] : 0;
                if(s.target !== target) { s.target = target; s.start = now + (shown && open ? index*30 : 0); }
                if(immediate || media.matches) { s.x = target; s.v = 0; s.start = now; }
                fade(node,shown,index,immediate);
            });
            if(config.items.length > 2) {
                const folded = hidden > 0 && !open, s = states.at(-1);
                s.target = folded ? ellipsis : 0; s.start = now;
                if(immediate || media.matches) { s.x = s.target; s.v = 0; }
                dotNode.inert = !folded; dotNode.setAttribute('aria-hidden',String(!folded)); dotNode.style.opacity = folded ? '1' : '0';
                dotButton.setAttribute('aria-expanded',String(open)); dotButton.setAttribute('aria-label','Show ' + hidden + ' more');
            }
            root.dataset.open = String(open); root.dataset.hidden = hidden;
            root.dataset.moving = String(states.some((s,index) => index !== nodes.length - 1 && (Math.abs(s.x-s.target) >= 0.02 || Math.abs(s.v) >= 0.05)));
            draw(); edges();
            if(!raf) { lastTime = now; raf = requestAnimationFrame(tick); }
        }
        function draw() {
            nodes.slice(0,-1).forEach((node,index) => { node.style.width = Math.max(0,states[index].x) + 'px'; });
            if(config.items.length > 2) { dotNode.style.width = Math.max(0,states.at(-1).x) + 'px'; dotNode.style.opacity = ellipsis ? Math.max(0,Math.min(1,states.at(-1).x/ellipsis)) : 0; }
        }
        function tick(now) {
            raf = 0; if(disposed) return;
            const dt = Math.min((now-lastTime)/1000,0.05), omega = 8/config.duration; lastTime = now; let moving = false;
            states.forEach((s,index) => {
                if(index === nodes.length-1) return;
                if(now < s.start) { moving = true; return; }
                const delta = s.x-s.target, b = s.v+omega*delta, decay = Math.exp(-omega*dt);
                s.x = s.target + (delta+b*dt)*decay; s.v = (s.v-omega*b*dt)*decay;
                if(Math.abs(s.x-s.target)<0.02 && Math.abs(s.v)<0.05 || media.matches) { s.x=s.target; s.v=0; } else moving=true;
            });
            draw(); edges(); root.dataset.moving = String(moving);
            if(moving) raf = requestAnimationFrame(tick);
        }
        function edges() {
            const overflow = open && list.scrollWidth > list.clientWidth + 1, start = overflow && list.scrollLeft > 1, end = overflow && list.scrollLeft+list.clientWidth < list.scrollWidth-1;
            list.style.maskImage = start || end ? `linear-gradient(to right, ${start ? 'transparent, black 24px' : 'black'}, ${end ? 'black calc(100% - 32px), transparent' : 'black'})` : '';
        }
        function setOpen(next,immediate = false) {
            cancelHover(); if(disposed) return;
            const restoreFocus = !next && nodes.slice(1,hidden+1).some(node => node.contains(document.activeElement));
            open = next && hidden > 0; apply(immediate);
            if(restoreFocus) dotButton?.focus({preventScroll:true});
            if(!open) list.scrollTo({left:0,behavior:media.matches || immediate ? 'instant' : 'smooth'});
        }
        on(nav,'pointerenter',cancelHover);
        on(nav,'pointerleave',event => { if(config.expandOn === 'hover' && event.pointerType === 'mouse' && open) schedule(false,320); });
        on(nav,'keydown',event => { if(event.key === 'Escape') { event.preventDefault(); setOpen(false); } });
        on(nav,'focusout',event => {
            // The pointer-activated trigger becomes inert as it folds away.
            if(event.target === dotButton && open && !event.relatedTarget) return;
            if(!nav.contains(event.relatedTarget)) setOpen(false);
        });
        on(document,'pointerdown',event => { if(!nav.contains(event.target)) setOpen(false); });
        // Native touch scrolling cancels pointer delivery; keep the tap-open trail scrollable.
        on(root,'pointercancel',cancelHover); on(window,'blur',() => setOpen(false,true));
        on(document,'visibilitychange',() => { if(document.hidden) setOpen(false,true); });
        on(list,'scroll',edges); on(media,'change',() => apply(true));
        const observer = new ResizeObserver(read); observer.observe(nav); observer.observe(measure);
        const api = {
            update(next) { if(disposed) return; const structural = ['items','separator','chevronIcon','dotsIcon','label'].some(key => key in next && JSON.stringify(next[key]) !== JSON.stringify(config[key])); config = {...config,...next}; if(structural) build(); else { root.style.width=config.width+'px'; cancelHover(); read(); } },
            getConfig() { return {...config,items:config.items.map(item => ({...item}))}; },
            reset() { setOpen(false,true); },
            inspect() { return {open,hidden,widths:[...widths],room:nav.clientWidth,moving:root.dataset.moving === 'true',positions:states.map(s => s.x),targets:states.map(s => s.target)}; },
            destroy() { if(disposed) return; disposed=true; cancelHover(); cancelAnimationFrame(raf); observer.disconnect(); listeners.forEach(off => off()); nodes.forEach(node => node.firstChild.getAnimations().forEach(a => a.cancel())); root.replaceChildren(); root.dataset.moving='false'; root.dataset.open='false'; root.style.removeProperty('width'); delete root.libraryComponent; }
        };
        root.libraryComponent=api; build(); document.fonts?.ready.then(() => { if(!disposed) read(); }); return api;
    }
    window.LibraryCollapsingBreadcrumb = {defaults,mount};
})();
