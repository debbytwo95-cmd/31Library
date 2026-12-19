// Motion reference https://prestigeui.com/components/navbar-condense
(() => {
    const defaults = Object.freeze({ condenseAt:40, expandAt:8, width:760, duration:500, radius:16 });
    const createLinks = () => ['Product','Customers','Changelog','Pricing'].map(label => ({ label, href:'#' + label.toLowerCase() }));
    function safeHref(value) {
        const href = value?.trim() || '#';
        try {
            if (['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(href, 'https://example.invalid/').protocol)) return href;
        } catch { /* Incomplete address */ }
        return '#';
    }

    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const config = { ...defaults, ...options };
        const links = config.links?.length ? config.links : createLinks();
        const controller = new AbortController();
        const listen = (node, type, fn) => node.addEventListener(type, fn, { signal:controller.signal });
        let source = root.parentElement;
        while (source && source !== document.body && !/auto|scroll|overlay/.test(getComputedStyle(source).overflowY)) {
            source = source.parentElement;
        }
        if (!source || source === document.body) source = window;
        root.innerHTML = `<div class="nc-bar">
            <a class="nc-brand" href="#"><span></span></a>
            <nav aria-label="Main"></nav>
            <div class="nc-actions">
                <a class="nc-login">Log in</a><a class="nc-cta"></a>
                <button type="button"></button>
            </div>
            <div class="nc-panel"><nav aria-label="Mobile"></nav><a class="nc-login">Log in</a></div>
        </div>`;
        const bar = root.firstElementChild, toggle = root.querySelector('button'), panel = root.querySelector('.nc-panel');
        panel.id = 'nc-' + Math.random().toString(36).slice(2);
        toggle.setAttribute('aria-controls', panel.id);
        root.querySelector('.nc-brand span').textContent = config.brand || '31Library';
        root.querySelector('.nc-brand').setAttribute('aria-label', config.brand || '31Library');
        const cta = root.querySelector('.nc-cta');
        cta.textContent = config.ctaLabel || 'Get started';
        cta.href = safeHref(config.ctaHref);
        root.querySelectorAll('.nc-login').forEach(a => a.href = safeHref(config.signInHref));
        for (const nav of root.querySelectorAll('nav')) {
            links.forEach(({ label, href }, index) => {
                const a = document.createElement('a');
                a.href = safeHref(href);
                a.textContent = label;
                a.dataset.index = index;
                a.style.setProperty('--delay', 40 + index * 35 + 'ms');
                nav.append(a);
            });
        }
        let condensed = false, open = false;
        function select(index) {
            root.querySelectorAll('[data-index]').forEach(a => {
                if (+a.dataset.index === index) a.setAttribute('aria-current','page');
                else a.removeAttribute('aria-current');
            });
        }
        function paint() {
            bar.toggleAttribute('data-compact', condensed || open);
        }
        function scroll() {
            const y = source === window ? window.scrollY : source.scrollTop;
            if (y > config.condenseAt) condensed = true;
            else if (y < config.expandAt) condensed = false;
            paint();
        }
        function menu(value) {
            open = value;
            panel.inert = !open;
            panel.toggleAttribute('data-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
            paint();
        }
        function update(values) {
            Object.assign(config, values);
            root.dataset.appearance = config.theme || 'light';
            bar.style.setProperty('--compact-width', config.width + 'px');
            bar.style.setProperty('--radius', config.radius + 'px');
            bar.style.setProperty('--duration', config.duration + 'ms');
            scroll();
        }
        function reset() {
            select(config.activeIndex ?? links.findIndex(link => link.href === config.activeHref));
            menu(false);
            condensed = false;
            scroll();
        }
        listen(source,'scroll',scroll);
        listen(toggle,'click',() => menu(!open));
        listen(root,'click',event => {
            const a = event.target.closest('a');
            if (!a) return;
            if (a.getAttribute('href') === '#') event.preventDefault();
            if (a.hasAttribute('data-index')) select(+a.dataset.index);
            if (panel.contains(a)) toggle.focus({preventScroll:true});
            menu(false);
        });
        listen(document,'pointerdown',event => {
            if (open && !panel.contains(event.target) && !toggle.contains(event.target)) menu(false);
        });
        listen(document,'keydown',event => {
            if (open && event.key === 'Escape') {
                menu(false);
                toggle.focus({preventScroll:true});
            }
        });
        listen(root,'focusout',event => {
            if (open && !root.contains(event.relatedTarget)) menu(false);
        });
        listen(window,'blur',() => menu(false));
        listen(toggle,'pointercancel',() => menu(false));
        const observer = new ResizeObserver(() => {
            if (open && !toggle.offsetWidth) menu(false);
        });
        observer.observe(root);
        update({});
        reset();
        return root.libraryComponent = {
            update, reset,
            destroy() {
                controller.abort();
                observer.disconnect();
                if (root.libraryComponent !== this) return;
                root.replaceChildren();
                delete root.libraryComponent;
            }
        };
    }
    window.LibraryNavbarCondense = { defaults, mount, createLinks, safeHref };
})();
