(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryOrbitGallery.defaults };
    const root = $('orbit-gallery'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const images = [
        ['apple-gradient-blur.jpg','红苹果柔焦渐变'], ['orange-petals-macro.jpg','橙色花瓣微距'],
        ['red-flower-motion-blur.jpg','红色花影动态模糊'], ['yellow-lily-sky.jpg','黄色百合与蓝天'],
        ['face-orange-petals-blur.jpg','橙色花影中的侧脸'], ['peach-gradient-blur.jpg','粉橙渐变柔焦'],
        ['orange-lily-blur.jpg','橙色百合柔焦'], ['white-flower-motion-blur.jpg','白色花朵动态模糊'],
        ['coral-bloom-grain.jpg','珊瑚色花蕊颗粒渐变'], ['peach-flower-blur.jpg','浅橙花朵与蓝天柔焦'],
        ['pink-petals-motion-blur.jpg','粉色花瓣动态模糊'],
        ['vitality-orange-poster.jpg','活力橙色海报'], ['growth-green-poster.jpg','成长绿色海报'],
        ['white-butterfly-blue.jpg','蓝底白蝶'], ['star-multicolor-gradient.jpg','彩色渐变星形'],
        ['clarity-blue-poster.jpg','清晰蓝色海报'], ['connection-pink-poster.jpg','联结粉色海报']
    ];
    const items = images.map(([file,title]) => ({ src:'../../../../assets/images/' + file, title, category:'示例摄影' }));
    const runtime = root.libraryComponent = LibraryOrbitGallery.mount(root,config,items);
    let codeVisible = false, delivery;
    const units = { count:'张', spread:'%', size:'px', depth:'%', sensitivity:'%', duration:'ms' };
    function sync() {
        runtime.update(config);
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', (100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(units).forEach(key => $(key).addEventListener('input', event => { config[key] = Number(event.target.value); sync(); }));
    $('reset').addEventListener('click', () => { Object.assign(config,LibraryOrbitGallery.defaults); sync(); runtime.reset(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected',other === button); other.setAttribute('aria-pressed',String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.close(); stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'),$('code-tab')].forEach((tab,index) => {
            const active = Boolean(index) === code; tab.classList.toggle('selected',active); tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false)); $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    function prompt(snapshot = { ...config }, appearance = root.dataset.appearance) {
        return '制作 Orbit Gallery · 环绕画廊。纯色 ' + appearance + ' 背景，竖幅作品图以黄金角分布到球面，图像始终朝前，按深度进行透视缩放和遮挡排序。当前参数：作品数量 ' + snapshot.count + ' 张（素材循环分配），空间展开 ' + snapshot.spread + '%，桌面基准作品宽度 ' + snapshot.size + ' px，透视纵深 ' + snapshot.depth + '%，指针灵敏度 ' + snapshot.sensitivity + '%，聚焦时长 ' + snapshot.duration + ' ms。小屏按可用空间等比缩小。鼠标位置驱动轻微球面视差，水平拖拽旋转，方向键旋转，Home 复位；画廊取得焦点后滚轮旋转，其余时候保留页面滚动。点击或 Enter/空格将作品放大居中，其他作品淡出至 5.5%；再次点击、空白、关闭按钮或 Escape 退出。悬停位移用指数缓动跟随，停止后收敛并终止动画帧；移出收回临时视差，保留主动旋转角度。触屏保留纵向滚动，取消/失焦清除拖拽。无自动旋转、闲置循环、虚拟光标、声音及自动播放视频。减少动态效果时关闭悬停视差与过渡。原生 HTML/CSS/JavaScript、ResizeObserver、Web Animations API，无第三方运行库。使用 LibraryOrbitGallery.mount(root,config,items)，提供 update/reset/close/getConfig/destroy，多实例隔离且重复挂载先销毁。图片与 Inter 字体内嵌，附字体许可，示例图片统一从仓库 assets/images/ 选取，使用该目录现有的 12 张图片循环分配；封面、预览和交付保持一致。图片由仓库维护者提供，版权归原作者，对外发布前请替换或确认授权。不要把导航、工作台和封面跳转放入组件代码。';
    }
    if (cover) {
        document.addEventListener('pointerleave', () => runtime.reset());
        window.addEventListener('blur', () => runtime.reset());
    } else {
        delivery = LibraryDelivery.register({
            id:'orbit-gallery', title:'Orbit Gallery · 环绕画廊',
            async bundle() {
                // Capture the parameters before reading asynchronous resources.
                const snapshot = { ...config }, appearance = root.dataset.appearance;
                const [styles,effect,font,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('gallery.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href), LibraryDelivery.fontCSS(),
                    Promise.all(items.map(async item => {
                        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true));
                        let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
                        return { ...item, src:'data:image/' + (item.src.endsWith('.webp') ? 'webp' : 'jpeg') + ';base64,' + btoa(binary) };
                    }))
                ]);
                return {
                    html:'<div class="library-orbit-gallery" data-appearance="' + appearance + '"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryOrbitInter') + '\n' + styles.replaceAll('Inter,','LibraryOrbitInter,Inter,'),
                    js:'/* Sample images: 31Library assets/images (see assets/images/README.md). Rights retained by original creators; replace or confirm permission before publication. */\n' + effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n const items = ' + JSON.stringify(embedded) + ';\n document.querySelectorAll(".library-orbit-gallery").forEach(root => {\n  root.libraryComponent = LibraryOrbitGallery.mount(root,config,items);\n });\n})();',
                    prompt:prompt(snapshot,appearance), background:appearance === 'dark' ? '#171717' : '#fff'
                };
            }, prompt
        });
    }
    sync();
})();
