(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const defaults = LibraryOdometer.defaults, config = { ...defaults };
    const root = $('odometer'), stage = $('preview-panel'), cover = document.documentElement.hasAttribute('data-cover');
    const runtime = root.libraryComponent = LibraryOdometer.mount(root, config);
    const { ranges, themes, tabs } = LibraryStudioControls;
    let delivery;
    const refresh = () => { if (view.code) delivery?.refresh(); };
    const renderRanges = ranges([['fontSize','px'],['stiffness',''],['damping',''],['stagger','ms'],['blur','倍']], config, sync);
    function sync() { runtime.update(config); renderRanges(); refresh(); }
    for (const key of ['startValue','step']) {
        $(key).addEventListener('input', event => {
            if (event.target.value === '' || !event.target.validity.valid) return;
            config[key] = Number(event.target.value); sync();
        });
        $(key).addEventListener('blur', () => { $(key).value = config[key]; });
    }
    $('prefix').addEventListener('input', event => { config.prefix = event.target.value; sync(); });
    $('group').addEventListener('change', event => { config.group = event.target.checked; sync(); });
    $('reset').addEventListener('click', () => {
        Object.assign(config, defaults);
        for (const key of ['startValue','step','prefix']) $(key).value = config[key];
        $('group').checked = config.group; sync();
    });
    themes(stage, root, refresh);
    const view = tabs(stage, code => { runtime.finish(); if (code) delivery?.refresh(); });
    if (cover) {
        stage.addEventListener('pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') runtime.next(); });
        stage.addEventListener('pointerleave', () => runtime.reset());
        document.addEventListener('pointerleave', () => runtime.reset());
    } else {
        delivery = LibraryDelivery.register({
            id:'odometer', title:'Odometer · 里程表数字',
            async bundle() {
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                const clone = document.createElement('div'); clone.className = 'library-odometer'; clone.dataset.appearance = appearance;
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('odometer.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href), LibraryDelivery.fontCSS()
                ]);
                return {
                    html:clone.outerHTML,
                    css:font.replaceAll('LibraryButtonInter', 'LibraryOdometerInter') + '\n' + styles.replaceAll('Inter,', 'LibraryOdometerInter,Inter,'),
                    js:effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-odometer").forEach(root => {\n  root.libraryComponent?.destroy();\n  root.libraryComponent = LibraryOdometer.mount(root, config);\n });\n})();',
                    background:appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                return '制作 Odometer · 里程表数字。参考 DesignBookmark Odometer（用户提供源码，https://designbookmark.com/motion/odometer）。使用原生 HTML/CSS/JavaScript，可在 Vue 3 mounted 中挂载、beforeUnmount 中销毁；无第三方运行库。独立容器 .library-odometer 内有原生按钮、aria-hidden 数字轨道、无障碍实时状态与每位独立 SVG 纵向模糊滤镜。Inter Semibold 字体及许可内嵌，当前参数 ' + JSON.stringify(config) + '；startValue 为初始整数、step 为单次增量、prefix 为最多六字符前缀、group 为千位分隔、fontSize 单位 px（窄容器自动缩小）、stiffness 单位 s⁻²、damping 单位 s⁻¹、stagger 为从个位向高位递增的延迟 ms、blur 为速度模糊倍率。主题 ' + root.dataset.appearance + '。每位数字独立弹簧，浅鼓面正弦位移、余弦缩放与透明度，速度驱动纵向模糊及拉伸；宽度弹簧 380/22 使前导列与千分符伸缩。大跨度按整圈折算限制滚动距离，连续点击重定向当前运动。点击、轻触或按钮聚焦后 Enter/空格增加一次；范围 0–999999，超限回到初始值。初始静止，无自动演示、闲置循环或模拟输入。参数变化及重置静止恢复初始值。失焦、取消、隐藏时结束过渡，减少动态效果时直接切换，停稳后停止动画帧。提供 mount/set/next/update/reset/finish/destroy 与 value，多实例独立，销毁清理事件、ResizeObserver、动画帧与滤镜。组件 CSS 使用专属类名前缀，不影响目标页面；结构、样式和逻辑不包含工作台、封面跳转、导航或页脚。接入时放置容器、引入一次样式及脚本，然后逐个 mount，重复挂载先 destroy。实际验证普通动态效果下触发前、运动中、结束与复位，以及减少动态效果和两个实例独立操作。';
            }
        });
    }
    sync();
})();
