(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryResearchSidebar.defaults;
    const config = { ...defaults }, root = $('research-sidebar'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryResearchSidebar.mount(root, config);
    let codeVisible = false, delivery;
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        root.dataset.theme = stage.dataset.theme;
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
    if (cover) {
        stage.dataset.coverTone = 'light';

        stage.addEventListener('pointerleave', () => runtime.reset());
        stage.addEventListener('pointercancel', () => runtime.reset());
        stage.addEventListener('click', event => { if (!event.target.closest('button')) parent.postMessage({ type:'library:cover-open' }, location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'research-sidebar', title:'Research Sidebar · 研究侧边栏',
            async bundle() {
                const snapshot = { ...config }, appearance = stage.dataset.theme;
                snapshot.theme = appearance;
                async function embed(path) {
                    const bytes = await LibraryDelivery.read('assets/' + path, true);
                    const type = path.endsWith('.jpg') ? 'image/jpeg' : path.endsWith('.svg') ? 'image/svg+xml' : 'font/woff2';
                    return new Promise((resolve,reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result);
                        reader.onerror = reject;
                        reader.readAsDataURL(new Blob([bytes], {type}));
                    });
                }
                const [styles,effect,font,license,files] = await Promise.all([
                    LibraryDelivery.read(new URL('research-sidebar.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),
                    embed('fonts/inter-variable.woff2'),
                    LibraryDelivery.read('assets/fonts/INTER-OFL.txt'),
                    Promise.all(Object.entries(LibraryResearchSidebar.assets)
                        .map(async ([key,path]) => [key,await embed(path)]))
                ]);
                snapshot.files = Object.fromEntries(files);
                return {
                    html:'<aside class="rs" aria-label="Research"></aside>',
                    css:'/* Inter font license\n' + license + '\n*/\n@font-face{font-family:ResearchSidebarInter;font-weight:100 900;src:url(' + font + ') format("woff2")}\n' + styles,
                    js:effect + '\ndocument.querySelectorAll(".rs").forEach(root => LibraryResearchSidebar.mount(root,' + JSON.stringify(snapshot) + '));',
                    background:appearance === 'dark' ? '#161616' : '#efefed'
                };
            },
            prompt() {
                return '制作 Research Sidebar · 研究侧边栏，属于区块 / 侧边栏。当前配置 ' + JSON.stringify({...config, theme:stage.dataset.theme}) +
                    '。使用独立 HTML、CSS 和 JavaScript，Inter 14px 500，浅色背景 #faf9f6，左侧圆角。顶部 Logoipsum 与搜索、收起按钮，中部可滚动，包含 New research、Library、Notebooks、Web monitor、Climate policy 三项树形目录与三条历史。底部固定模型菜单、Deep research 开关、42 sources 多选列表和 Helen Park 工作区菜单。点击不跳转，支持搜索、目录高度过渡、箭头旋转、弹层淡入、外部点击和 Esc 关闭，尊重减少动态效果。width、radius、spacing 用 px，duration 用 ms。品牌来自 assets/logo，模型、X 和 Drive 的 SVG 来自 SVGL，Zotero 使用官方红色 Z，头像来自 assets/images。工具图标来自用户提供的 Figma 图标页，内嵌字体许可和公共资源清单 ' + JSON.stringify(LibraryResearchSidebar.assets);
            }
        });
    }
})();
