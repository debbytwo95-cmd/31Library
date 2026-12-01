const controlsURL = new URL('./controls.js', import.meta.url);
controlsURL.search = new URL(import.meta.url).search;
const { numericControls, presets, imageLibrary, defaultItems, resizeItems, currentPreset } = await import(/* @vite-ignore */ controlsURL.href);

(() => {
    'use strict';
    const $ = id => document.getElementById(id), cover = document.documentElement.hasAttribute('data-cover');
    const config = { ...LibraryFanGallery.defaults }, stage = $('preview-panel'), root = $('fan-gallery');
    let items = defaultItems.map(item => ({ ...item })), drafts = items.map(item => ({ ...item }));
    let layoutInfo, guideDirection;
    const runtime = LibraryFanGallery.mount(root, {
        ...config, ...(cover ? { trigger: 'manual' } : {}),
        onLayout(info) { layoutInfo = info; updateFitNote(); },
    }, items);
    if (cover) runtime.finish();
    let codeVisible = false, delivery;
    function updateFitNote() {
        if (!layoutInfo || stage.hidden || root.clientWidth <= 0) return;
        const fitted = layoutInfo.spacing < layoutInfo.requestedSpacing - 0.001;
        $('fan-fit-note').textContent = fitted || layoutInfo.scale < 0.999
            ? `当前容器按中心间距 ${layoutInfo.spacing.toFixed(2)} 卡宽显示，卡片缩放 ${Math.round(layoutInfo.scale * 100)}%；请求值保留在参数与交付中。` : '';
    }
    function updateGuides() {
        for (const direction of ['down', 'up']) {
            const guide = document.querySelector(`[data-guide="${direction}"]`);
            const value = direction === 'down' ? config.viewportStart : config.viewportStartUp ?? Number((100 - config.viewportStart).toFixed(2));
            guide.style.top = `clamp(1px, ${value}vh, calc(100vh - 1px))`;
            guide.querySelector('b').textContent = value + '%';
            guide.dataset.atTop = String(value < 8);
            guide.classList.toggle('is-active', config.viewportStartUp === undefined || guideDirection === direction);
        }
    }
    function showGuides(direction) {
        if (cover || config.trigger !== 'scroll') return;
        guideDirection = direction; updateGuides(); $('fan-viewport-guides').hidden = false;
    }
    function hideGuides() { guideDirection = null; $('fan-viewport-guides').hidden = true; }
    function onGuideBlur(event) {
        if (!(event.relatedTarget instanceof HTMLInputElement) || !event.relatedTarget.id.startsWith('viewportStart')) hideGuides();
    }
    function sync() {
        numericControls.forEach(({ key }) => {
            const value = config[key] ?? Number((100 - config.viewportStart).toFixed(2));
            const input = $(key); input.value = value;
            input.style.setProperty('--progress', 100 * (value - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            if (document.activeElement !== $(key + '-number')) $(key + '-number').value = value;
            $(key + '-output').textContent = value;
        });
        for (const key of ['stackFrom', 'entrance', 'trigger']) $(key).value = config[key];
        const preset = currentPreset(config); $('custom-preset').hidden = preset !== 'custom'; $('preset').value = preset;
        $('count').value = items.length;
        $('once').checked = config.once;
        $('separateScroll').checked = config.viewportStartUp !== undefined;
        document.querySelectorAll('[data-scroll-control]').forEach(row => row.hidden = config.trigger !== 'scroll' || row.dataset.parameter === 'viewportStartUp' && config.viewportStartUp === undefined);
        $('viewportStart').labels[0].firstChild.textContent = config.viewportStartUp === undefined ? '滚动入场线（%）' : '向下滚动入场线（%）';
        for (let i = 1; i <= 15; i++) {
            $('image-' + i).closest('.fan-image-row').hidden = i > drafts.length;
            if (drafts[i - 1] && document.activeElement !== $('image-' + i)) $('image-' + i).value = drafts[i - 1].src;
        }
        if (config.trigger !== 'scroll') hideGuides();
        else if (guideDirection) updateGuides();
        updateFitNote();
    }
    function apply() { runtime.update({ ...config, viewportStartUp: config.viewportStartUp }); sync(); if (codeVisible) delivery?.refresh(); }
    numericControls.forEach(control => {
        const { key, min, max, step } = control, range = $(key), number = $(key + '-number');
        // Like the source customizer, typed values keep their precision; step applies to sliders and arrow keys.
        const normalize = value => Number(Math.min(max, Math.max(min, value)).toFixed(8));
        range.addEventListener('input', () => { config[key] = Number(range.value); number.value = range.value; number.removeAttribute('aria-invalid'); apply(); if (key.startsWith('viewportStart')) runtime.finish(); });
        number.addEventListener('input', () => {
            const value = number.valueAsNumber, valid = number.value.trim() !== '' && Number.isFinite(value) && value >= min && value <= max;
            number.setAttribute('aria-invalid', String(!valid));
            if (valid) { config[key] = normalize(value); apply(); if (key.startsWith('viewportStart')) runtime.finish(); }
        });
        number.addEventListener('blur', event => {
            const value = number.valueAsNumber;
            if (Number.isFinite(value)) config[key] = normalize(value);
            number.value = config[key] ?? Number((100 - config.viewportStart).toFixed(2)); number.removeAttribute('aria-invalid'); apply(); onGuideBlur(event);
        });
        number.addEventListener('keydown', event => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault(); config[key] = normalize((config[key] ?? 100 - config.viewportStart) + (event.key === 'ArrowUp' ? step : -step));
                number.value = config[key]; number.removeAttribute('aria-invalid'); apply(); if (key.startsWith('viewportStart')) runtime.finish();
            }
            if (event.key === 'Enter') number.blur();
            if (event.key === 'Escape') { number.value = config[key] ?? Number((100 - config.viewportStart).toFixed(2)); number.blur(); }
        });
        if (key.startsWith('viewportStart')) for (const input of [range, number]) {
            const direction = key === 'viewportStart' ? 'down' : 'up';
            input.addEventListener('pointerdown', () => showGuides(direction));
            input.addEventListener('keydown', event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) showGuides(direction); });
            input.addEventListener('keyup', hideGuides); input.addEventListener('blur', onGuideBlur);
        }
    });
    for (const key of ['stackFrom', 'entrance', 'trigger']) $(key).addEventListener('change', e => {
        config[key] = e.target.value; apply();
        if (key === 'entrance' || key === 'trigger' && config.trigger === 'auto') runtime.replay();
        else if (key === 'trigger') runtime.finish();
    });
    $('preset').addEventListener('change', () => {
        const preset = presets.find(preset => preset.value === $('preset').value);
        if (!preset) return;
        Object.assign(config, preset.values, { cardWidth: config.cardWidth }); apply(); runtime.replay();
    });
    $('count').addEventListener('change', () => {
        items = resizeItems(items, Number($('count').value)); drafts = resizeItems(drafts, items.length);
        runtime.update({ items }); runtime.finish(); sync(); if (codeVisible) delivery?.refresh();
    });
    $('separateScroll').addEventListener('change', () => {
        if ($('separateScroll').checked) config.viewportStartUp = Number((100 - config.viewportStart).toFixed(2));
        else delete config.viewportStartUp;
        apply(); runtime.finish();
    });
    $('once').addEventListener('change', e => { config.once = e.target.checked; apply(); runtime.finish(); });
    for (let i = 1; i <= 15; i++) $('image-' + i).addEventListener('input', () => { if (drafts[i - 1]) drafts[i - 1].src = $('image-' + i).value; $('image-' + i).removeAttribute('aria-invalid'); $('fan-image-status').textContent = '图片尚未应用。'; });
    $('apply-images').addEventListener('click', () => {
        const selected = drafts.map(item => {
            try { const url = new URL(item.src.trim(), location.href); return imageLibrary.find(image => new URL(image.src, location.href).href === url.href); }
            catch { return undefined; }
        });
        selected.forEach((item, index) => $('image-' + (index + 1)).setAttribute('aria-invalid', String(!item)));
        if (selected.some(item => !item)) { $('fan-image-status').textContent = '请选择公共 assets/images 图片库中实际存在的图片路径。'; return; }
        items = selected.map(item => ({ ...item })); drafts = items.map(item => ({ ...item })); runtime.update({ items }); sync();
        $('fan-image-status').textContent = `已应用 ${items.length} 张图片。`; if (codeVisible) delivery?.refresh();
    });
    $('reset-images').addEventListener('click', () => {
        items = defaultItems.map(item => ({ ...item })); drafts = items.map(item => ({ ...item })); runtime.update({ items }); runtime.finish(); sync();
        $('fan-image-status').textContent = '已恢复五张默认图片。'; document.querySelectorAll('.fan-image-row input').forEach(input => input.removeAttribute('aria-invalid')); if (codeVisible) delivery?.refresh();
    });
    $('replay').addEventListener('click', () => runtime.replay());
    $('reset').addEventListener('click', () => {
        delete config.viewportStartUp; Object.assign(config, LibraryFanGallery.defaults);
        items = defaultItems.map(item => ({ ...item })); drafts = items.map(item => ({ ...item }));
        runtime.update({ items }); runtime.reset(); hideGuides(); sync(); $('fan-image-status').textContent = '';
        document.querySelectorAll('.settings [aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
        if (codeVisible) delivery?.refresh();
    });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; if (code) { runtime.finish(); hideGuides(); } stage.hidden = code; $('code-panel').hidden = !code;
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
    function prompt(snapshot = { ...config }, appearance = stage.dataset.theme, selectedItems = items.map(item => ({ ...item }))) {
        return '接入 ReactDrops Fan Gallery · 扇形画廊。使用 React、ReactDOM 与组件 CSS，无其他动画依赖。' + selectedItems.length + ' 张等尺寸卡片沿对称曲线排列；spacing 是中心距离/卡宽，curve 控制外卡下落，tilt 为外倾角度（度），stackFrom 为前方叠放侧。悬停固定横向槽位或聚焦时，卡片抬起 lift px、转正并置顶；左右两侧分别整体让位，按所有旋转卡片边缘求无重叠距离，再加入 spread 卡宽留白，每张卡片独立临界阻尼弹簧，hoverSpeed 为秒。六种入场 stack/deal/rise/flip/circular/deck；speed 是弹簧节奏并非固定时长，stagger 为秒，bounce 为 0–1 弹性，cardWidth/radius/lift 为 px，aspectRatio 为宽/高。当前参数：' + JSON.stringify(snapshot, null, 2) + '。演示主题：' + appearance + '。auto 挂载时入场，scroll 在 viewportStart 百分比触发，once 控制仅一次；viewportStartUp 可独立设置向上入场线，省略时为 100 - viewportStart，两者都从视口顶部量起。手动按钮调用 ref.replay，hover 支持真实指针与聚焦。不添加自动巡演、模拟指针或闲置循环。窄屏先将 spacing 压至请求值 40%，再等比缩小卡片；悬停不缩小扇形。Tab、左右方向键、Home/End、Escape，触屏轻触选择、外侧轻触/取消清除，失焦清除临时状态；减少动态效果直接到终态且即时反馈。已应用的图片及描述：' + JSON.stringify(selectedItems) + '。复制与下载内嵌同一组已应用的图片；未应用的编辑不进入交付，alt 与图片内容一致。React 从 ./components/fan-gallery 导入 FanGallery，传入 items（src、alt、可选 href），CSS 自动引入；静态页面引入 dist/fan-gallery.css 与 JS，LibraryFanGallery.mount(element,config,items)，返回 update/play/replay/finish/reset/getConfig/destroy，多实例独立，移除前 destroy 清理 RAF、观察器及事件。复制代码不带工作台和公共导航，源码包 Example.tsx 同步当前参数。保留 ReactDrops Component License 1.0、React 与 ReactDOM MIT 许可；再分发需遵守原许可。';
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
            const snapshot = { ...config }, appearance = stage.dataset.theme, selectedItems = items.map(item => ({ ...item }));
            const [css, js, embedded, license, reactLicense, reactDOMLicense] = await Promise.all([
                LibraryDelivery.read(new URL('dist/fan-gallery.css', location.href).href), LibraryDelivery.read(new URL('dist/fan-gallery.js', location.href).href),
                Promise.all(selectedItems.map(async item => ({ ...item, src: await embed(item.src) }))),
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
                files, prompt: prompt(snapshot, appearance, selectedItems), background,
            };
        }, prompt,
    });
    sync();
    for (const event of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(event, hideGuides);
    function onPageHide(event) { hideGuides(); if (event.persisted) runtime.finish(); else destroy(); }
    function destroy() {
        hideGuides(); runtime.destroy();
        for (const event of ['pointerup', 'pointercancel', 'blur']) window.removeEventListener(event, hideGuides);
        window.removeEventListener('pagehide', onPageHide); delete root.libraryComponent;
    }
    root.libraryComponent = { destroy };
    window.addEventListener('pagehide', onPageHide);
})();
