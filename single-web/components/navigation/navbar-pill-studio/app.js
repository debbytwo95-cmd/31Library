(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryNavbarPill.defaults;
    const config = { ...defaults }, root = $('navbar-pill'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const rows = $('np-rows'), template = rows.firstElementChild.cloneNode(true);
    let runtime;
    // Keep the workbench open while trying the configured destinations.
    root.addEventListener('click', event => event.preventDefault());
    let codeVisible = false, delivery;
    function makeRow({ label, href }, index) {
        const row = template.cloneNode(true);
        row.querySelector('[name=np-label]').value = label;
        row.querySelector('[name=np-href]').value = href;
        row.querySelector('input[type=radio]').checked = index === config.activeIndex;
        return row;
    }
    function applyLinks() {
        config.links = Array.from(rows.children, (row, index) => {
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', '导航项 ' + (index + 1));
            row.querySelector('button').disabled = rows.children.length === 1;
            const label = row.querySelector('[name=np-label]').value.trim() || '导航项 ' + (index + 1);
            const field = row.querySelector('[name=np-href]');
            const href = LibraryNavbarPill.safeHref(field.value);
            const invalid = href !== (field.value.trim() || '#');
            field.setAttribute('aria-invalid', String(invalid));
            row.querySelector('small').hidden = !invalid;
            if (row.querySelector('input[type=radio]').checked) config.activeIndex = index;
            return { label, href };
        });
        runtime = LibraryNavbarPill.mount(root, { ...config, theme: stage.dataset.theme });
        sync();
    }
    rows.addEventListener('input', applyLinks);
    $('np-add').addEventListener('click', () => {
        const index = rows.children.length;
        const row = makeRow({ label: '导航项 ' + (index + 1), href: '#' }, index);
        rows.append(row);
        applyLinks();
        row.querySelector('[name=np-label]').select();
    });
    rows.addEventListener('click', event => {
        const button = event.target.closest('.np-remove');
        if (!button || rows.children.length === 1) return;
        const row = button.closest('.np-row');
        const next = row.nextElementSibling || row.previousElementSibling;
        if (row.querySelector('input[type=radio]').checked) next.querySelector('input[type=radio]').checked = true;
        row.remove();
        applyLinks();
        next.querySelector('[name=np-label]').focus({ preventScroll:true });
    });
    function reset() {
        Object.assign(config, defaults, { links: LibraryNavbarPill.createLinks(), activeIndex: 0 });
        rows.replaceChildren(...config.links.map(makeRow));
        applyLinks();
    }
    function sync() {
        runtime.update(config);
        for (const key of Object.keys(defaults)) {
            $(key).value = config[key];
            if ($(key).type === 'range') {
                $(key).style.setProperty('--progress', (100 * (config[key] - Number($(key).min)) / (Number($(key).max) - Number($(key).min))) + '%');
                $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:['size','padding'].includes(key) ? 'px' : '' }));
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
    reset();
    if (cover) {
        stage.dataset.coverTone = 'light';

        stage.addEventListener('pointerleave', () => runtime.reset());
        stage.addEventListener('pointercancel', () => runtime.reset());
        stage.addEventListener('click', event => { if (!event.target.closest('button')) parent.postMessage({ type:'library:cover-open' }, location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'navbar-pill', title:'Navbar Pill · 胶囊导航',
            async bundle() {
                const snapshot = { ...config }, appearance = stage.dataset.theme;
                snapshot.theme = appearance;
                const [styles, effect, bytes, license] = await Promise.all([
                    LibraryDelivery.read(new URL('navbar-pill.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.read('assets/fonts/inter-variable.woff2', true),
                    LibraryDelivery.read('assets/fonts/INTER-OFL.txt')
                ]);
                const font = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(new Blob([bytes], { type: 'font/woff2' }));
                });
                return {
                    html:'<header class="library-navbar-pill"></header>',
                    css:'/* Inter font license\n' + license + '\n*/\n@font-face{font-family:NavbarPillInter;font-weight:100 900;src:url(' + font + ') format("woff2")}\n' + styles,
                    js:effect + '\ndocument.querySelectorAll(".library-navbar-pill").forEach(root => LibraryNavbarPill.mount(root, ' + JSON.stringify(snapshot) + '));',
                    background:appearance === 'dark' ? '#171717' : '#fff'
                };
            },
            prompt() {
                return '制作 Navbar Pill · 胶囊导航。当前配置 ' + JSON.stringify({ ...config, theme:stage.dataset.theme }) +
                    '。使用独立 HTML、CSS 和 JS，无运行库依赖。顶部吸附的 header 内居中放置 nav，1px 边框，4px 内边距，全圆角，浅色灰底白胶囊，深色黑底半透明白胶囊，带顶部内高光与轻阴影。严格按当前 links 顺序显示文字和链接，默认选中 activeIndex 对应项（从 0 开始，地址重复时也按下标区分）。内嵌 Inter 可变字体与 OFL 许可，字重 500，size 为字号 px，行高 1.5，垂直 8px，padding 为水平内边距 px，窄屏按 14/24 缩小并允许横滑。单个绝对定位胶囊同时追踪链接横坐标和宽度，单位质量弹簧，stiffness 刚度、damping 阻尼，改向保留速度，静止停帧，文字颜色过渡 300ms。悬停和键盘聚焦仅预览，移出、取消和失焦回到选中项，点击、触屏或 Enter 更新 aria-current，# 不跳转。减少动态时立即定位，无自动演示。LibraryNavbarPill.mount(root,config) 接入 header.library-navbar-pill，用 links 数组配置 label 和 href，仅允许相对路径、锚点、HTTP(S)、mailto 和 tel，空地址或无效地址使用 #。支持多实例、update、reset 和 destroy，卸载时释放监听、ResizeObserver 和动画帧。';
            }
        });
    }
})();
