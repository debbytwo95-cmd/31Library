/* Browser-measured wrapped lines; animation starts only after explicit input. */
(() => {
    'use strict';
    const defaults = Object.freeze({ text:'Good interfaces reveal themselves one line at a time.', fontSize:32, width:13, duration:0.45, stagger:0.08 });
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const button = root.querySelector('.library-line-rise-trigger');
        const content = button.querySelector('.library-line-rise-content');
        const measure = document.createElement('span');
        measure.className = 'library-line-rise-measure';measure.setAttribute('aria-hidden','true');
        button.append(measure);
        const controller = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)');
        const on = (target, name, callback) => target.addEventListener(name, callback, { signal:controller.signal });
        let config = { ...defaults }, animations = [], generation = 0, destroyed = false, lastWidth = -1;
        function reset() {
            generation++;
            animations.forEach(animation => animation.cancel());animations = [];
            root.dataset.rising = 'false';
        }
        function layout() {
            if (destroyed || !button.getBoundingClientRect().width) return;
            reset();measure.textContent = config.text;
            const node = measure.firstChild, range = document.createRange(), lines = [];
            const segments = typeof Intl.Segmenter === 'function'
                ? [...new Intl.Segmenter(undefined,{ granularity:'grapheme' }).segment(config.text)].map(part => part.segment)
                : Array.from(config.text);
            let offset = 0, top = null, line = '';
            for (const segment of segments) {
                if (segment === '\n') {
                    lines.push(line);line = '';top = null;offset += segment.length;continue;
                }
                range.setStart(node,offset);range.setEnd(node,offset + segment.length);
                const rect = [...range.getClientRects()].find(rect => rect.height > 0);
                if (rect && top !== null && Math.abs(rect.top - top) > 1) { lines.push(line);line = ''; }
                if (rect) top = rect.top;
                line += segment;offset += segment.length;
            }
            lines.push(line);
            content.replaceChildren(...lines.map(text => {
                const mask = document.createElement('span'), inner = document.createElement('span');
                mask.className = 'library-line-rise-mask';inner.className = 'library-line-rise-line';
                inner.textContent = text;mask.append(inner);return mask;
            }));
            root.dataset.lines = String(lines.length);
        }
        function play() {
            if (destroyed) return;
            reset();
            if (media.matches || document.hidden) return;
            if (!content.children.length) layout();
            const lines = [...content.querySelectorAll('.library-line-rise-line')];
            if (!lines.length || typeof lines[0].animate !== 'function') return;
            const current = generation;
            root.dataset.rising = 'true';
            animations = lines.map((line, index) => line.animate([
                { transform:'translateY(100%)' }, { transform:'translateY(0)' }
            ], { duration:config.duration * 1000, delay:index * config.stagger * 1000, easing:'cubic-bezier(.23,1,.32,1)', fill:'both' }));
            Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(() => {
                if (!destroyed && current === generation) reset();
            });
        }
        function update(next = {}) {
            if (destroyed) return;
            reset();
            if (typeof next.text === 'string' && next.text.trim()) config.text = next.text.slice(0,400);
            for (const [key, min, max] of [['fontSize',16,72],['width',6,24],['duration',0.1,2],['stagger',0,0.5]]) {
                if (next[key] !== undefined && Number.isFinite(Number(next[key]))) config[key] = Math.max(min, Math.min(max, Number(next[key])));
            }
            root.style.setProperty('--line-rise-size',config.fontSize + 'px');
            root.style.setProperty('--line-rise-width',config.width + 'em');
            button.setAttribute('aria-label',config.text + '，重新播放逐行上升');
            layout();
        }
        on(root,'pointerenter',event => { if (event.isTrusted && event.pointerType !== 'touch') play(); });
        on(button,'click',event => { if (event.isTrusted) play(); });
        on(root,'pointerleave',reset);on(root,'pointercancel',reset);on(button,'blur',reset);
        on(window,'blur',reset);on(window,'pagehide',reset);
        on(document,'visibilitychange',() => { if (document.hidden) reset(); });
        on(media,'change',reset);
        const observer = new ResizeObserver(() => {
            const width = button.getBoundingClientRect().width;
            if (width !== lastWidth) { lastWidth = width;layout(); }
        });
        observer.observe(button);
        document.fonts?.ready.then(() => { if (!destroyed) layout(); });
        on(document.fonts,'loadingdone',layout);
        update(options);
        const runtime = { play, reset, update, destroy() {
            if (destroyed) return;
            reset();destroyed = true;controller.abort();observer.disconnect();measure.remove();
            content.textContent = config.text;
            if (root.libraryComponent === runtime) delete root.libraryComponent;
        } };
        root.libraryComponent = runtime;
        return runtime;
    }
    window.LibraryLineRise = { defaults, mount };
})();
