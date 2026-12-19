// Motion reference https://prestigeui.com/components/navbar-announce
(() => {
    const defaults = Object.freeze({
        announcement:'31Library 3.0 is here.', description:'Eight new navbars, a faster CLI and live previews.',
        announcementHref:'#', announcementId:'launch-3', brand:'31Library', height:40, duration:320
    });
    const createLinks = () => ['Product','Pricing','Docs','Blog'].map(label => ({ label, href:'#' + label.toLowerCase() }));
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
        root.innerHTML = `<div class="na-notice" role="region" aria-label="公告">
            <div><a><span><b></b><span></span></span><u>Read more</u></a>
            <button type="button" aria-label="关闭公告"></button></div>
        </div><div class="na-bar">
            <a class="na-brand" href="#"><span></span></a>
            <nav aria-label="Main"></nav>
            <div class="na-actions">
                <a class="na-login">Log in</a><a class="na-cta"></a>
                <button type="button"></button>
            </div>
        </div>
        <div class="na-panel">
            <div><nav aria-label="Mobile"></nav><a class="na-login">Log in</a></div>
        </div>`;
        const notice = root.firstElementChild, toggle = root.querySelector('.na-actions button'), panel = root.querySelector('.na-panel');
        panel.id = 'na-' + Math.random().toString(36).slice(2);
        toggle.setAttribute('aria-controls', panel.id);
        const cta = root.querySelector('.na-cta');
        cta.textContent = config.ctaLabel || 'Sign up';
        cta.href = safeHref(config.ctaHref);
        root.querySelectorAll('.na-login').forEach(a => a.href = safeHref(config.signInHref));
        for (const nav of root.querySelectorAll('nav')) {
            links.forEach(({ label, href }, index) => {
                const a = document.createElement('a');
                a.href = safeHref(href);
                a.textContent = label;
                a.dataset.index = index;
                nav.append(a);
            });
        }
        let open = false, key;
        function select(index) {
            root.querySelectorAll('[data-index]').forEach(a => {
                if (+a.dataset.index === index) a.setAttribute('aria-current','page');
                else a.removeAttribute('aria-current');
            });
        }
        function hide(value) {
            notice.inert = value;
            notice.toggleAttribute('data-dismissed', value);
        }
        function read() {
            try { return config.persist !== false && localStorage.getItem(key) === '1'; }
            catch { return false; }
        }
        function dismiss(value) {
            hide(value);
            if (config.persist === false) return;
            try {
                if (value) localStorage.setItem(key, '1');
                else localStorage.removeItem(key);
            } catch { /* Storage may be unavailable. */ }
        }
        function restore() { dismiss(false); }
        listen(notice.querySelector('button'),'click',() => {
            root.querySelector('.na-brand').focus({preventScroll:true});
            dismiss(true);
        });
        listen(window,'storage',event => {
            if (config.persist !== false && (event.key === key || event.key === null)) hide(read());
        });
        function menu(value) {
            open = value;
            panel.inert = !open;
            panel.toggleAttribute('data-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
        }
        function update(values) {
            Object.assign(config, values);
            root.dataset.appearance = config.theme || 'light';
            root.style.setProperty('--na-offset', config.height + 'px');
            notice.style.setProperty('--height', config.height + 'px');
            notice.style.setProperty('--duration', config.duration + 'ms');
            notice.querySelector('a').href = safeHref(config.announcementHref);
            notice.querySelector('b').textContent = config.announcement;
            notice.querySelector('span span').textContent = ' ' + config.description;
            root.querySelector('.na-brand span').textContent = config.brand || defaults.brand;
            root.querySelector('.na-brand').setAttribute('aria-label', config.brand || defaults.brand);
            const next = '31library:navbar-announce:' + (config.announcementId || defaults.announcementId);
            if (next !== key) {
                key = next;
                hide(read());
            }
        }
        function reset() {
            select(config.activeIndex ?? -1);
            menu(false);
            restore();
        }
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
        menu(false);
        select(config.activeIndex ?? -1);
        return root.libraryComponent = {
            update, reset, restore,
            destroy() {
                controller.abort();
                observer.disconnect();
                if (root.libraryComponent !== this) return;
                root.style.removeProperty('--na-offset');
                delete root.dataset.appearance;
                root.replaceChildren();
                delete root.libraryComponent;
            }
        };
    }
    window.LibraryNavbarAnnounce = { defaults, mount, createLinks, safeHref };
})();
