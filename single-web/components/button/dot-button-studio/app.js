(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryDotButton.defaults, config = { ...defaults };
    const root = $('dot-cta'), stage = $('preview-panel');
    const runtime = LibraryDotButton.mount(root, config);
    const cover = document.documentElement.hasAttribute('data-cover');
    const ranges = [['dotSize', 'px'], ['enterMs', 'ms'], ['leaveMs', 'ms']];
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const key of ['label', 'lightColor', 'darkColor']) $(key).value = config[key];
        for (const [key, unit] of ranges) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent: unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(defaults).forEach(key => $(key).addEventListener('input', event => {
        config[key] = ranges.some(([name]) => name === key) ? Number(event.target.value) : event.target.value;
        // Preserve text editing (including an empty field); the runtime supplies its accessible fallback.
        runtime.update(config);
        for (const [name, unit] of ranges) $(name + '-output').replaceChildren(document.createTextNode(config[name]), Object.assign(document.createElement('span'), { textContent: unit }));
        if (codeVisible) delivery?.refresh();
    }));
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        runtime.reset();
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.reset();
        stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => {
            const active = Boolean(index) === code;
            tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false));
    $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) document.addEventListener('pointerleave', () => runtime.reset());
    else delivery = LibraryDelivery.register({
        id: 'dot-button', title: 'Dot Button · 圆点扩展按钮',
        async bundle() {
            const snapshot = { ...config }, appearance = root.dataset.appearance;
            const clone = root.cloneNode(true);
            clone.removeAttribute('id'); clone.removeAttribute('style');
            clone.removeAttribute('data-active'); clone.removeAttribute('data-instant');
            const [css, js, font] = await Promise.all([
                LibraryDelivery.read(new URL('button.css', location.href).href),
                LibraryDelivery.read(new URL('effect.js', location.href).href),
                LibraryDelivery.fontCSS()
            ]);
            return {
                html: clone.outerHTML,
                css: font + '\n' + css.replaceAll('Inter,', 'LibraryButtonInter,Inter,'),
                js: js + '\n(() => { const config = ' + JSON.stringify(snapshot) + '; document.querySelectorAll(".library-dot-button").forEach(button => LibraryDotButton.mount(button, config)); })();',
                background: appearance === 'dark' ? '#171717' : '#ffffff'
            };
        },
        prompt() {
            return '制作 Dot Button · 圆点扩展按钮，参考 Zelo Studio 的 Framer Dot Button。原生 HTML/CSS/JavaScript，无外部运行库。胶囊高 43px、圆角 999px，Inter Semibold 15px、行高 1、字距 -0.02em。文字 ' + JSON.stringify(config.label || defaults.label) + '，左内边距 21px、右侧预留 31px；圆点直径 ' + config.dotSize + 'px，中心距右边 19.5px。浅色 ' + config.lightColor + '，深色 ' + config.darkColor + '，当前主题 ' + root.dataset.appearance + '。真实悬停时，圆点的 left/top/width/height 从右侧小圆过渡至 inset -1px 的胶囊，文字右移 5px、反色，外框不变；展开 ' + config.enterMs + 'ms、cubic-bezier(.09,.74,.56,1)，收回 ' + config.leaveMs + 'ms、cubic-bezier(0,.62,.56,1)。深色主题互换底色和圆点色。键盘 Tab 聚焦展开，Enter/空格原生激活；触屏按下展开、松开收回，不保留模拟悬停。取消、失焦、离页复位；减少动态效果时直接切换形状颜色，不位移。初始静止，无自动演示。使用隔离的 library-dot- 类名，结构为 button 内 label 和 aria-hidden 填充层，无图片图标。样式与效果脚本只引入一次，每个实例调用 LibraryDotButton.mount(button,config)，支持 update/reset/destroy，多实例独立，业务通过 click 接入。内嵌同一 Inter 字体及 OFL 许可，HTML 可离线打开；排除网站导航、工作台和封面跳转。';
        }
    });
    sync();
})();
