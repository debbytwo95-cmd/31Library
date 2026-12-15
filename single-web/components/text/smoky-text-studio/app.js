(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibrarySmokyText.defaults;
    const config = { ...defaults }, root = $('smoky-text'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    if (cover) stage.dataset.theme = root.dataset.appearance = 'light';
    const runtime = LibrarySmokyText.mount(root, { ...config, autoplay:!cover && config.autoplay });
    const RANGES = [['fontSize','px'],['intensity',''],['duration','s'],['delay','s']];
    let codeVisible = false, followsTheme = true, delivery;
    function sync(updateRuntime = true) {
        if (followsTheme) config.color = stage.dataset.theme === 'light' ? defaults.color : '#ffffff';
        if (updateRuntime) runtime.update(config);
        for (const [key, unit] of RANGES) {
            const input = $(key);input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:unit }));
        }
        $('position').value = config.position;$('animationMode').value = config.animationMode;$('color').value = config.color;
        $('text').value = config.text;
        document.querySelectorAll('[data-stage-theme]').forEach(button => {
            const selected = button.dataset.stageTheme === stage.dataset.theme;
            button.classList.toggle('selected', selected);button.setAttribute('aria-pressed', String(selected));
        });
        if (codeVisible) delivery?.refresh();
    }
    RANGES.forEach(([key]) => $(key).addEventListener('input', event => { config[key] = Number(event.target.value);sync(); }));
    $('position').addEventListener('change', event => { config.position = event.target.value;sync(); });
    $('animationMode').addEventListener('change', event => { config.animationMode = event.target.value;sync(); });
    $('color').addEventListener('input', event => { if (/^#[\da-f]{6}$/i.test(event.target.value)) { followsTheme = false;config.color = event.target.value;sync(); } });
    $('text').addEventListener('input', event => {
        config.text = event.target.value;runtime.update(config);
        if (codeVisible) delivery?.refresh();
    });
    $('reset').addEventListener('click', () => {
        followsTheme = true;Object.assign(config, defaults);sync();
    });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        const theme = button.dataset.stageTheme;
        runtime.reset();stage.dataset.theme = root.dataset.appearance = theme;
        sync();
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
        // The shot does not scroll, so the small mark is what the pointer has to meet.
        stage.addEventListener('pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') runtime.play(); });
        stage.addEventListener('pointercancel', runtime.reset);
        stage.addEventListener('pointerleave', runtime.reset);
        stage.addEventListener('click', event => { if (event.isTrusted) runtime.play(); });
    } else {
        delivery = LibraryDelivery.register({
            id:'smoky-text', title:'Smoky Text · 烟雾文字',
            async bundle() {
                const appearance = root.dataset.appearance;
                const snapshot = { ...config };
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('smoky-text.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<div class="library-smoky-text" data-appearance="' + appearance + '"><button class="library-smoky-text-trigger" type="button" aria-label="重新播放烟雾文字"><span class="library-smoky-text-content" aria-hidden="true"></span></button></div>',
                    css:font.replaceAll('LibraryButtonInter','LibrarySmokyTextInter') + '\n' + styles.replaceAll('Inter,','LibrarySmokyTextInter,Inter,'),
                    js:effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-smoky-text").forEach(root => LibrarySmokyText.mount(root, config));\n})();',
                    background:appearance === 'dark' ? '#18181c' : '#ffffff'
                };
            },
            prompt() {
                const mode = { singleLine:'整段逐字', multiLine:'逐行错峰', inPlace:'原地聚拢' }[config.animationMode];
                const side = config.position === 'topLeft' ? '左上' : '左下';
                const snapshot = { ...config };
                return [
                    '制作 Smoky Text · 烟雾文字组件：原生 HTML / CSS / JavaScript 与 CSS 关键帧，无第三方运行库。',
                    '参数：' + JSON.stringify(snapshot) + '。文字 ' + JSON.stringify(config.text) + '（单行展示，换行符转为空格），Inter Bold 字号 ' + config.fontSize + ' px、行高 1.15、字距 -0.01em，颜色 ' + snapshot.color + '，主题 ' + root.dataset.appearance + '。',
                    '结构：外层 .library-smoky-text 内为 button.library-smoky-text-trigger（可聚焦、Enter／空格重播）> span.library-smoky-text-content；文字按字素拆成 span.library-smoky-text-word（单词整体 nowrap）> span.library-smoky-text-char。容器文字本身透明，靠 text-shadow 显色。文字始终单行展示，容器变窄时缩小实际字号，保证整行内容完整显示。',
                    '关键帧参数：浓度 intensity = ' + config.intensity + '（1–20），n = (intensity-1)/19；文字阴影层数 layers = 1+round(3n)，起始模糊 ' + Math.round(2 + 70 * (config.intensity - 1) / 19) + 'px 逐层放大生成阴影串，40% 处达到峰值 ' + Math.round(6 + 200 * (config.intensity - 1) / 19) + 'px 后收为 0；起始位移 x = -15·d rem、y = ' + (config.position === 'topLeft' ? '-' : '') + '8·d rem（d = 0.7+0.8n），旋转 ' + (config.position === 'topLeft' ? '-' : '') + '40deg，斜切 ±70deg，scale .7；奇数位字母改用 x = -18·d rem、反向斜切与 scale .5。原地聚拢模式从 scale (1.3+0.5n)/(1.15+0.35n) 的放大烟团压缩到 1，不发生位移。',
                    '播放时序：' + mode + '，起烟方向' + side + '吹入。真实操作后等待 ' + config.delay + ' s。总动画时长 ' + config.duration + ' s；整段逐字按全局顺序，以 0.1 为原始间隔归一化：单字时长与最大错峰各占总时长一半；原地聚拢或仅有一个字母时无错峰，每字使用完整时长。缓动 cubic-bezier(0,0,.58,1)，fill both；最后一组字母结束后移除内联样式回到清晰静止。',
                    '交互：默认 autoplay:true，挂载时自动播放一次，完成后保留清晰文字，不循环；传入 autoplay:false 可关闭首次自动播放。真实鼠标进入组件区域、点击、触屏轻触或 Enter／空格可再次播放。取消、失焦、页面隐藏时清除动画并显示清晰文字。参数、主题、页签和重置不触发自动重播。系统减少动态效果时直接显示最终状态。',
                    '接入：放置结构，引入 CSS 与脚本，调用 LibrarySmokyText.mount(root, config)；实例提供 play()、reset()、update(config)、destroy()，重复挂载先清理旧实例，销毁时移除关键帧样式表、ResizeObserver 与全部事件。样式只作用于 .library-smoky-text 命名空间，可同页放置多个实例。内嵌 Inter 字体与 SIL OFL 许可，中文回退系统字体；下载的单文件 HTML 可离线打开。'
                ].join('\n');
            }
        });
    }
    sync(false);
})();
