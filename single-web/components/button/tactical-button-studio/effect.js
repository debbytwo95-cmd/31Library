(() => {
    'use strict';
    const defaults = Object.freeze({ label: 'Button', size: 'large', travel: 4, duration: 600, scrambleMs: 600, background: '#18191b', foreground: '#ffffff', cornerColor: '#b9bbc6' });
    function mount(button, options = {}) {
        button.libraryComponent?.destroy();
        const measure = button.querySelector('.library-tactical-measure');
        const text = button.querySelector('.library-tactical-text');
        const config = { ...defaults }, events = [];
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        let hovered = false, focused = false, pressed = false, active = false, frame = 0, destroyed = false;
        function fitText() {
            if (!measure.clientWidth) return;
            text.style.setProperty('--tactical-text-fit', Math.min(1, measure.clientWidth / Math.max(1, text.offsetWidth)));
        }
        const observer = new ResizeObserver(fitText);
        observer.observe(measure);
        function listen(target, type, handler) {
            target.addEventListener(type, handler);
            events.push(() => target.removeEventListener(type, handler));
        }
        function stop() { cancelAnimationFrame(frame); frame = 0; text.textContent = config.label; fitText(); button.removeAttribute('data-scrambling'); }
        function scramble() {
            stop();
            if (media.matches || !config.scrambleMs) return;
            const chars = Array.from(config.label), charset = '01#@%*+=-_/', start = performance.now();
            button.setAttribute('data-scrambling', '');
            function tick(now) {
                const progress = Math.min(1, (now - start) / config.scrambleMs);
                const reveal = Math.floor(chars.length * progress);
                text.textContent = chars.map((char, index) => index < reveal || /\s/.test(char) ? char : charset[Math.floor(Math.random() * charset.length)]).join('');
                fitText();
                if (progress < 1 && active) frame = requestAnimationFrame(tick);
                else stop();
            }
            frame = requestAnimationFrame(tick);
        }
        function render() {
            const next = !button.disabled && (hovered || focused || pressed);
            const entered = next && !active;
            active = next;
            button.toggleAttribute('data-active', active);
            if (entered) scramble();
            else if (!active) stop();
        }
        function reset() {
            hovered = focused = pressed = false;
            button.setAttribute('data-instant', ''); render(); stop();
            void button.offsetWidth;
            button.removeAttribute('data-instant');
        }
        function update(next = {}) {
            if (destroyed) return;
            Object.assign(config, next);
            config.label = String(config.label ?? defaults.label).slice(0, 80) || defaults.label;
            config.size = config.size === 'medium' ? 'medium' : 'large';
            for (const [key, min, max] of [['travel', 0, 12], ['duration', 0, 1500], ['scrambleMs', 0, 2000]]) {
                config[key] = Math.min(max, Math.max(min, Number.isFinite(Number(config[key])) ? Number(config[key]) : defaults[key]));
            }
            for (const key of ['background', 'foreground', 'cornerColor']) if (!/^#[\da-f]{6}$/i.test(config[key])) config[key] = defaults[key];
            reset(); measure.textContent = text.textContent = config.label;
            button.setAttribute('aria-label', config.label);
            button.dataset.size = config.size;
            button.style.setProperty('--tactical-travel', (config.size === 'medium' ? config.travel / 2 : config.travel) + 'px');
            button.style.setProperty('--tactical-duration', config.duration + 'ms');
            button.style.setProperty('--tactical-delay', config.duration / 6 + 'ms');
            for (const key of ['background', 'foreground', 'cornerColor']) button.style.setProperty('--tactical-' + (key === 'cornerColor' ? 'corner-color' : key), config[key]);
            fitText();
        }
        listen(button, 'pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; render(); } });
        listen(button, 'pointerleave', () => { hovered = pressed = false; render(); });
        listen(button, 'pointerdown', event => { if (event.button === 0 && !button.disabled) { pressed = true; render(); } });
        listen(window, 'pointerup', () => { pressed = false; render(); });
        listen(button, 'pointercancel', reset);
        listen(button, 'focus', () => { focused = button.matches(':focus-visible'); render(); });
        listen(button, 'blur', reset);
        listen(button, 'keydown', event => { if (['Enter', ' '].includes(event.key) && !event.repeat) { pressed = true; render(); } });
        listen(button, 'keyup', event => { if (['Enter', ' '].includes(event.key)) { pressed = false; render(); } });
        listen(window, 'blur', reset);
        listen(window, 'pagehide', reset);
        listen(document, 'visibilitychange', () => { if (document.hidden) reset(); });
        listen(media, 'change', stop);
        const api = { update, reset, destroy() {
            if (destroyed) return;
            reset(); destroyed = true; observer.disconnect(); events.forEach(remove => remove());
            if (button.libraryComponent === api) delete button.libraryComponent;
        } };
        update(options); button.libraryComponent = api;
        return api;
    }
    window.LibraryTacticalButton = { defaults, mount };
})();
