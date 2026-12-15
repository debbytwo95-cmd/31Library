(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryHangingCarousel.defaults };
    const root = $('hanging-carousel'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    // Covers live inside the scrolling index: the wheel keeps scrolling the index.
    if (cover) config.wheel = false;
    const projects = [
        ['apple-gradient-blur.jpg','Afterglow','Photography','2026'], ['orange-petals-macro.jpg','Petal Study','Motion','2025'],
        ['red-flower-motion-blur.jpg','Soft Static','Motion','2025'], ['yellow-lily-sky.jpg','Golden Hour','Photography','2024'],
        ['face-orange-petals-blur.jpg','Quiet Light','Branding','2025'], ['peach-gradient-blur.jpg','Daydream','Web Design','2026'],
        ['orange-lily-blur.jpg','Wild Bloom','Photography','2023'], ['white-flower-motion-blur.jpg','Paper Moon','E-commerce','2025'],
        ['coral-bloom-grain.jpg','Coral Notes','Web Design','2024'], ['peach-flower-blur.jpg','Pale Signal','Branding','2023'],
        ['pink-petals-motion-blur.jpg','Small Hours','Motion','2026'], ['doves-orange-silhouette.jpg','Open Circle','E-commerce','2024']
    ];
    const items = projects.map(([file,title,category,year]) => ({ src:'../../../../assets/images/' + file,title,category,year }));
    const runtime = LibraryHangingCarousel.mount(root,config,items);
    let codeVisible = false, delivery;
    const units = { cardWidth:'px',radius:'px',stringLength:'px',stringWidth:'px',tilt:'°',depth:'°',swing:'°',sway:'%',stiffness:'',damping:'',breeze:'%' };
    function sync() {
        runtime.update(config);
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress',(100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]),Object.assign(document.createElement('span'),{ textContent:unit }));
        }
        $('aspect').value = config.aspect;
        $('showText').checked = config.showText; $('hoverSwitch').checked = config.hoverSwitch;
        if (codeVisible) delivery?.refresh();
    }
    if (!cover) {
        Object.keys(units).forEach(key => $(key).addEventListener('input',event => { config[key] = Number(event.target.value); sync(); }));
        $('aspect').addEventListener('change',event => { config.aspect = event.target.value; sync(); });
        $('showText').addEventListener('change',event => { config.showText = event.target.checked; sync(); });
        $('hoverSwitch').addEventListener('change',event => { config.hoverSwitch = event.target.checked; sync(); });
        $('reset').addEventListener('click',() => { Object.assign(config,LibraryHangingCarousel.defaults); sync(); runtime.reset(); });
        document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click',() => {
            stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
            document.querySelectorAll('[data-stage-theme]').forEach(other => {
                other.classList.toggle('selected',other === button); other.setAttribute('aria-pressed',String(other === button));
            });
            if (codeVisible) delivery?.refresh();
        }));
        const setTab = code => {
            codeVisible = code; runtime.settle(); stage.hidden = code; $('code-panel').hidden = !code;
            [$('preview-tab'),$('code-tab')].forEach((tab,index) => {
                const active = Boolean(index) === code; tab.classList.toggle('selected',active); tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1;
            });
            if (code) delivery?.refresh();
        };
        $('preview-tab').addEventListener('click',() => setTab(false)); $('code-tab').addEventListener('click',() => setTab(true));
        document.querySelector('.tabs').addEventListener('keydown',event => {
            if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
            event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
            setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
        });
    }
    function prompt(snapshot = { ...config },appearance = root.dataset.appearance) {
        return '实现 Hanging Carousel · 悬挂轮播：白色页面中央是一条循环的纵向挂链，图片卡片（圆角，无投影）首尾相接，指针靠近的两张卡片之间才拉出绳子，当前项目居中，上一张与下一张从画面上下边缘斜着探出；文字默认隐藏（showText 为 false）：演示区只显示挂链，挂链居中并占满高度，切换项目时由屏幕阅读器播报；showText 为 true 时，左侧中线显示两位编号与项目名，右侧中线显示分类与年份，右上角为项目名称竖排列表（未选中浅灰、当前项深色）。主题 ' + appearance + '。当前配置 ' + JSON.stringify(snapshot) + '。'
            + 'cardWidth 卡片宽度、radius 圆角、stringLength 两卡之间的绳长均为 760px 高演示区下的 px，按 min(容器高/760, 容器宽/640) 等比缩放；aspect 为卡片宽高比；tilt 为每偏离中心一格的静止倾角（rotateZ，度，上负下正）；depth 为相邻卡片的透视纵深（rotateX，度，随偏移平方增长，透视 1400px）；'
            + 'stiffness / damping 为整条挂链切换弹簧的刚度与阻尼（单位为格），速度上限每秒 14 格；swing 为摆动幅度（度），每张卡片的目标角度 = clamp(挂链速度 × swing / 4, ±swing)，摆动弹簧刚度 260（各卡 ±14%），sway 为其阻尼比（%），并以顶部绳点为支点摆动，停下后过冲并摆几下回到静止；breeze 为风动强度（%），指针经过时按水平速度与高斯距离衰减推动附近卡片的角速度与侧移。'
            + '绳子粗细由指针远近决定：取指针到上卡底部与下卡顶部连接点连线（线段）的距离 d，换算到 760px 基准，目标粗细 = clamp(1 − d / 250, 0, 1)；指针在两卡之间时最粗，在卡片中央约一半，超过 250px 为 0。实际粗细向目标指数趋近，变粗时间常数 0.4 秒、变细 0.33 秒；目标超过 0.08 时出现一根约 1px 的细线再变粗，目标与实际都低于 0.06 时断开；指针静止且粗细到位后停止动画循环；离开组件后全部变细断开；轻触两卡之间同样会连接。两端细颈随粗细等比缩放，没有绳子时缩为 0，卡片边缘保持平整。stringWidth 为最大绳宽（760px 基准下的 px），绳子从卡片边缘连到下一张卡片边缘，中段收窄约 30%，按当前长度与静止长度之比的 1.5 次方变细，挂链快速移动时再变细，最细为原宽的 25%（只用 scaleX，不改宽度）；卡片顶、底边各有一段内凹的细颈（宽 20 + 2.2 × 绳宽，高 10 + 0.8 × 绳宽），细颈窄端是与绳端等宽的直颈（尖端切线竖直、底部切线水平），横向缩放与绳子相同、纵向随绳宽变化，并以底边为原点 skewX 倾向绳子方向，使绳与细颈平滑相接；挂链移动越快细颈越短。绳子与细颈取样图片可见裁切边缘颜色：边缘中段 4 个色样，绳子从上卡底边中心色渐变到下卡顶边中心色，细颈尖端为同一中心色，向底部渐变到边缘 4 色横向渐变；hoverSwitch 控制显示文字时悬停列表即切换。挂链到位后左右文字以压扁淡出、淡入方式更换，快速经过多个项目不逐个刷新。'
            + '输入：显示文字时悬停或点击列表（按列表顺序移动）、演示区滚轮逐项前后（阈值 40px，每 140ms 至多一步）、点击上下露出的卡片、方向键与 Home／End；所有输入只重设弹簧目标，不排队，中途反向平滑转向；触屏轻触列表或卡片，不拦截纵向页面滚动。减少动态效果时取消移动与摆动，场景与文字淡入切换，绳子出现和断开只做 0.25 秒透明度渐变，粗细直接取目标值，风动关闭。'
            + '只写 transform 与 opacity，静止后停止 requestAnimationFrame。原生 HTML/CSS/JavaScript、ResizeObserver、Web Animations API，无第三方依赖；Vue 3 + Vite 挂载且卸载清理。明确容器高度后引入 carousel.css 与 effect.js，LibraryHangingCarousel.mount(root,config,items)，items 含 src/title/category/year；API 为 update/goTo/next/prev/reset/settle/getConfig/destroy，切换派发 hangingchange，多实例独立，重复挂载先销毁。无自动播放、虚拟光标或模拟输入；封面移入摆到下一项、移出摆回首项。'
            + '使用 assets/images/ 现有 12 张图片及示例项目名，交付内嵌图片、Inter 字体和 SIL OFL 许可，可离线打开；图片版权归原作者。不要带入导航、参数面板或封面跳转。动效参考 Yousuf Soomro 的作品集录屏，独立实现。';
    }
    if (cover) {
        const back = () => runtime.goTo(0);
        root.addEventListener('pointerenter',event => { if (event.isTrusted && event.pointerType === 'mouse') runtime.next(); });
        root.addEventListener('pointerleave',back); document.addEventListener('pointerleave',back); window.addEventListener('blur',back);
        let downX = 0, downY = 0;
        root.addEventListener('pointerdown',event => { downX = event.clientX; downY = event.clientY; });
        root.addEventListener('click',event => { if (event.isTrusted && Math.hypot(event.clientX - downX,event.clientY - downY) < 6) parent.postMessage({ type:'library:cover-open' },location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'hanging-carousel',title:'Hanging Carousel · 悬挂轮播',
            async bundle() {
                const snapshot = { ...config },appearance = root.dataset.appearance;
                const base64 = buffer => { let binary = ''; new Uint8Array(buffer).forEach(byte => { binary += String.fromCharCode(byte); }); return btoa(binary); };
                const [styles,effect,font,license,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('carousel.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),
                    LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),
                    LibraryDelivery.read(new URL('../../../../assets/fonts/INTER-OFL.txt',location.href).href),
                    Promise.all(items.map(async item => ({ ...item,src:'data:image/jpeg;base64,' + base64(await LibraryDelivery.read(new URL(item.src,location.href).href,true)) })))
                ]);
                const serialized = value => JSON.stringify(value).replaceAll('<','\\u003c');
                const face = '/* Inter font license\n' + license.replace(/\*\//g,'* /') + '\n*/\n@font-face{font-family:LibraryHangingInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + base64(font) + ') format("truetype")}';
                return {
                    html:'<div class="library-hanging" data-appearance="' + appearance + '" style="height:620px"></div>',
                    css:face + '\n' + styles.replaceAll('font-family:Inter,','font-family:LibraryHangingInter,Inter,'),
                    js:'/* Images: 31Library assets/images; rights retained by original creators. */\n' + effect + '\n(() => {\n const config = ' + serialized(snapshot) + ';\n const items = ' + serialized(embedded) + ';\n document.querySelectorAll(".library-hanging").forEach(root => LibraryHangingCarousel.mount(root,config,items));\n})();',
                    prompt:prompt(snapshot,appearance),background:appearance === 'dark' ? '#18181c' : '#f7f7f8'
                };
            },prompt
        });
    }
    sync();
})();
