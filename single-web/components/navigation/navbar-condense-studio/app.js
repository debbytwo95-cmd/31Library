(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryNavbarCondense.defaults;
    const config = { ...defaults }, root = $('navbar-condense'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const rows = $('nc-rows'), template = rows.firstElementChild.cloneNode(true);
    let runtime;
    // Keep the workbench open while trying the configured destinations.
    root.addEventListener('click', event => event.preventDefault());
    let codeVisible = false, delivery;
    function makeRow({ label, href }, index) {
        const row = template.cloneNode(true);
        row.querySelector('[name=nc-label]').value = label;
        row.querySelector('[name=nc-href]').value = href;
        row.querySelector('input[type=radio]').checked = index === config.activeIndex;
        return row;
    }
    function applyLinks() {
        config.links = Array.from(rows.children, (row, index) => {
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', '导航项 ' + (index + 1));
            row.querySelector('button').disabled = rows.children.length === 1;
            const label = row.querySelector('[name=nc-label]').value.trim() || '导航项 ' + (index + 1);
            const field = row.querySelector('[name=nc-href]');
            const href = LibraryNavbarCondense.safeHref(field.value);
            const invalid = href !== (field.value.trim() || '#');
            field.setAttribute('aria-invalid', String(invalid));
            row.querySelector('small').hidden = !invalid;
            if (row.querySelector('input[type=radio]').checked) config.activeIndex = index;
            return { label, href };
        });
        runtime = LibraryNavbarCondense.mount(root, { ...config, theme: stage.dataset.theme });
        sync();
    }
    rows.addEventListener('input', applyLinks);
    $('nc-add').addEventListener('click', () => {
        const index = rows.children.length;
        const row = makeRow({ label: '导航项 ' + (index + 1), href: '#' }, index);
        rows.append(row);
        applyLinks();
        row.querySelector('[name=nc-label]').select();
    });
    rows.addEventListener('click', event => {
        const button = event.target.closest('.nc-remove');
        if (!button || rows.children.length === 1) return;
        const row = button.closest('.nc-row');
        const next = row.nextElementSibling || row.previousElementSibling;
        if (row.querySelector('input[type=radio]').checked) next.querySelector('input[type=radio]').checked = true;
        row.remove();
        applyLinks();
        next.querySelector('[name=nc-label]').focus({ preventScroll:true });
    });
    let resetScroll = false;
    function reset() {
        resetScroll = stage.hidden;
        root.parentElement.scrollTop = 0;
        Object.assign(config, defaults, { links: LibraryNavbarCondense.createLinks(), activeIndex: -1 });
        rows.replaceChildren(...config.links.map(makeRow));
        applyLinks();
    }
    function sync() {
        runtime.update(config);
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
        if (!code && resetScroll) {
            resetScroll = false;
            root.parentElement.scrollTop = 0;
            runtime.reset();
        }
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
    reset();
    if (cover) {
        stage.dataset.coverTone = 'light';

        stage.addEventListener('pointerenter', () => root.firstElementChild.setAttribute('data-compact',''));
        stage.addEventListener('pointerleave', () => runtime.reset());
        stage.addEventListener('pointercancel', () => runtime.reset());
        stage.addEventListener('click', event => { if (!event.target.closest('button')) parent.postMessage({ type:'library:cover-open' }, location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'navbar-condense', title:'Navbar Condense · 收缩导航',
            async bundle() {
                const snapshot = { ...config }, appearance = stage.dataset.theme;
                snapshot.theme = appearance;
                const [styles, effect, bytes, license, tabler, ...icons] = await Promise.all([
                    LibraryDelivery.read(new URL('navbar-condense.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.read('assets/fonts/inter-variable.woff2', true),
                    LibraryDelivery.read('assets/fonts/INTER-OFL.txt'),
                    LibraryDelivery.read('assets/icons/TABLER-LICENSE.txt'),
                    ...['31logo','dots','x-close'].map(name => LibraryDelivery.read('assets/icons/' + name + '.svg'))
                ]);
                const font = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(new Blob([bytes], { type: 'font/woff2' }));
                });
                const css = ['31logo','dots','x-close'].reduce((text, name, i) =>
                    text.replace('../../../../assets/icons/' + name + '.svg', 'data:image/svg+xml,' + encodeURIComponent(icons[i])), styles);
                return {
                    html:'<header class="library-navbar-condense"></header>',
                    css:'/* Inter font license\n' + license + tabler + '\n*/\n@font-face{font-family:NavbarCondenseInter;font-weight:100 900;src:url(' + font + ') format("woff2")}\n' + css,
                    js:effect + '\ndocument.querySelectorAll(".library-navbar-condense").forEach(root => LibraryNavbarCondense.mount(root, ' + JSON.stringify(snapshot).replaceAll('<', '\\u003c') + '));',
                    background:appearance === 'dark' ? '#171717' : '#fff'
                };
            },
            prompt() {
                return '制作 Navbar Condense · 收缩导航。当前配置 ' + JSON.stringify({ ...config, theme:stage.dataset.theme }) +
                    '。使用原生 HTML、CSS、JS，无外部运行库。将 header.library-navbar-condense 放在带滚动内容的页面顶部，调用 LibraryNavbarCondense.mount(root,config)，支持 update 调整动效及主题、reset 恢复选中、destroy 释放监听和尺寸观察。按 links 的 label 与 href 渲染链接，activeIndex 从 0 开始，-1 不选中。默认 31Library 品牌，Log in 和 Get started，# 不跳转。内嵌 Inter 可变字体与 OFL、31logo.svg、dots.svg、x-close.svg 和 Tabler MIT 许可。高度 56px，链接 13.5px 字重 500。吸附最近滚动容器或窗口顶部，超过 condenseAt px 时从最大宽 1152px 变到 width px，下移从 4 到 12px，左右内边距从 4 到 16/8px，圆角 radius px，75% 不透明背景、24px 背景模糊、细边框和阴影。低于 expandAt px 时展开，中间保持，过渡 duration 毫秒 cubic-bezier(.16,1,.3,1)。宽度小于 768px 显示更多菜单，小于 640px 收起外部登录。打开强制收缩，菜单从上方 6px 淡入落位 280ms，各项从上方 4px 依次落下，延迟 40ms 加每项 35ms，持续 300ms；关闭向上 4px 淡出 150ms。支持触屏、键盘、点外部与失焦关闭、Escape 回焦，减少动态时立即切换，不自动播放。';
            }
        });
    }
})();
