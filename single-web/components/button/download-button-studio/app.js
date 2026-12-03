(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryDownloadButton.defaults;
    const config = { ...defaults }, root = $('download-component'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryDownloadButton.mount(root, config);
    const ranges = [['duration', 's'], ['resetAfter', 's'], ['progress', '%']];
    let codeVisible = false, delivery;
    function sync() {
        $('label').value = config.label; $('doneLabel').value = config.doneLabel;
        $('size').value = config.size; $('successColor').value = config.successColor;
        $('controlled').checked = config.progress !== null;
        $('progress').disabled = config.progress === null;
        for (const [key, unit] of ranges) {
            const input = $(key), value = key === 'progress' ? Math.round((config.progress ?? 0) * 100) : config[key];
            input.value = value;
            input.style.setProperty('--progress', (100 * (value - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(value), Object.assign(document.createElement('span'), { textContent: unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    ['label', 'doneLabel', 'size', 'successColor', 'duration', 'resetAfter', 'controlled', 'progress'].forEach(key => {
        $(key).addEventListener(key === 'size' || key === 'controlled' ? 'change' : 'input', event => {
            if (key === 'controlled') config.progress = event.target.checked ? Number($('progress').value) / 100 : null;
            else if (key === 'progress') config.progress = Number(event.target.value) / 100;
            else config[key] = key === 'duration' || key === 'resetAfter' ? Number(event.target.value) : event.target.value;
            runtime.update(config); sync();
        });
    });
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); runtime.update(config); runtime.reset(); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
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
    if (cover) {
        // A real cover hover starts the same runtime; no synthetic click or idle loop.
        stage.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && runtime.phase === 'idle') runtime.start();
        });
        document.addEventListener('pointerleave', () => { runtime.reset(); root.querySelector('button').blur(); });
    } else {
        delivery = LibraryDelivery.register({
            id: 'download-button', title: 'Download Button · 下载按钮',
            async bundle() {
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                const [styles, effect, font, download, check] = await Promise.all([
                    LibraryDelivery.read(new URL('button.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.fontCSS(),
                    LibraryDelivery.read(new URL('../../../../assets/icons/download.svg', location.href).href),
                    LibraryDelivery.read(new URL('../../../../assets/icons/check.svg', location.href).href)
                ]);
                const css = styles.replaceAll('../../../../assets/icons/download.svg', 'data:image/svg+xml;base64,' + btoa(download))
                    .replaceAll('../../../../assets/icons/check.svg', 'data:image/svg+xml;base64,' + btoa(check))
                    .replaceAll('Inter,', 'LibraryDownloadInter,Inter,');
                return {
                    html: '<div class="library-download" data-appearance="' + appearance + '"></div>',
                    css: font.replaceAll('LibraryButtonInter', 'LibraryDownloadInter') + '\n' + css,
                    js: effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-download").forEach(root => {\n  root.libraryComponent?.destroy();\n  LibraryDownloadButton.mount(root, config);\n });\n})();',
                    background: appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                return '实现 Download Button · 下载按钮。独立胶囊按钮，Inter Semibold 15px、行高 1、字距 -0.02em，尺寸 sm/md/lg 分别高 32/40/48px，水平内边距 12/15/18px（左侧减 2px），图标 15/17/19px、图文间隔 6px。当前参数 ' + JSON.stringify(config) + '；duration、resetAfter 单位秒，resetAfter=0 保持完成态；progress=null 点击后模拟，数字 0–1 为外部受控进度。主题 ' + root.dataset.appearance + '。真实点击、触屏或 Enter/空格开始，初始文字向上淡出/切换为逐位滚动百分比，宽度 300ms cubic-bezier(.23,1,.32,1) 收拢，填充从左向右随进度缩放。模拟进度以时间点 [0,.18,.42,.58,.84,1]、数值 [0,.22,.46,.5,.84,1] 分段 ease-in-out 推进。整枚 download.svg 向下 0.9s 循环，仅下载中运行；完成后以 300ms 遮罩揭示 check.svg，切换完成文字并应用成功色 12% 底色。再次点击或 Escape 取消，完成点击调用 onOpen。仅使用仓库 assets/icons/download.svg 与 check.svg 原资源，不绘制替代图标；交付内嵌图标、字体与字体许可。原生 HTML/CSS/JavaScript，无第三方运行依赖。放置 .library-download 容器，引入一次 CSS 与 effect.js，调用 LibraryDownloadButton.mount(root, config)，返回 update/reset/destroy、只读 phase/progress。onDownload 启动真实请求，update({progress}) 推进，onCancel 中止请求，onOpen 打开真实文件；本例仅模拟，不请求或伪造文件。窗口失焦、页面隐藏、离页、pointercancel 和销毁清理动画、定时器与事件；多实例独立。减少动态效果关闭滚动、下落与缩放，模拟时长为 0.6 秒。初始/闲置静止，禁止自动演示和虚拟光标。三个交付入口必须同步当前参数，异步读取前截取参数和主题。';
            }
        });
    }
    sync();
})();
