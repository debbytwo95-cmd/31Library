(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryTacticalButton.defaults, config = { ...defaults };
    const root = $('tactical-cta'), stage = $('preview-panel');
    const runtime = LibraryTacticalButton.mount(root, config);
    const cover = document.documentElement.hasAttribute('data-cover');
    const ranges = [['travel', 'px'], ['duration', 'ms'], ['scrambleMs', 'ms']];
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const key of ['label', 'size', 'background', 'foreground', 'cornerColor']) $(key).value = config[key];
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
        id: 'tactical-button', title: 'Tactical Button · 战术按钮',
        async bundle() {
            const snapshot = { ...config }, appearance = root.dataset.appearance;
            const clone = root.cloneNode(true);
            clone.removeAttribute('id'); clone.removeAttribute('style');
            clone.removeAttribute('data-active'); clone.removeAttribute('data-instant'); clone.removeAttribute('data-scrambling');
            clone.querySelector('.library-tactical-text').textContent = snapshot.label || defaults.label;
            clone.querySelector('.library-tactical-text').removeAttribute('style');
            const [css, js, font] = await Promise.all([
                LibraryDelivery.read(new URL('button.css', location.href).href),
                LibraryDelivery.read(new URL('effect.js', location.href).href),
                LibraryDelivery.fontCSS()
            ]);
            return {
                html: clone.outerHTML,
                css: font + '\n' + css.replaceAll('Inter,', 'LibraryButtonInter,Inter,'),
                js: js + '\n(() => { const config = ' + JSON.stringify(snapshot) + '; document.querySelectorAll(".library-tactical-button").forEach(button => LibraryTacticalButton.mount(button, config)); })();',
                background: appearance === 'dark' ? '#171717' : '#ffffff'
            };
        },
        prompt() {
            return '制作 Tactical Button · 战术按钮，参考 Till Janek 的 Framer Tactical Button。原生 HTML/CSS/JavaScript，适配 Vue 3 + Vite，无额外运行依赖。结构为 button、底板、文字测量层与可见文字层、四个 8px 边框片段（非图标）。Inter Semibold 15px、行高1、字距-0.02em。文字 ' + JSON.stringify(config.label || defaults.label) + '，尺寸 ' + config.size + '（large内边距12px 24px，medium为8px 16px），基础外扩 ' + config.travel + 'px（medium减半），动画 ' + config.duration + 'ms，cubic-bezier(.16,1,.3,1)，四角按左上、左下、右下、右上顺序延迟时长的1/6、2/6、3/6、4/6。底板同步内收并blur(1px)，large文字缩至.95，medium不缩放。解码 ' + config.scrambleMs + 'ms，字符集01#@%*+=-_/，从左到右恢复原文，宽度稳定，无循环。底色 ' + config.background + '，文字色 ' + config.foreground + '，四角色 ' + config.cornerColor + '，当前主题 ' + root.dataset.appearance + '（dark互换底色与文字色）。仅真实悬停、键盘聚焦与触屏按压触发；移出、松手、取消、失焦恢复，Enter/空格原生激活。减少动态效果禁用解码、位移、模糊和缩放，保留底板透明度反馈。初始静止，无自动演示和模拟输入。library-tactical-类名隔离，每实例LibraryTacticalButton.mount(button,config)，提供update/reset/destroy，销毁取消动画和事件，业务用click接入。内嵌Inter字体与OFL许可，无图片或图标依赖，示例可离线运行。排除导航、工作台与封面跳转。';
        }
    });
    sync();
})();
