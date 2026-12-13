(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryNotificationBell.defaults, root = $('notification-bell'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryNotificationBell.mount(root, defaults);
    const keys = Object.keys(defaults);
    let codeVisible = false, delivery;
    function sync() {
        const config = runtime.getConfig();
        for (const key of keys) {
            const input = $(key);
            if (input.type === 'checkbox') input.checked = config[key]; else input.value = config[key];
        }
        if (codeVisible) delivery?.refresh();
    }
    for (const key of keys) {
        const input = $(key);
        input.addEventListener(['checkbox', 'select-one', 'number'].includes(input.type) ? 'change' : 'input', () => {
            if (input.type === 'number' && !input.validity.valid) { sync(); return; }
            const value = input.type === 'checkbox' ? input.checked : input.type === 'number' ? Number(input.value) : input.value;
            runtime.update({ [key]: value }); sync();
        });
    }
    root.addEventListener('library-bell-change', sync);
    $('add-notification').addEventListener('click', () => { runtime.update({ count: runtime.getConfig().count + 1 }); sync(); });
    $('mark-read').addEventListener('click', () => { runtime.update({ count: 0 }); sync(); });
    $('reset').addEventListener('click', () => { runtime.reset(defaults); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.settle();
        stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => {
            const active = Boolean(index) === code;
            tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false)); $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) {
        stage.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') runtime.update({ count: defaults.count + 1 }); });
        const reset = () => { runtime.reset(defaults); root.querySelector('button').blur(); };
        stage.addEventListener('pointerleave', reset);
    } else {
        delivery = LibraryDelivery.register({
            id: 'notification-bell', title: 'Notification Bell · 通知铃铛',
            async bundle() {
                const snapshot = runtime.getConfig(), appearance = root.dataset.appearance;
                const artwork = root.querySelector('svg')?.outerHTML || '';
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('button.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href), LibraryDelivery.fontCSS()
                ]);
                return {
                    html: '<div class="library-notification-bell" data-appearance="' + appearance + '">' + artwork + '</div>',
                    css: font.replaceAll('LibraryButtonInter', 'LibraryBellInter') + '\n' + styles.replaceAll('Inter,', 'LibraryBellInter,Inter,'),
                    js: effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-notification-bell").forEach(root => LibraryNotificationBell.mount(root, config));\n})();',
                    background: appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                return '实现 Notification Bell · 通知铃铛。当前参数 ' + JSON.stringify(runtime.getConfig()) + '；主题 ' + root.dataset.appearance + '。独立圆形通知按钮：sm/md/lg 为 40/46/56px，图标为 24/28/32px；soft 柔和底色或 ghost 透明底色。角标按用户要求缩小为 Inter Semibold 11px、行高1、字距-0.02em，最小18px高宽，超出max显示max+，dot模式10px圆点。数量增加时铃身围绕SVG视口(12,3)在650ms内旋转[0,14,-10,6,-3,0]度，铃舌延迟40ms横移[0,-2,1.6,-1,.4,0]px；声波600ms裁切揭示并向外漂移淡出，角标350ms上跳3px，变化数字450ms逐位上卷。数量清零时角标300ms缩小至0.3倍、向左0.26倍按钮宽/向下0.3倍按钮高落入铃内；铃身延迟160ms后在320ms内下点1.4px，铃身轮廓微光延迟140ms后在550ms内从0.16到0.5再回到0.16。真实点击、触屏或Enter/空格按clearOnClick清零，onCountChange回传0，onClick可打开自有面板。放置完整.library-notification-bell容器，引入一次CSS与effect.js，调用LibraryNotificationBell.mount(root, config)，update({count})接收真实通知；reset恢复初始值，settle清理动画，destroy移除实例与事件，getConfig/getState读取当前状态。原生HTML/CSS/JavaScript，无第三方运行依赖；图标只使用用户提供的assets/icons/bell-ringing-02.svg，按用户要求转回中心线描边，stroke-width=1.5、圆头和圆角，按铃身/铃舌/左右声波分组；交付内嵌原图标路径、字体与许可。多实例独立、样式隔离。初始及闲置不运动，不加自动演示、循环和虚拟光标；减少动态效果时直接更新状态，取消/Escape/失焦/页面隐藏和卸载清理动画。封面、详情、代码文档和提示词共用同一效果与当前配置。';
            }
        });
    }
    sync();
})();
