(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const root = $('color-picker'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const defaults = { ...LibraryColorPicker.defaults, checkIcon: new URL('../../../../assets/icons/check.svg', location.href).href, addIcon: new URL('../../../../assets/icons/plus-03.svg', location.href).href };
    const runtime = LibraryColorPicker.mount(root, defaults);
    let codeVisible = false, delivery;
    function syncControls() {
        const config = runtime.snapshot();
        $('pickerLabel').value = config.label; $('pickerValue').value = config.value;
        $('pickerBackground').value = config.background; $('pickerFormat').value = config.defaultFormat;
        for (const [key, unit] of [['motionMs', 'ms'], ['maxSwatches', '枚']]) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent: unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    root.addEventListener('colorchange', syncControls);
    for (const [id, key] of [['pickerLabel', 'label'], ['pickerBackground', 'background'], ['pickerFormat', 'defaultFormat'], ['motionMs', 'motionMs'], ['maxSwatches', 'maxSwatches']]) {
        $(id).addEventListener('input', () => { runtime.update({ [key]: $(id).type === 'range' ? Number($(id).value) : $(id).value }); syncControls(); });
    }
    function applyColor() {
        const next = LibraryColorMath.parseColor($('pickerValue').value);
        $('pickerValue').setAttribute('aria-invalid', String(!next));
        $('picker-setting-status').textContent = next ? '' : '请输入有效的 Hex、RGB、HSL 或 OKLCH 颜色。';
        if (next) { runtime.update({ value: LibraryColorMath.toHex(next) }); syncControls(); }
    }
    $('pickerValue').addEventListener('change', applyColor);
    $('pickerValue').addEventListener('keydown', event => { if (event.key === 'Enter') applyColor(); });
    $('reset').addEventListener('click', () => { runtime.reset(); $('picker-setting-status').textContent = ''; $('pickerValue').removeAttribute('aria-invalid'); syncControls(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.close(false, true);
        stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => { const active = Boolean(index) === code; tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false));
    $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) {
        // Keep the complete expanded panel inside the fixed-ratio cover.
        const fit = new ResizeObserver(() => {
            stage.style.setProperty('--cover-picker-scale', Math.max(.1, Math.min(1, (stage.clientWidth - 32) / 304, (stage.clientHeight - 32) / 460)));
        });
        fit.observe(stage);
        const destroy = runtime.destroy;
        runtime.destroy = () => { fit.disconnect(); destroy(); };
        root.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') runtime.open(false); });
        document.addEventListener('pointerleave', () => runtime.reset());
    } else {
        function prompt(snapshot = runtime.snapshot(), appearance = root.dataset.appearance) {
            const { checkIcon, addIcon, ...config } = snapshot;
            return '制作 Color Picker · 颜色选择器，参考 https://uiarc.dev/components/color-picker。当前完整配置：' + JSON.stringify(config) + '；主题 ' + appearance + '。色块高44px，圆形32px颜色芯片与标签、Hex双行；展开面板宽min(304px,100vw - 32px)，圆角26px，二维色域高164px，色相与透明度轨道14px。motionMs单位ms是弹簧视觉节奏，刚度400*(420/motionMs)^2，单位质量1、阻尼比0.93；滑块拖动1750刚度。面板从触发器裁切展开，内容淡入，滑块物理跟随、对比度平滑计数，格式文字逐字位移模糊变形，色板弹入并在排序时平滑重排。支持Hex(含alpha)、RGB、HSL、OKLCH转换与输入，透明色在背景上合成后计算WCAG对比度。色板不跨刷新保存，保存到头部，超过maxSwatches丢弃最旧；鼠标/触屏拖动排序，Alt+方向键移动，Delete删除，方向键游走焦点。滑块支持方向键、Shift大步、Page/Home/End；Enter提交输入，无效时震动和可访问报错；Escape先丢弃草稿，再关闭返回焦点；点击外部、失焦及隐藏清除临时状态。EyeDropper仅在支持的安全环境由用户主动点击使用，可取消。默认静止且关闭，不自动演示，不模拟输入；减少动态效果时跳转滑块、面板淡入淡出，跳过变形与震动。原生HTML/CSS/JS，无外部依赖；Vue外框只用于工作台。交付不含工作台或封面跳转；样式使用cp-及library-color-picker隔离，图标使用仓库check.svg与plus-03.svg并内嵌，添加按钮为30px圆形虚线描边，内置16px十字图标。内嵌Inter Regular、Semibold及OFL许可，中文使用系统回退，无网络资源。先放结构与样式，再颜色数学及效果脚本，最后LibraryColorPicker.mount(root,config)；可监听colorchange获取snapshot，调用update/reset/destroy；多实例独立，销毁释放事件、观察器、动画与屏幕取色。';
        }
        delivery = LibraryDelivery.register({
            id: 'color-picker', title: 'Color Picker · 颜色选择器',
            async bundle() {
                const config = runtime.snapshot(), appearance = root.dataset.appearance;
                const description = prompt(config, appearance);
                const [css, math, effect, check, plus, font, regular] = await Promise.all([
                    LibraryDelivery.read(new URL('picker.css', location.href).href),
                    LibraryDelivery.read(new URL('color-math.js', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.read(new URL('../../../../assets/icons/check.svg', location.href).href),
                    LibraryDelivery.read(new URL('../../../../assets/icons/plus-03.svg', location.href).href),
                    LibraryDelivery.fontCSS(),
                    LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf', location.href).href, true)
                ]);
                let binary = ''; new Uint8Array(regular).forEach(byte => binary += String.fromCharCode(byte));
                const regularCSS = '@font-face{font-family:LibraryPickerInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(binary) + ') format("truetype")}';
                config.checkIcon = 'data:image/svg+xml;base64,' + btoa(check);
                config.addIcon = 'data:image/svg+xml;base64,' + btoa(plus);
                const safeConfig = JSON.stringify(config).replaceAll('<', '\\u003c');
                return {
                    html: `<div class="library-color-picker" data-appearance="${appearance}"></div>`,
                    css: font.replaceAll('LibraryButtonInter', 'LibraryPickerInter') + '\n' + regularCSS + '\n' + css.replace('--font-body:Inter,', '--font-body:LibraryPickerInter,'),
                    js: math + '\n' + effect + '\n(() => { const config = ' + safeConfig + '; document.querySelectorAll(".library-color-picker").forEach(root => LibraryColorPicker.mount(root, config)); })();',
                    background: appearance === 'dark' ? '#171717' : '#f7f7f8', prompt: description
                };
            },
            prompt
        });
    }
    syncControls();
})();
