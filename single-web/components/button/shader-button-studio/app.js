(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryShaderButton.defaults, config = { ...defaults };
    const root = $('shader-cta'), stage = $('preview-panel');
    const runtime = LibraryShaderButton.mount(root, config);
    const cover = document.documentElement.hasAttribute('data-cover');
    const ranges = [["seed",""],["speed",""],["scale",""],["amplitude",""],["frequency",""],["definition",""],["bands",""],["height","px"],["padding","px"],["radius","px"],["border","px"]];
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const key of ['label', 'foreground']) $(key).value = config[key];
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
    if (!cover) delivery = LibraryDelivery.register({
        id: 'shader-button', title: 'Shader Button · 液态渐变按钮',
        async bundle() {
            const snapshot = { ...config }, appearance = stage.dataset.theme;
            const clone = root.cloneNode(true);
            clone.removeAttribute('id'); clone.removeAttribute('style');
            for (const key of ['data-active', 'data-renderer']) clone.removeAttribute(key);
            const clonedCanvas = clone.querySelector('canvas');
            for (const key of ['width','height']) clonedCanvas.removeAttribute(key);
            clone.querySelector('.library-shader-label').textContent = snapshot.label || defaults.label;
            const [css, js, font, icon] = await Promise.all([
                LibraryDelivery.read(new URL('button.css', location.href).href),
                LibraryDelivery.read(new URL('effect.js', location.href).href),
                LibraryDelivery.fontCSS(),
                LibraryDelivery.read(new URL('../../../../assets/icons/arrow-right.svg', location.href).href)
            ]);
            return {
                html: clone.outerHTML,
                css: font + '\n' + css.replaceAll('Inter,', 'LibraryButtonInter,Inter,').replaceAll('../../../../assets/icons/arrow-right.svg', 'data:image/svg+xml,' + encodeURIComponent(icon)),
                js: js + '\n(() => { const config = ' + JSON.stringify(snapshot) + '; document.querySelectorAll(".library-shader-button").forEach(button => LibraryShaderButton.mount(button, config)); })();',
                background: appearance === 'dark' ? '#171717' : '#ffffff'
            };
        },
        prompt() {
            return '制作 Shader Button · 液态渐变按钮，参考 Shouvik Biswas 的 Framer Shader Button 与 Liquid Gradient GLSL。原生 HTML/CSS/JavaScript + WebGL 2，适配 Vue 3 + Vite。button 内含 canvas、内光晕、文字与20px右箭头（使用公共assets/icons/arrow-right.svg，CSS mask继承文字颜色，保持原始轮廓）。文字 Inter Semibold 15px、行高1、字距-0.02em。当前参数 ' + JSON.stringify(config) + '。height/padding/radius/border 单位px，其余着色器参数无量纲；seed随机种子0–1000，speed速度0–2，scale缩放0.1–2，amplitude扰动幅度0–1，frequency扰动频率0.1–2，definition细节层数3–10，bands色带密度0.1–5。颜色依次#0a1202/#1a2e05/#65a30d/#a3e635；PCG随机、种子旋转、多层正弦扰动、OKLCH插值、IGN抖动0.2、exposure/contrast=1.1、saturation=1。内发光inset 0 0 16px rgba(217,249,157,.64)，hard-light混合，白色24%透明描边。按用户要求默认持续流动，悬停、键盘可见聚焦和触屏按压时canvas与光晕400ms cubic-bezier(.4,0,.6,1)降低到40%不透明度；原生Enter/空格及click接入业务。移出和松手恢复亮度，时钟不归零，沿当前色带继续流动；取消和失焦清除临时交互。不可见、代码页签和页面隐藏时暂停，返回后继续；speed=0暂停。减少动态效果时不运行着色器时钟，保留静态状态反馈。当前预览主题 ' + stage.dataset.theme + '。每实例LibraryShaderButton.mount(button,config)，提供update/reset/setPaused(boolean)/destroy；多实例独立，销毁释放GPU、观察器和事件。保留完整GLSL，不以CSS渐变代替；WebGL2不可用时静态深绿回退。内嵌同一份arrow-right.svg、Inter字体和许可，独立示例离线运行，无外部依赖。排除站点导航和工作台。';
        }
    });
    sync();
})();
