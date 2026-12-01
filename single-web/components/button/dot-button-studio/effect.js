(() => {
    'use strict';
    const defaults = Object.freeze({ label: 'Button', dotSize: 7, enterMs: 400, leaveMs: 300, lightColor: '#f2f2f2', darkColor: '#333333' });
    function mount(button, options = {}) {
        button.libraryComponent?.destroy();
        const label = button.querySelector('.library-dot-label');
        const config = { ...defaults };
        const events = [];
        let hovered = false, focused = false, pressed = false, destroyed = false;
        function listen(target, type, handler) {
            target.addEventListener(type, handler);
            events.push(() => target.removeEventListener(type, handler));
        }
        function render() { button.toggleAttribute('data-active', !button.disabled && (hovered || focused || pressed)); }
        function reset() {
            hovered = focused = pressed = false;
            button.setAttribute('data-instant', ''); render();
            // Commit the initial geometry before allowing the next real gesture.
            void button.offsetWidth;
            button.removeAttribute('data-instant');
        }
        function update(next = {}) {
            if (destroyed) return;
            Object.assign(config, next);
            config.label = String(config.label ?? defaults.label).slice(0, 80) || defaults.label;
            for (const [key, min, max] of [['dotSize', 2, 16], ['enterMs', 0, 1500], ['leaveMs', 0, 1500]]) {
                config[key] = Math.min(max, Math.max(min, Number.isFinite(Number(config[key])) ? Number(config[key]) : defaults[key]));
            }
            for (const key of ['lightColor', 'darkColor']) if (!/^#[\da-f]{6}$/i.test(config[key])) config[key] = defaults[key];
            reset(); label.textContent = config.label;
            button.style.setProperty('--dot-size', config.dotSize + 'px');
            button.style.setProperty('--dot-enter', config.enterMs + 'ms');
            button.style.setProperty('--dot-leave', config.leaveMs + 'ms');
            button.style.setProperty('--dot-light', config.lightColor);
            button.style.setProperty('--dot-dark', config.darkColor);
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
        const api = { update, reset, destroy() {
            if (destroyed) return;
            reset(); destroyed = true; events.forEach(remove => remove());
            if (button.libraryComponent === api) delete button.libraryComponent;
        } };
        update(options);
        button.libraryComponent = api;
        return api;
    }
    window.LibraryDotButton = { defaults, mount };
})();
