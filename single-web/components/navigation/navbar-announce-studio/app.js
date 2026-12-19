(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryNavbarAnnounce.defaults;
    const config = { ...defaults }, root = $('navbar-announce'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const rows = $('na-rows'), template = rows.firstElementChild.cloneNode(true);
    let runtime;
    // Keep the workbench open while trying the configured destinations.
    root.addEventListener('click', event => event.preventDefault());
    let codeVisible = false, delivery;
    function makeRow({ label, href }, index) {
        const row = template.cloneNode(true);
        row.querySelector('[name=na-label]').value = label;
        row.querySelector('[name=na-href]').value = href;
        row.querySelector('input[type=radio]').checked = index === config.activeIndex;
        return row;
    }
    function applyLinks() {
        config.links = Array.from(rows.children, (row, index) => {
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', '导航项 ' + (index + 1));
            row.querySelector('button').disabled = rows.children.length === 1;
            const label = row.querySelector('[name=na-label]').value.trim() || '导航项 ' + (index + 1);
            const field = row.querySelector('[name=na-href]');
            const href = LibraryNavbarAnnounce.safeHref(field.value);
            const invalid = href !== (field.value.trim() || '#');
            field.setAttribute('aria-invalid', String(invalid));
            row.querySelector('small').hidden = !invalid;
            if (row.querySelector('input[type=radio]').checked) config.activeIndex = index;
            return { label, href };
        });
        runtime = LibraryNavbarAnnounce.mount(root, { ...config, persist: !cover, theme: stage.dataset.theme });
        sync();
    }
    rows.addEventListener('input', applyLinks);
    $('na-add').addEventListener('click', () => {
        const index = rows.children.length;
        const row = makeRow({ label: '导航项 ' + (index + 1), href: '#' }, index);
        rows.append(row);
        applyLinks();
        row.querySelector('[name=na-label]').select();
    });
    rows.addEventListener('click', event => {
        const button = event.target.closest('.na-remove');
        if (!button || rows.children.length === 1) return;
        const row = button.closest('.na-row');
        const next = row.nextElementSibling || row.previousElementSibling;
        if (row.querySelector('input[type=radio]').checked) next.querySelector('input[type=radio]').checked = true;
        row.remove();
        applyLinks();
        next.querySelector('[name=na-label]').focus({ preventScroll:true });
    });
    $('restore').addEventListener('click', () => runtime.restore());
    function reset(clear = true) {
        Object.assign(config, defaults, { links: LibraryNavbarAnnounce.createLinks(), activeIndex: -1 });
        rows.replaceChildren(...config.links.map(makeRow));
        applyLinks();
        if (clear) runtime.reset();
    }
    function sync() {
        runtime.update(config);
        $('invalid-link').hidden = LibraryNavbarAnnounce.safeHref(config.announcementHref) === (config.announcementHref.trim() || '#');
        for (const key of Object.keys(defaults)) {
            $(key).value = config[key];
            if ($(key).type === 'range') {
                $(key).style.setProperty('--progress', (100 * (config[key] - Number($(key).min)) / (Number($(key).max) - Number($(key).min))) + '%');
                $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:key === 'duration' ? 'ms' : 'px' }));
            }
        }
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(defaults).forEach(key => $(key).addEventListener('input', event => {
        config[key] = event.target.type === 'range' ? Number(event.target.value) : event.target.value; sync();
    }));
    $('reset').addEventListener('click', reset);
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        runtime.update({ theme: stage.dataset.theme });
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => {
            const active = Boolean(index) === code;
            tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false));
    $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    reset(false);
    if (cover) {
        stage.dataset.coverTone = 'light';

        stage.addEventListener('pointerenter', () => root.setAttribute('data-hover',''));
        function leave() {
            root.removeAttribute('data-hover');
            runtime.reset();
        }
        stage.addEventListener('pointerleave', leave);
        stage.addEventListener('pointercancel', leave);
        stage.addEventListener('click', event => { if (!event.target.closest('button')) parent.postMessage({ type:'library:cover-open' }, location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'navbar-announce', title:'Navbar Announce · 公告导航',
            async bundle() {
                const snapshot = { ...config }, appearance = stage.dataset.theme;
                snapshot.theme = appearance;
                const [styles, effect, bytes, license, tabler, ...icons] = await Promise.all([
                    LibraryDelivery.read(new URL('navbar-announce.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.read('assets/fonts/inter-variable.woff2', true),
                    LibraryDelivery.read('assets/fonts/INTER-OFL.txt'),
                    LibraryDelivery.read('assets/icons/TABLER-LICENSE.txt'),
                    ...['31logo','dots','x-close','arrow-right'].map(name => LibraryDelivery.read('assets/icons/' + name + '.svg'))
                ]);
                const font = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(new Blob([bytes], { type: 'font/woff2' }));
                });
                const css = ['31logo','dots','x-close','arrow-right'].reduce((text, name, i) =>
                    text.replaceAll('../../../../assets/icons/' + name + '.svg', 'data:image/svg+xml,' + encodeURIComponent(icons[i])), styles);
                return {
                    html:'<header class="library-navbar-announce"></header>',
                    css:'/* Inter font license\n' + license + tabler + '\n*/\n@font-face{font-family:NavbarAnnounceInter;font-weight:100 900;src:url(' + font + ') format("woff2")}\n' + css,
                    js:effect + '\ndocument.querySelectorAll(".library-navbar-announce").forEach(root => LibraryNavbarAnnounce.mount(root, ' + JSON.stringify(snapshot).replaceAll('<', '\\u003c') + '));',
                    background:appearance === 'dark' ? '#171717' : '#fff'
                };
            },
            prompt() {
                return '制作 Navbar Announce · 公告导航。当前配置 ' + JSON.stringify({ ...config, theme:stage.dataset.theme }) +
                    '。使用原生 HTML、CSS、JS。页面顶部 header.library-navbar-announce 调用 LibraryNavbarAnnounce.mount(root, config)，支持 update、restore、reset、destroy。内嵌 Inter 可变字体及 OFL，31logo、dots、x-close、arrow-right SVG 与 Tabler MIT 许可。反色公告居中 13px，height 像素，悬停 Read more 箭头右移 2px 用时 200ms，点击关闭同步将高度和不透明度过渡到零，duration 毫秒 cubic-bezier(.16,1,.3,1)。按 announcementId 用 localStorage 记忆，存储不可用仍能收起。下方 64px 吸顶半透明导航，最大宽 1152px，13.5px 中字重，links 指定 label、href，activeIndex 从 0 开始，-1 不选中，# 不跳转。Log in 和 Sign up。容器小于 768px 改用折叠菜单，高度和透明度展开 300ms 同曲线，关闭 180ms ease-out；小于 640px 隐藏公告说明，登录移入菜单。支持触屏、键盘、Escape 回焦、外部点击和失焦关闭，减少动态时立即切换，无自动播放。';
            }
        });
    }
})();
