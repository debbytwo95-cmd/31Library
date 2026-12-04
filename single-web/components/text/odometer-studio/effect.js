/* Odometer, adapted from the user-supplied DesignBookmark reference.
 * Per-digit springs, shallow drums, velocity blur and folding column widths. */
(() => {
    'use strict';
    const defaults = { startValue:48210, step:128, prefix:'$', group:true, fontSize:32, stiffness:280, damping:22, stagger:70, blur:1 };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mod = v => ((v % 10) + 10) % 10;
    const spring = x => ({ x, t:x, v:0 });
    const integrate = (s, dt, k, c) => { s.v += (-k * (s.x - s.t) - c * s.v) * dt; s.x += s.v * dt; };
    let uid = 0;
    function normalize(options) {
        const p = { ...defaults, ...options };
        for (const [key, lo, hi] of [['startValue',0,999999],['step',1,999999],['fontSize',20,96],['stiffness',100,700],['damping',12,50],['stagger',0,180],['blur',0,2]]) {
            p[key] = clamp(Number.isFinite(Number(p[key])) ? Number(p[key]) : defaults[key], lo, hi);
        }
        p.startValue = Math.round(p.startValue); p.step = Math.round(p.step);
        p.prefix = String(p.prefix).slice(0, 6); p.group = Boolean(p.group);
        return p;
    }
    function mount(root, options = {}) {
        let config = normalize(options), value = config.startValue, raf = 0, last = 0, elapsed = 0, destroyed = false;
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const ns = 'http://www.w3.org/2000/svg';
        const svgNode = tag => document.createElementNS(ns, tag);
        const span = (className, text = '') => Object.assign(document.createElement('span'), { className, textContent:text });
        const button = document.createElement('button'); button.type = 'button'; button.className = 'library-odometer-value';
        const track = span('library-odometer-track'); track.setAttribute('aria-hidden', 'true');
        const prefix = span('library-odometer-prefix'); track.append(prefix);
        const probe = span('library-odometer-probe', '0'), comma = span('library-odometer-probe', ',');
        const status = span('library-odometer-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
        const svg = svgNode('svg'), defs = svgNode('defs'); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('library-odometer-filters'); svg.append(defs);
        let height = 32, digitWidth = 20, sepWidth = 8;
        const columns = [];
        for (let c = 5; c >= 0; c--) {
            const el = span('library-odometer-column');
            const nodes = Array.from({ length:4 }, () => span('library-odometer-digit')); el.append(...nodes); track.append(el);
            const filter = svgNode('filter'), blur = svgNode('feGaussianBlur');
            filter.id = 'library-odo-blur-' + uid++; filter.setAttribute('x','-20%'); filter.setAttribute('y','-60%'); filter.setAttribute('width','140%'); filter.setAttribute('height','220%');
            blur.setAttribute('stdDeviation', '0 0'); filter.append(blur); defs.append(filter);
            const col = { c, p:10 ** c, el, nodes, blur, filter, s:spring(0), w:spring(0), pending:null };
            if (c > 0 && c % 3 === 0) { col.sep = span('library-odometer-separator', ','); track.append(col.sep); }
            columns[c] = col;
        }
        track.append(probe, comma); button.append(track); root.replaceChildren(button, status, svg);
        function measure() {
            if (destroyed) return;
            const available = root.parentElement?.clientWidth || 360;
            root.style.setProperty('--odo-font-size', Math.min(config.fontSize, Math.max(16, (available - 24) / (4.8 + config.prefix.length * .7))) + 'px');
            height = probe.getBoundingClientRect().height || config.fontSize;
            digitWidth = probe.getBoundingClientRect().width || height * .64;
            sepWidth = comma.getBoundingClientRect().width || height * .25;
            render();
        }
        function target(col, t, instant) {
            const s = col.s, d = t - s.x;
            if (instant) { s.x = t; s.v = 0; }
            else if (Math.abs(d) > 25 && (col.c === 0 || s.x >= 1)) s.x += Math.trunc((d - Math.sign(d) * 15) / 10) * 10;
            s.t = t; col.w.t = col.c === 0 || t > 0 ? 1 : 0;
            if (instant) { col.w.x = col.w.t; col.w.v = 0; }
        }
        function render() {
            columns.forEach(col => {
                const x = col.s.x, base = Math.floor(x), radius = height * .9;
                col.nodes.forEach((node, k) => {
                    const i = base - 1 + k;
                    node.textContent = i < 0 || i * col.p > 999999 || (col.c > 0 && i === 0) ? '' : String(mod(i));
                    const angle = clamp((i - x) * height / radius, -1.5, 1.5), cosine = Math.cos(angle);
                    node.style.transform = `translate3d(-50%,${(radius * Math.sin(angle)).toFixed(2)}px,0) scaleY(${cosine.toFixed(3)})`;
                    node.style.opacity = (cosine ** 3).toFixed(3);
                });
                const w = Math.max(0, col.w.x), opacity = clamp(w * 1.5 - .2, 0, 1), speed = Math.abs(col.s.v) * height;
                col.el.style.width = w * digitWidth + 'px'; col.el.style.opacity = opacity;
                if (col.sep) { col.sep.style.width = config.group ? w * sepWidth + 'px' : '0px'; col.sep.style.opacity = opacity; }
                const b = media.matches ? 0 : Math.round(Math.min(speed * .0032 * config.blur, height * .16) * 4) / 4;
                col.blur.setAttribute('stdDeviation', `0 ${b}`); col.el.style.filter = b < .25 ? 'none' : `url(#${col.filter.id})`;
                col.el.style.transform = `scale(${.45 + .55 * Math.min(w, 1)},${1 + (media.matches ? 0 : Math.min(speed * .00005 * config.blur, .16))})`;
            });
        }
        function settle() {
            cancelAnimationFrame(raf); raf = 0;
            columns.forEach(col => { col.pending = null; target(col, Math.floor(value / col.p), true); });
            root.dataset.state = 'idle'; render();
        }
        function frame(now) {
            raf = 0;
            if (destroyed) return;
            const dt = Math.min((now - last) / 1000, 1 / 30); last = now; elapsed += dt;
            columns.forEach(col => { if (col.pending !== null && elapsed >= col.pending) { col.pending = null; target(col, Math.floor(value / col.p), false); } });
            for (let n = 0; n < 4; n++) columns.forEach(col => { integrate(col.s, dt / 4, config.stiffness, config.damping); integrate(col.w, dt / 4, 380, 22); });
            render();
            const moving = columns.some(col => col.pending !== null || [col.s,col.w].some(s => Math.abs(s.x - s.t) > .0001 || Math.abs(s.v) > .001));
            if (moving) raf = requestAnimationFrame(frame); else settle();
        }
        function set(next, instant = false) {
            if (destroyed || !Number.isFinite(Number(next))) return;
            value = clamp(Math.round(Number(next)), 0, 999999);
            const formatted = config.prefix + (config.group ? value.toLocaleString('en-US') : value);
            root.dataset.value = String(value); button.setAttribute('aria-label', formatted + '，增加 ' + config.step); status.textContent = formatted;
            if (instant || media.matches) { settle(); return; }
            elapsed = 0;
            columns.forEach(col => { col.pending = col.c * config.stagger / 1000; if (!col.pending) { col.pending = null; target(col, Math.floor(value / col.p), false); } });
            root.dataset.state = 'moving';
            if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
        }
        function next() { set(value + config.step > 999999 ? config.startValue : value + config.step); }
        function update(options) { config = normalize({ ...config, ...options }); prefix.textContent = config.prefix; measure(); set(config.startValue, true); }
        function onMedia() { if (media.matches) settle(); }
        function onVisibility() { if (document.hidden) settle(); }
        button.addEventListener('click', next); button.addEventListener('pointercancel', settle);
        window.addEventListener('blur', settle); document.addEventListener('visibilitychange', onVisibility); media.addEventListener('change', onMedia);
        const observer = new ResizeObserver(measure); if (root.parentElement) observer.observe(root.parentElement);
        update(config); document.fonts?.ready.then(measure);
        return {
            set, next, update, reset:() => set(config.startValue, true), finish:settle,
            get value() { return value; },
            destroy() {
                if (destroyed) return;
                destroyed = true; cancelAnimationFrame(raf); observer.disconnect();
                button.removeEventListener('click', next); button.removeEventListener('pointercancel', settle);
                window.removeEventListener('blur', settle); document.removeEventListener('visibilitychange', onVisibility); media.removeEventListener('change', onMedia);
                root.replaceChildren(); root.removeAttribute('data-state'); root.removeAttribute('data-value');
            }
        };
    }
    window.LibraryOdometer = { mount, defaults };
})();
