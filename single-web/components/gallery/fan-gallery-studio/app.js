(() => {
    'use strict';
    const $ = id => document.getElementById(id), cover = document.documentElement.hasAttribute('data-cover');
    const config = { ...LibraryFanGallery.defaults }, stage = $('preview-panel'), root = $('fan-gallery');
    const imageFiles = ['apple-gradient-blur.jpg', 'red-flower-motion-blur.jpg', 'yellow-lily-sky.jpg', 'peach-gradient-blur.jpg', 'doves-orange-silhouette.jpg'];
    const descriptions = ['红苹果柔焦渐变', '红色花影动态模糊', '黄色百合与蓝天', '粉橙渐变柔焦', '橙色人影与白鸽'];
    const items = imageFiles.map((file, i) => ({ src: '../../../../assets/images/' + file, alt: descriptions[i] }));
    const ranges = [
        ['cardWidth', '卡片宽度', 80, 300, 1, 'px'], ['aspectRatio', '宽高比', 0.3, 2, 0.01, ''],
        ['spacing', '中心间距', 0.1, 1.5, 0.01, '卡宽'], ['curve', '曲线下落', 0, 1, 0.01, ''],
        ['tilt', '外倾角度', 0, 45, 0.5, '°'], ['lift', '抬升高度', 0, 120, 1, 'px'],
        ['spread', '让位留白', 0, 0.8, 0.01, '卡宽'], ['radius', '卡片圆角', 0, 60, 1, 'px'],
        ['speed', '入场时长', 0.1, 2, 0.01, 's'], ['stagger', '逐张延迟', 0, 0.4, 0.01, 's'],
        ['bounce', '入场弹性', 0, 1, 0.01, ''], ['hoverSpeed', '悬停响应', 0.05, 1, 0.01, 's'],
        ['viewportStart', '滚动入场线', 1, 100, 1, '%'],
    ];
    const selects = {
        stackFrom: ['前方叠放侧', [['left', '左侧'], ['right', '右侧']]],
        entrance: ['入场方式', [['stack', '色卡展开'], ['deal', '弧线发牌'], ['rise', '下方升起'], ['flip', '侧面翻转'], ['circular', '圆弧扫入'], ['deck', '整叠展开']]],
        trigger: ['播放触发', [['scroll', '滚动进入'], ['manual', '手动播放'], ['hover', '悬停 / 聚焦']]],
    };
    document.querySelector('.settings-actions').insertAdjacentHTML('beforebegin',
        ranges.map(([key, label, min, max, step]) => `<div class="range-control"><label for="${key}">${label}<output id="${key}-output" for="${key}"></output></label><input id="${key}" type="range" min="${min}" max="${max}" step="${step}"></div>`).join('') +
        Object.entries(selects).map(([key, [label, values]]) => `<div class="select-control"><label for="${key}">${label}</label><select id="${key}">${values.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></div>`).join('') +
        '<div class="toggle-row"><label for="once">仅滚动入场一次</label><input id="once" type="checkbox"></div>');
    const runtime = LibraryFanGallery.mount(root, cover ? { ...config, trigger: 'manual' } : config, items);
    if (cover) runtime.finish();
    let codeVisible = false, delivery;
    function sync() {
        ranges.forEach(([key, , , , , unit]) => {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', 100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            $(key + '-output').textContent = config[key] + (unit ? ' ' + unit : '');
        });
        Object.keys(selects).forEach(key => $(key).value = config[key]);
        $('once').checked = config.once;
    }
    function apply() { runtime.update(config); sync(); if (codeVisible) delivery?.refresh(); }
    ranges.forEach(([key]) => $(key).addEventListener('input', e => { config[key] = Number(e.target.value); apply(); if (key === 'viewportStart') runtime.finish(); }));
    Object.keys(selects).forEach(key => $(key).addEventListener('change', e => { config[key] = e.target.value; apply(); if (key === 'trigger') runtime.finish(); }));
    $('once').addEventListener('change', e => { config.once = e.target.checked; apply(); runtime.finish(); });
    $('replay').addEventListener('click', () => runtime.replay());
    $('reset').addEventListener('click', () => { Object.assign(config, LibraryFanGallery.defaults); runtime.reset(); sync(); if (codeVisible) delivery?.refresh(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; if (code) runtime.finish(); stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, i) => { const active = Boolean(i) === code; tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false)); $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault(); const code = e.key === 'Home' ? false : e.key === 'End' ? true : !codeVisible; setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) root.addEventListener('click', e => {
        if (!e.target.closest('.fan-gallery-card')) return;
        e.preventDefault(); parent.postMessage({ type: 'library:cover-open' }, location.origin);
    });
    function prompt(snapshot = { ...config }, appearance = stage.dataset.theme) {
        return '接入 ReactDrops Fan Gallery · 扇形画廊。使用 React、ReactDOM 与组件 CSS，无其他动画依赖。五张等尺寸卡片沿对称曲线排列；spacing 是中心距离/卡宽，curve 控制外卡下落，tilt 为外倾角度（度），stackFrom 为前方叠放侧。悬停固定横向槽位或聚焦时，卡片抬起 lift px、转正并置顶；左右两侧分别整体让位，按所有旋转卡片边缘求无重叠距离，再加入 spread 卡宽留白，每张卡片独立临界阻尼弹簧，hoverSpeed 为秒。六种入场 stack/deal/rise/flip/circular/deck；speed 与 stagger 为秒，bounce 为 0–1 弹性，cardWidth/radius/lift 为 px，aspectRatio 为宽/高。当前参数：' + JSON.stringify(snapshot, null, 2) + '。演示主题：' + appearance + '。默认 scroll 在 viewportStart 百分比触发，once 控制仅一次；手动按钮调用 ref.replay，hover 支持真实指针与聚焦。不添加自动巡演、模拟指针或闲置循环。窄屏先将 spacing 压至请求值 40%，再等比缩小卡片；悬停不缩小扇形。Tab、左右方向键、Home/End、Escape，触屏轻触选择、外侧轻触/取消清除，失焦清除临时状态；减少动态效果直接到终态且即时反馈。图片使用 ' + imageFiles.join('、') + '，复制与下载内嵌同一组图片，alt 与图片内容一致。React 从 ./components/fan-gallery 导入 FanGallery，传入 items（src、alt、可选 href），CSS 自动引入；静态页面引入 dist/fan-gallery.css 与 JS，LibraryFanGallery.mount(element,config,items)，返回 update/play/replay/finish/reset/getConfig/destroy，多实例独立，移除前 destroy 清理 RAF、观察器及事件。复制代码不带工作台和公共导航，源码包 Example.tsx 同步当前参数。保留 ReactDrops Component License 1.0、React 与 ReactDOM MIT 许可；再分发需遵守原许可。';
    }
    async function embed(url) {
        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(url, location.href).href, true)); let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return 'data:image/jpeg;base64,' + btoa(binary);
    }
    if (!cover) delivery = LibraryDelivery.register({
        id: 'fan-gallery', title: 'Fan Gallery · 扇形画廊', archive: true,
        readme: 'index.html 可离线打开，图片与 React 已内嵌。React 源码位于 components，Example.tsx 同步本次参数。npm install 后 npm run build。引入 dist 样式和脚本后调用 LibraryFanGallery.mount(element,config,items)，移除前 destroy。保留全部许可；ReactDrops Component License 1.0 对组件库及源码包再分发设有限制。图片仅供演示。',
        async bundle(archive = false) {
            const snapshot = { ...config }, appearance = stage.dataset.theme;
            const [css, js, embedded, license, reactLicense, reactDOMLicense] = await Promise.all([
                LibraryDelivery.read(new URL('dist/fan-gallery.css', location.href).href), LibraryDelivery.read(new URL('dist/fan-gallery.js', location.href).href),
                Promise.all(items.map(async item => ({ ...item, src: await embed(item.src) }))),
                ...['LICENSE.reactdrops.txt', 'LICENSE.react.txt', 'LICENSE.react-dom.txt'].map(file => LibraryDelivery.read(new URL(file, location.href).href)),
            ]);
            const background = appearance === 'dark' ? '#18181c' : '#ffffff', color = appearance === 'dark' ? '#f5f5f5' : '#18181c';
            const files = { 'LICENSE.reactdrops.txt': license, 'LICENSE.react.txt': reactLicense, 'LICENSE.react-dom.txt': reactDOMLicense };
            if (archive) {
                const names = ['components/fan-gallery.tsx', 'components/fan-layout.ts', 'components/fan-motion.ts', 'components/fan-playback.ts', 'components/viewport-playback.ts', 'components/fan-gallery.css', 'effect.tsx', 'build.mjs', 'package.json', 'package-lock.json', 'tsconfig.json'];
                Object.assign(files, Object.fromEntries(await Promise.all(names.map(async file => [file, await LibraryDelivery.read(new URL(file, location.href).href)]))), { 'dist/fan-gallery.js': js, 'dist/fan-gallery.css': css });
                const pkg = JSON.parse(files['package.json']); pkg.scripts.check = 'tsc --noEmit && node --check build.mjs'; files['package.json'] = JSON.stringify(pkg, null, 2);
                files['Example.tsx'] = ['im', 'port { useRef } fr', 'om "react";\nim', 'port { FanGallery, type FanGalleryHandle } fr', 'om "./components/fan-gallery";'].join('') + '\nconst items = ' + JSON.stringify(embedded) + ';\nexport function Example() { const gallery = useRef<FanGalleryHandle>(null); return <><FanGallery ref={gallery} {...' + JSON.stringify(snapshot) + '} items={items} />' + (snapshot.trigger === 'manual' ? '<button type="button" onClick={() => gallery.current?.replay()}>重新入场</button>' : '') + '</>; }';
            }
            return {
                html: '<div class="library-fan-embed" style="width:100%;min-width:0;color:' + color + ';background:' + background + '"><div data-library-fan-gallery></div>' + (snapshot.trigger === 'manual' ? '<button type="button" data-fan-play>重新入场</button>' : '') + '</div>',
                css: css + '\n.library-fan-embed>[data-fan-play]{display:block;margin:12px auto;padding:10px 18px;border:1px solid currentColor;border-radius:8px;font:inherit;color:inherit;background:transparent;cursor:pointer}.library-fan-embed>[data-fan-play]:focus-visible{outline:2px solid currentColor;outline-offset:4px}',
                js: '/* React / ReactDOM MIT licenses\n' + reactLicense.replace(/\*\//g, '* /') + '\n' + reactDOMLicense.replace(/\*\//g, '* /') + '\n*/\n' + js + '\n(() => { const config = ' + JSON.stringify(snapshot) + '; const items = ' + JSON.stringify(embedded) + '; document.querySelectorAll("[data-library-fan-gallery]").forEach(element => LibraryFanGallery.mount(element,config,items,element.parentElement.querySelector(":scope > [data-fan-play]"))); })();',
                files, prompt: prompt(snapshot, appearance), background,
            };
        }, prompt,
    });
    sync();
    window.addEventListener('pagehide', e => { if (e.persisted) runtime.finish(); else runtime.destroy(); });
})();
