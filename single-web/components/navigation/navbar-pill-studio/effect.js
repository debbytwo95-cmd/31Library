// Interaction reference: https://prestigeui.com/components/navbar-pill
(() => {
    const defaults = Object.freeze({ stiffness: 300, damping: 32, padding: 24, size: 13 });
    const sample = ['Home', 'About', 'Company', 'Contact'].map(label => ({ label, href: '#' }));

    function safeHref(value) {
        const href = value?.trim() || '#';
        try {
            const { protocol } = new URL(href, 'https://example.invalid/');
            if (['http:', 'https:', 'mailto:', 'tel:'].includes(protocol)) return href;
        } catch { /* Incomplete address while editing. */ }
        return '#';
    }

    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const config = { ...defaults, ...options };
        const links = options.links?.length ? options.links : sample;
        const initial = Number.isInteger(options.activeIndex) && links[options.activeIndex]
            ? options.activeIndex : Math.max(0, links.findIndex(link => link.href === options.activeHref));
        const controller = new AbortController();
        const listen = (node, name, fn) => node.addEventListener(name, fn, { signal: controller.signal });
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const nav = document.createElement('nav');
        nav.setAttribute('aria-label', options.label || '主导航');
        const pill = document.createElement('span');
        pill.setAttribute('aria-hidden', 'true');
        nav.append(pill);
        let active = initial, visual = initial, frame = 0, last = 0;
        const axes = [0, 1].map(() => ({ value: 0, target: 0, velocity: 0 }));

        function paint() {
            pill.style.transform = 'translateX(' + axes[0].value + 'px)';
            pill.style.width = axes[1].value + 'px';
        }
        function settle() {
            cancelAnimationFrame(frame);
            frame = 0;
            for (const axis of axes) {
                axis.value = axis.target;
                axis.velocity = 0;
            }
            paint();
        }
        function tick(time) {
            // Integrate a unit-mass spring in small steps, retaining velocity on retarget.
            let dt = Math.max(0, Math.min(64, time - last)) / 1000;
            last = time;
            while (dt > 0) {
                const h = Math.min(dt, 1 / 480);
                for (const a of axes) {
                    a.velocity += (config.stiffness * (a.target - a.value) - config.damping * a.velocity) * h;
                    a.value += a.velocity * h;
                }
                dt -= h;
            }
            if (axes.every(a => Math.abs(a.target - a.value) < .05 && Math.abs(a.velocity) < .5)) return settle();
            paint();
            frame = requestAnimationFrame(tick);
        }
        function show(index, instant = false) {
            visual = index;
            items.forEach((item, i) => {
                item.toggleAttribute('data-highlight', i === visual);
                if (i === active) item.setAttribute('aria-current', 'page');
                else item.removeAttribute('aria-current');
            });
            const target = items[visual];
            axes[0].target = target.offsetLeft;
            axes[1].target = target.offsetWidth;
            if (instant || reduced.matches) return settle();
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }
        const items = links.map(({ label, href }, index) => {
            const a = document.createElement('a');
            a.textContent = label;
            a.href = safeHref(href);
            listen(a, 'pointerenter', e => { if (e.pointerType !== 'touch') show(index); });
            listen(a, 'focus', () => show(index));
            listen(a, 'blur', () => show(active));
            listen(a, 'click', e => {
                if (a.getAttribute('href') === '#') e.preventDefault();
                active = index;
                show(active);
            });
            nav.append(a);
            return a;
        });
        root.replaceChildren(nav);
        const restore = () => show(active);
        listen(nav, 'pointerleave', restore);
        listen(nav, 'pointercancel', restore);
        listen(window, 'blur', restore);
        listen(reduced, 'change', settle);
        function layout() {
            show(visual, true);
            const current = items[visual];
            if (current.offsetLeft < nav.scrollLeft || current.offsetLeft + current.offsetWidth > nav.scrollLeft + nav.clientWidth) {
                nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
            }
        }
        const observer = new ResizeObserver(layout);
        observer.observe(nav);
        items.forEach(item => observer.observe(item));

        function update(values) {
            Object.assign(config, values);
            root.style.setProperty('--np-size', config.size + 'px');
            root.style.setProperty('--np-pad', config.padding + 'px');
            root.dataset.appearance = config.theme || 'light';
            layout();
        }
        function reset() {
            active = initial;
            nav.scrollLeft = 0;
            visual = active;
            layout();
        }
        function destroy() {
            controller.abort();
            observer.disconnect();
            cancelAnimationFrame(frame);
            nav.remove();
            if (root.libraryComponent === api) {
                delete root.libraryComponent;
                delete root.dataset.appearance;
                root.style.removeProperty('--np-size');
                root.style.removeProperty('--np-pad');
            }
        }
        const api = { update, reset, destroy };
        root.libraryComponent = api;
        update(config);
        return api;
    }
    window.LibraryNavbarPill = { mount, defaults, safeHref, createLinks: () => sample.map(link => ({ ...link })) };
})();
