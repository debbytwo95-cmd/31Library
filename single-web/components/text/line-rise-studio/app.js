(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryLineRise.defaults;
    const config = { ...defaults }, root = $('line-rise'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryLineRise.mount(root, config);
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const [key, unit] of [['fontSize','px'],['width','em'],['duration','s'],['stagger','s']]) {
            const input = $(key);input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    ['fontSize','width','duration','stagger'].forEach(key => $(key).addEventListener('input', event => {
        config[key] = Number(event.target.value);sync();
    }));
    $('text').addEventListener('input', event => {
        if (event.target.value.trim()) { config.text = event.target.value.slice(0,400);sync(); }
    });
    $('text').addEventListener('blur', () => { $('text').value = config.text; });
    $('reset').addEventListener('click', () => { Object.assign(config, defaults);$('text').value = config.text;sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        runtime.reset();stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button);other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code;runtime.reset();stage.hidden = code;$('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => {
            const active = Boolean(index) === code;
            tab.classList.toggle('selected', active);tab.setAttribute('aria-selected', String(active));tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false));
    $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code);$(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) {
        const fit = () => stage.style.setProperty('--cover-component-height', root.offsetHeight + 'px');
        new ResizeObserver(fit).observe(root);fit();
        stage.addEventListener('pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') runtime.play(); });
        stage.addEventListener('pointerleave', runtime.reset);
        stage.addEventListener('pointercancel', runtime.reset);
    } else {
        delivery = LibraryDelivery.register({
            id:'line-rise', title:'Line-by-line Rise · 逐行上升',
            async bundle() {
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('line-rise.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<div class="library-line-rise" data-appearance="' + appearance + '"><button class="library-line-rise-trigger" type="button" aria-label="重新播放逐行上升"><span class="library-line-rise-content" aria-hidden="true"></span></button></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryLineRiseInter') + '\n' + styles.replaceAll('Inter,','LibraryLineRiseInter,Inter,'),
                    js:effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-line-rise").forEach(root => LibraryLineRise.mount(root, config));\n})();',
                    background:appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                return '制作 Line-by-line Rise · 逐行上升组件。使用原生 HTML/CSS/JavaScript、Range 排版测量及 Web Animations API，无第三方运行库。参数：' + JSON.stringify(snapshot) + '。文字 ' + JSON.stringify(snapshot.text) + '，Inter Semibold 字号 ' + snapshot.fontSize + ' px，段落宽度 ' + snapshot.width + ' em（受容器宽度限制），行高 1.4，主题 ' + appearance + '。初始完整静止显示，无自动演示或闲置循环。真实悬停、点击、触屏轻触或 Enter／空格重播；每行独立 overflow:hidden 裁切，translateY 从 100% 到 0，单行时长 ' + snapshot.duration + ' s、行间延迟 ' + snapshot.stagger + ' s，cubic-bezier(.23,1,.32,1)。重复操作从头开始；移出、取消、失焦、页面隐藏、参数更新、字体及宽度变化时取消动画并完整显示。减少动态效果时直接显示最终状态。用 textContent 写入文本，按字素用 Range 获取真实换行，每行显示内容对应测量结果；ResizeObserver 与 document.fonts 变化后重新分行。内嵌字体与许可，下载为离线单文件 HTML。提供 LibraryLineRise.mount(root,config) 与 play/reset/update/destroy，多实例独立，重复挂载及销毁释放动画、观察器与事件。组件样式隔离，交付不含导航、工作台或封面跳转。';
            }
        });
    }
    sync();
})();
