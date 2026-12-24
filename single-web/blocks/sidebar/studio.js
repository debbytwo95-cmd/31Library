(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const stage = $('preview-panel'), root = stage.querySelector('.sb');
    const design = window.SidebarDesign;
    const title = document.querySelector('.eyebrow span').textContent;
    const cover = document.documentElement.hasAttribute('data-cover');
    if (design.dark && !cover) {
        stage.dataset.theme = 'dark';
        document.querySelectorAll('[data-stage-theme]').forEach(button => {
            const active = button.dataset.stageTheme === 'dark';
            button.classList.toggle('selected',active);
            button.setAttribute('aria-pressed',String(active));
        });
    }
    const runtime = LibrarySidebar.mount(root, design, {cover, theme:design.dark ? 'dark' : 'light'});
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
        if (code) { runtime.pause(); delivery?.refresh(); }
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
            id:design.id + '-sidebar', title,
            async bundle() {
                const snapshot = {}, appearance = stage.dataset.theme;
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
                const [styles,variant,kit,effect,font,license,files] = await Promise.all([
                    LibraryDelivery.read(new URL('../sidebar.css',location.href).href),
                    LibraryDelivery.read(new URL('style.css',location.href).href),
                    LibraryDelivery.read(new URL('../sidebar.js',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),
                    embed('fonts/inter-variable.woff2'),
                    LibraryDelivery.read('assets/fonts/INTER-OFL.txt'),
                    Promise.all([...runtime.paths].map(async path => [path,await embed(path)]))
                ]);
                snapshot.files = Object.fromEntries(files);
                return {
                    html:'<aside class="sb" data-sidebar="' + design.id + '" aria-label="' + design.id + '"></aside>',
                    css:'/* Inter font license\n' + license + '\n*/\n@font-face{font-family:SidebarInter;font-weight:100 900;src:url(' + font + ') format("woff2")}\n' + styles + '\n' + variant,
                    js:kit + '\n' + effect + '\ndocument.querySelectorAll(".sb[data-sidebar=' + design.id + ']").forEach(root => LibrarySidebar.mount(root, window.SidebarDesign,' + JSON.stringify(snapshot) + '));',
                    background:appearance === 'dark' ? '#161616' : '#efefed'
                };
            },
            prompt() {
                return '制作 ' + title + '，属于区块 / 侧边栏。' + document.querySelector('.intro-copy').textContent +
                    '使用原生 HTML、CSS、JavaScript，Inter 字体，宽 279px，左侧圆角 18px，带轻微投影，中部独立滚动。' +
                    design.prompt + ' 仅响应用户操作，点击不跳转，支持键盘、触屏和减少动态效果。主题 ' + stage.dataset.theme +
                    '。使用公共资源，缺图留空，离线交付内嵌字体、许可和以下素材 ' + JSON.stringify([...runtime.paths]);
            }
        });
    }
})();
