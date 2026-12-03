/* Soft-edge text reveal. No scheduled work until an explicit interaction. */
(() => {
    'use strict';
    const defaults = Object.freeze({ text:'Revealed with a soft edge', fontSize:32, duration:0.9, softness:30 });
    // Invert the x coordinate of cubic-bezier(.42, 0, .58, 1), matching easeInOut.
    function ease(progress) {
        let low = 0, high = 1;
        for (let i = 0; i < 16; i++) {
            const t = (low + high) / 2, inverse = 1 - t;
            const x = 3 * inverse * inverse * t * .42 + 3 * inverse * t * t * .58 + t * t * t;
            if (x < progress) low = t;else high = t;
        }
        const t = (low + high) / 2;
        return 3 * (1 - t) * t * t + t * t * t;
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const button = root.querySelector('.library-fade-left-to-right-trigger');
        const text = button.querySelector('.library-fade-left-to-right-text');
        const controller = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)');
        const on = (target, name, callback) => target.addEventListener(name, callback, { signal:controller.signal });
        let config = { ...defaults }, frame = 0, started = 0, playing = false, destroyed = false;
        function reset() {
            cancelAnimationFrame(frame);frame = 0;playing = false;
            text.style.maskImage = text.style.webkitMaskImage = '';
            root.dataset.revealing = 'false';
        }
        function paint(edge) {
            const mask = `linear-gradient(90deg, black ${edge}%, transparent calc(${edge}% + ${config.softness}%))`;
            text.style.maskImage = text.style.webkitMaskImage = mask;
        }
        function tick(now) {
            frame = 0;
            if (!playing || destroyed) return;
            const progress = Math.max(0, Math.min(1, (now - started) / (config.duration * 1000)));
            if (progress >= 1) { reset();return; }
            paint(-config.softness + (100 + config.softness) * ease(progress));
            frame = requestAnimationFrame(tick);
        }
        function play() {
            if (destroyed) return;
            reset();
            if (media.matches || document.hidden) return;
            playing = true;root.dataset.revealing = 'true';
            started = performance.now();paint(-config.softness);
            frame = requestAnimationFrame(tick);
        }
        function update(next = {}) {
            if (destroyed) return;
            reset();
            if (typeof next.text === 'string' && next.text.trim()) config.text = next.text.slice(0,160);
            for (const [key, min, max] of [['fontSize',16,72],['duration',0.1,5],['softness',0,100]]) {
                if (next[key] !== undefined && Number.isFinite(Number(next[key]))) config[key] = Math.max(min, Math.min(max, Number(next[key])));
            }
            text.textContent = config.text;
            button.setAttribute('aria-label', config.text + '，重新显现文字');
            root.style.setProperty('--fade-left-to-right-size', config.fontSize + 'px');
        }
        on(root, 'pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') play(); });
        on(button, 'click', event => { if (event.isTrusted) play(); });
        on(root, 'pointerleave', reset);
        on(root, 'pointercancel', reset);
        on(button, 'blur', reset);
        on(window, 'blur', reset);
        on(window, 'pagehide', reset);
        on(document, 'visibilitychange', () => { if (document.hidden) reset(); });
        on(media, 'change', reset);
        update(options);
        const runtime = { play, reset, update, destroy() {
            if (destroyed) return;
            reset();destroyed = true;controller.abort();
            if (root.libraryComponent === runtime) delete root.libraryComponent;
        } };
        root.libraryComponent = runtime;
        return runtime;
    }
    window.LibraryFadeLeftToRight = { defaults, mount };
})();
