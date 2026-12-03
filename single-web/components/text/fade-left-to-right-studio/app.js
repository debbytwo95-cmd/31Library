(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryFadeLeftToRight.defaults;
    const config = { ...defaults }, root = $('fade-left-to-right'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryFadeLeftToRight.mount(root, config);
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const [key, unit] of [['fontSize','px'],['duration','s'],['softness','%']]) {
            const input = $(key);input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    ['fontSize','duration','softness'].forEach(key => $(key).addEventListener('input', event => {
        config[key] = Number(event.target.value);sync();
    }));
    $('text').addEventListener('input', event => {
        if (event.target.value.trim()) { config.text = event.target.value.slice(0,160);sync(); }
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
            id:'fade-left-to-right', title:'Fade In Left to Right · 从左向右渐显',
            async bundle() {
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('fade-left-to-right.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<div class="library-fade-left-to-right" data-appearance="' + appearance + '"><button class="library-fade-left-to-right-trigger" type="button" aria-label="重新显现文字"><span class="library-fade-left-to-right-text" aria-hidden="true"></span></button></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryFadeLeftToRightInter') + '\n' + styles.replaceAll('Inter,','LibraryFadeLeftToRightInter,Inter,'),
                    js:effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-fade-left-to-right").forEach(root => LibraryFadeLeftToRight.mount(root, config));\n})();',
                    background:appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                return '制作 Fade In Left to Right · 从左向右渐显组件。使用原生 HTML/CSS/JavaScript，无第三方运行库。文字 ' + JSON.stringify(config.text) + '，Inter Semibold 字号 ' + config.fontSize + ' px、行高 1.4；主题 ' + root.dataset.appearance + '，浅色文字 #3f3f46、深色 #e4e4e7。初始完整显示，无自动演示或循环。真实鼠标进入、点击、触屏轻触或 Enter／空格激活后，CSS mask-image 与 -webkit-mask-image 使用 linear-gradient(90deg, black edge%, transparent calc(edge% + ' + config.softness + '%))；edge 从 -' + config.softness + '% 移动至 100%，持续 ' + config.duration + ' s，缓动 cubic-bezier(.42,0,.58,1)。柔边宽度为文字容器的 ' + config.softness + '%，不拆分字符、不模糊字形、不添加位移。完成后移除遮罩并停止帧；重复操作重新开始。鼠标移出、取消、失焦、页面隐藏或参数更新时恢复完整文字，不自动重播。减少动态效果时直接显示完整文字。文字使用 textContent 写入，长文本自然换行，遮罩按整段宽度推进。内嵌 Inter 字体与许可，中文使用系统字体回退；下载示例为可离线打开的单文件 HTML。提供 LibraryFadeLeftToRight.mount(root, config) 与 play/reset/update/destroy，样式隔离、多实例独立，重复挂载和销毁清理帧及事件。交付排除导航、工作台和封面跳转。';
            }
        });
    }
    sync();
})();
