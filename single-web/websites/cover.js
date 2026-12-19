// Only the same-origin catalog iframe runs in preview mode.
(() => {
    if (!window.frameElement || new URLSearchParams(location.search).get('cover') !== '1') return;
    const root = document.documentElement;
    const style = document.createElement('style');
    style.textContent = `
        html, body { overflow: hidden !important; }
        html[data-preview="idle"] *, html[data-preview="idle"] *::before, html[data-preview="idle"] *::after {
            animation: none !important;
            transition: none !important;
        }
    `;
    document.head.append(style);
    root.dataset.preview = 'idle';
    const listeners = [];
    function setActive(active) {
        const state = active && !document.hidden ? 'active' : 'idle';
        if (root.dataset.preview === state) return;
        root.dataset.preview = state;
        listeners.forEach(listener => listener(state === 'active'));
    }
    window.websiteCover = {
        setActive,
        onChange(listener) {
            listeners.push(listener);
            listener(root.dataset.preview === 'active');
        }
    };
    // Let real pointer movement reach the page, but open the whole example on click.
    window.addEventListener('click', event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.frameElement.closest('a')?.click();
    }, true);
    window.addEventListener('pagehide', () => setActive(false));
    document.addEventListener('visibilitychange', () => setActive(!document.hidden && window.frameElement?.matches(':hover')));
})();
