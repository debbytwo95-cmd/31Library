(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryPixelButton.defaults, config = { ...defaults };
    const root = $('pixel-cta'), stage = $('preview-panel');
    const runtime = LibraryPixelButton.mount(root, config);
    const cover = document.documentElement.hasAttribute('data-cover');
    const ranges = [["width","px"],["height","px"],["radius","px"],["gap","px"],["size","px"],["revealMs","ms"],["beamSeconds","s"]];
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const key of ['label','mode','color','color2','background']) $(key).value = config[key];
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
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); runtime.reset(); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        runtime.reset();
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.setPaused(code);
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
        id: 'pixel-button', title: 'Pixel Button · 像素流光按钮',
        async bundle() {
            const snapshot = { ...config }, appearance = stage.dataset.theme;
            const clone = root.cloneNode(true);
            for(const attr of [...clone.attributes]) if(!['class','type'].includes(attr.name)) clone.removeAttribute(attr.name);
            clone.querySelector('canvas').removeAttribute('style');
            clone.querySelector('canvas').removeAttribute('width');
            clone.querySelector('canvas').removeAttribute('height');
            const [css, js, font] = await Promise.all([
                LibraryDelivery.read(new URL('button.css', location.href).href),
                LibraryDelivery.read(new URL('effect.js', location.href).href),
                LibraryDelivery.fontCSS()
            ]);
            return {
                html: clone.outerHTML,
                css: font + '\n' + css.replaceAll('Inter,', 'LibraryButtonInter,Inter,'),
                js: js + '\n(() => { const config = ' + JSON.stringify(snapshot) + '; document.querySelectorAll(".library-pixel-button").forEach(button => LibraryPixelButton.mount(button, config)); })();',
                background: appearance === 'dark' ? '#171717' : '#ffffff'
            };
        },
        prompt() {
            return '制作 Pixel Button · 像素流光按钮，参考 Framer Pixel Button 公开预览独立实现。原生 HTML/CSS/JavaScript Canvas，无外部运行库。button 内含 aria-hidden canvas 与文字层，Inter Semibold 15px、行高1、字距-0.02em。当前参数 '+JSON.stringify(config)+'；width/height/radius/gap/size 单位px，revealMs 单位ms，beamSeconds 单位s。当前背景 '+stage.dataset.theme+'。描边锥形渐变光线持续循环，与悬停无关。像素有mode=hover（默认悬停显现）和mode=always（始终显示并闪烁）两种模式；hover从指针进入点径向显现，移出收回；always无需悬停，移出仍显示。描边亮弧闲置覆盖72度、悬停展开至288度，250ms渐变；内光晕固定偏底部，不随描边旋转，光晕层四周外扩8px并裁切于胶囊内，inset阴影为0 -8px 32px 4px主色；仅悬停或键盘激活时显现，Always不额外点亮光晕。文字位于光晕上层并保留暗色阴影，点击落点扩散涟漪，无模拟输入。Tab从中心显现，Enter/空格激活；悬停模式触屏按下显现松开收回；取消失焦清理临时交互，保留当前模式与描边循环。setPaused暂停或恢复，destroy彻底停止。减少动态效果为静态反馈。隔离 library-pixel- 类名，每实例 LibraryPixelButton.mount(button,config)，支持update/reset/destroy；Vue onMounted挂载、onBeforeUnmount销毁。内嵌Inter及许可，离线运行，无图片图标；排除导航工作台和封面跳转。';
        }
    });
    sync();
})();
