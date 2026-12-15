/* Workbench controller: one LibraryLanyardBadge renderer serves preview, cover and delivery. */
(() => {
    'use strict';
    const $ = id => document.getElementById(id), cover = document.documentElement.hasAttribute('data-cover');
    const stage = $('preview-panel'), root = $('lanyard');
    const imageRoot = '../../../../assets/images/';
    const themes = { light: '#ffffff', dark: '#18181c' };
    const defaults = { ...LibraryLanyardBadge.defaults, image: 'white-butterfly-blue.jpg', background: themes.light };
    const ranges = { overlay: '%', textFloat: '%', textParallax: '%', textShadow: '%', strapDrop: '%', gravity: '%', damping: '%', swivel: '%', hoverNudge: '%', zoom: '%', restingYaw: '°' };
    const texts = ['brand', 'role', 'name', 'job', 'company'];
    const colors = ['textColor', 'cardBase', 'cardAccent', 'cardSecondary', 'strapColor', 'metalColor'];
    const config = { ...defaults };
    const runtimeConfig = () => ({ ...config, image: config.image.startsWith('data:') ? config.image : config.image ? imageRoot + config.image : '' });
    const effect = LibraryLanyardBadge.mount(root, runtimeConfig());
    root.libraryComponent = effect;
    let delivery, uploadVersion = 0, disposed = false, imageLabel = '蓝底白蝶';
    function imageNote(message, error = false) {
        $('image-status').textContent = message;
        $('image-status').dataset.state = error ? 'error' : 'info';
    }
    async function uploadImage(file) {
        if (!file) return;
        const version = ++uploadVersion;
        if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) { imageNote('请选择 PNG、JPG 或 WebP 图片', true); return; }
        imageNote('正在读取图片…');
        const url = URL.createObjectURL(file);
        try {
            const image = new Image(); image.src = url; await image.decode();
            if (disposed || version !== uploadVersion) return;
            const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            const data = file.type === 'image/jpeg' ? canvas.toDataURL('image/jpeg', .92) : canvas.toDataURL('image/png');
            imageLabel = file.name;
            apply({ image: data }); imageNote('当前图片：' + imageLabel);
        } catch {
            if (!disposed && version === uploadVersion) imageNote('无法读取这张图片，请重新上传 PNG、JPG 或 WebP 图片', true);
        } finally { URL.revokeObjectURL(url); }
    }

    function sync() {
        for (const [key, unit] of Object.entries(ranges)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100 + '%');
            $(key + '-output').value = config[key] + unit;
        }
        [...texts, ...colors].forEach(key => { $(key).value = config[key]; });
        $('draggable').checked = config.draggable;
        $('overlay').disabled = !config.image;
        $('clear-image').disabled = !config.image;
        delivery?.refresh();
    }
    function apply(patch) { Object.assign(config, patch); effect.update(runtimeConfig()); sync(); }
    Object.keys(ranges).forEach(key => $(key).addEventListener('input', event => apply({ [key]: Number(event.target.value) })));
    [...texts, ...colors].forEach(key => $(key).addEventListener('input', event => apply({ [key]: event.target.value })));
    $('upload-image').addEventListener('click', () => $('image').click());
    $('image').addEventListener('change', event => {
        const file = event.target.files?.[0]; event.target.value = ''; uploadImage(file);
    });
    $('clear-image').addEventListener('click', () => {
        uploadVersion++; imageLabel = ''; apply({ image: '' }); imageNote('当前卡面：无图片 · 渐变光环');
    });
    $('draggable').addEventListener('change', event => apply({ draggable: event.target.checked }));
    $('reset').addEventListener('click', () => {
        uploadVersion++; imageLabel = '蓝底白蝶'; $('image').value = ''; imageNote('当前图片：' + imageLabel);
        const background = themes[stage.dataset.theme] || themes.light;
        Object.assign(config, defaults, { background });
        effect.update(runtimeConfig()); effect.reset(); sync();
    });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); });
        apply({ background: themes[button.dataset.stageTheme] });
    }));

    function setTab(code) {
        effect.release(); stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, i) => { const active = Boolean(i) === code; tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; });
        if (code) delivery?.refresh();
    }
    if (!cover) {
        $('preview-tab').addEventListener('click', () => setTab(false));
        $('code-tab').addEventListener('click', () => setTab(true));
        document.querySelector('.tabs').addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : $('code-panel').hidden;
            setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
        });
    }
    if (cover) {
        let down = null;
        root.addEventListener('pointerdown', event => { down = { x: event.clientX, y: event.clientY }; });
        root.addEventListener('click', event => {
            if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) < 5) parent.postMessage({ type: 'library:cover-open' }, location.origin);
            down = null;
        });
        root.addEventListener('pointerleave', () => effect.release());
        addEventListener('blur', () => effect.release());
    }

    function prompt(snapshot = { ...config }) {
        if (snapshot.image.startsWith('data:')) snapshot = { ...snapshot, image: '用户上传图片（' + imageLabel + '）' };
        return '实现 Lanyard Badge · 挂绳工牌：参考 https://alert-business-169150.framer.app/ 的公开预览独立复刻。使用 three.js（WebGLRenderer、ACES 色调映射、RoomEnvironment 经 PMREM 生成环境光），场景由画面顶部外的固定锚点、编织挂绳、金属 D 形环与旋转龙虾扣、带圆孔和金属鸡眼的圆角工牌组成。'
            + '挂绳为沿二次贝塞尔（锚点 → 滞后中点 → D 形环横杆）逐帧更新的圆角扁带，末端绕过横杆向后折回，横向罗纹画布纹理同时作为凹凸贴图，颜色 ' + snapshot.strapColor + '。金属颜色 ' + snapshot.metalColor + '。'
            + '卡片 2.56×3.68 世界单位，挤出厚度带倒角；卡面画布 1024×1472：' + (snapshot.image ? '使用照片 ' + snapshot.image + '（cover 裁切），上下叠加深色渐变遮罩 ' + snapshot.overlay + '%' : '底色 ' + snapshot.cardBase + '，下方偏移的径向渐变光环（强调色 ' + snapshot.cardAccent + '、中间色 ' + snapshot.cardSecondary + '）') + '，叠加细网格与内描边。'
            + '文字分两层透明画布浮在卡面前方：活动名称“' + snapshot.brand.replace(/\n/g, ' / ') + '”、姓名“' + snapshot.name.replace(/\n/g, ' / ') + '”、职位“' + snapshot.job + '”、公司“' + snapshot.company + '”为一层，身份“' + snapshot.role + '”大标题为更靠前的一层，颜色 ' + snapshot.textColor + '；第三层是两层文字的模糊黑色剪影，作为投影贴在卡面。浮起 ' + snapshot.textFloat + '%、视差 ' + snapshot.textParallax + '%、投影 ' + snapshot.textShadow + '%。'
            + '活动名称位于卡面左上角，1024×1472 文字画布中首行中心为 (88, 136)，行距 42px；身份标题保持左对齐，中心位于卡面高度的 72%，下方保留姓名与职位信息。'
            + '物理：金属扣受弹簧回到锚点下方（挂绳长度 ' + snapshot.strapDrop + '%），重力 ' + snapshot.gravity + '% 决定刚度，空气阻尼 ' + snapshot.damping + '%，挂绳最长拉伸 1.35 倍；中点以独立弹簧滞后；卡片在挂扣下方有滚转、俯仰、偏航三个角弹簧，挂扣自由度 ' + snapshot.swivel + '%，静止偏航 ' + snapshot.restingYaw + '°。按住卡面（射线检测）拖拽时挂扣跟随指针并保留手速，松手后自然摆回；悬停推动 ' + snapshot.hoverNudge + '%（鼠标扫过卡面按移动方向轻推）；指针位置让卡片与浮字轻微转向，移出回正；拖拽 ' + (snapshot.draggable ? '开启' : '关闭') + '。'
            + '左右方向键轻推一次；从卡面开始的触摸阻止页面滚动，其余触摸保持滚动；失焦、取消时释放拖拽。减少动态效果时阻尼加倍并关闭悬停推动。不加入自动演示、闲置摆动或模拟输入；运动收敛后停止 requestAnimationFrame。用 ResizeObserver 适配容器、IntersectionObserver 在离屏时暂停。提供 mount(root, config) 返回 update/getConfig/reset/release/destroy，多实例独立，destroy 释放事件、观察器、动画帧、几何体、材质、纹理与 WebGL 上下文。背景色 ' + snapshot.background + '。当前参数：' + JSON.stringify(snapshot) + '。';
    }
    async function embed(url, mime) {
        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(url, location.href).href, true)); let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return 'data:' + mime + ';base64,' + btoa(binary);
    }
    if (!cover) delivery = LibraryDelivery.register({
        id: 'lanyard-badge', title: 'Lanyard Badge · 挂绳工牌',
        async bundle() {
            const snapshot = { ...config };
            const [css, js, license, font, image] = await Promise.all([
                LibraryDelivery.read(new URL('lanyard.css', location.href).href), LibraryDelivery.read(new URL('dist/lanyard-badge.js', location.href).href),
                LibraryDelivery.read(new URL('LICENSE.three.txt', location.href).href), LibraryDelivery.fontCSS(),
                snapshot.image.startsWith('data:') ? Promise.resolve(snapshot.image) : snapshot.image ? embed(imageRoot + snapshot.image, 'image/jpeg') : Promise.resolve('')
            ]);
            const settings = { ...snapshot, image, fontFamily: 'LibraryButtonInter, Inter, system-ui, -apple-system, "Segoe UI", sans-serif' };
            const init = '\n(() => {\n  const config = ' + JSON.stringify(settings) + ';\n  document.querySelectorAll(".library-lanyard").forEach(root => { root.libraryComponent?.destroy(); root.libraryComponent = LibraryLanyardBadge.mount(root, config); });\n})();';
            return {
                html: '<div class="library-lanyard"></div>',
                css: font + '\n' + css + '\n.library-lanyard{background:' + snapshot.background + '}',
                js: '/* three.js MIT license\n' + license.replace(/\*\//g, '* /') + '\n*/\n' + js + init,
                background: stage.dataset.theme === 'dark' ? '#18181c' : '#f7f7f8'
            };
        },
        prompt
    });
    sync();
    const destroy = effect.destroy.bind(effect);
    effect.destroy = () => { disposed = true; uploadVersion++; destroy(); };
    addEventListener('pagehide', event => { if (!event.persisted) effect.destroy(); });
})();
