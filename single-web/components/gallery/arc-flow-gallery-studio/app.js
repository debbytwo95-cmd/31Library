(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryArcFlow.defaults };
    const root = $('arc-flow-gallery'), stage = $('preview-panel'), cover = document.documentElement.hasAttribute('data-cover');
    const images = [
        ['apple-gradient-blur.jpg','红苹果柔焦渐变'], ['orange-petals-macro.jpg','橙色花瓣微距'], ['red-flower-motion-blur.jpg','红色花影动态模糊'],
        ['yellow-lily-sky.jpg','黄色百合与蓝天'], ['face-orange-petals-blur.jpg','橙色花影中的侧脸'], ['peach-gradient-blur.jpg','粉橙渐变柔焦'],
        ['orange-lily-blur.jpg','橙色百合柔焦'], ['white-flower-motion-blur.jpg','白色花朵动态模糊'], ['coral-bloom-grain.jpg','珊瑚色花蕊颗粒渐变'],
        ['peach-flower-blur.jpg','浅橙花朵与蓝天柔焦'], ['pink-petals-motion-blur.jpg','粉色花瓣动态模糊'], ['doves-orange-silhouette.jpg','橙色人影与白鸽']
    ];
    const items = images.map(([file,alt]) => ({ src:'../../../../assets/images/' + file,alt }));
    if (cover) Object.assign(config,{ clickOpen:false,autoIntro:false,autoScroll:false });
    const runtime = LibraryArcFlow.mount(root,config,items), events = [];
    const listen = (node,name,fn,options) => { node.addEventListener(name,fn,options); events.push(() => node.removeEventListener(name,fn,options)); };
    let codeVisible = false, delivery;
    const units = {
        cardWidth:'px',cardHeight:'px',gap:'px',curvature:'%',corner:'px',momentum:'%',smoothing:'%',dragSpeed:'%',wheelSpeed:'%',
        speed:'px/s',introDuration:'s',introRing:'px',introCard:'px'
    };
    const shown = (key,value) => key === 'introDuration' ? (value / 10).toFixed(1) : String(value);
    function sync() {
        runtime.update(config);
        if (cover) return;
        $('autoIntro').checked = config.autoIntro; $('autoScroll').checked = config.autoScroll; $('clickOpen').checked = config.clickOpen; $('direction').value = config.direction;
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress',100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(shown(key,config[key])),Object.assign(document.createElement('span'),{ textContent:unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    if (!cover) {
        Object.keys(units).forEach(key => listen($(key),'input',event => { config[key] = Number(event.target.value); sync(); }));
        ['autoIntro','autoScroll','clickOpen'].forEach(key => listen($(key),'change',event => { config[key] = event.target.checked; sync(); }));
        listen($('direction'),'change',event => { config.direction = event.target.value; sync(); });
        listen($('play-intro'),'click',event => { if (!event.isTrusted) return; if (codeVisible) setTab(false); runtime.playIntro(); });
        listen($('reset'),'click',() => { Object.assign(config,LibraryArcFlow.defaults); sync(); runtime.reset(); });
    }
    document.querySelectorAll('[data-stage-theme]').forEach(button => listen(button,'click',() => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected',other === button); other.setAttribute('aria-pressed',String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.settle(); stage.hidden = code; $('code-panel').hidden = !code;
        if (!code) runtime.resume();
        [$('preview-tab'),$('code-tab')].forEach((tab,index) => {
            const active = Boolean(index) === code; tab.classList.toggle('selected',active); tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    if (!cover) {
        listen($('preview-tab'),'click',() => setTab(false)); listen($('code-tab'),'click',() => setTab(true));
        listen(document.querySelector('.tabs'),'keydown',event => {
            if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
            event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
            setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
        });
    }
    function prompt(snapshot = { ...config },appearance = root.dataset.appearance) {
        return '实现 Arc Flow Gallery · 弧流画廊。纯图片横向长廊，无标题、标签、按钮文字或其他可见文字。12 张图片按固定间距循环排列（pitch = cardWidth + gap），初始位置让画面中心落在两张卡片之间。每张卡片用 WebGL 绘制为横向 64 段的三角网格，顶点着色器：x = (cx + localX) * scale，u = x / (容器宽 / 2)，高度系数 h = max(0.2, 1 + curvature/100 * u²)，y = localY * scale * h + dy；画面中心为原比例，两侧越远越高。片元着色器用圆角矩形 SDF 抗锯齿，纹理按卡片比例居中裁切（cover），预乘 alpha 混合（ONE, ONE_MINUS_SRC_ALPHA），未加载时显示灰色渐变占位。设备像素比上限 2。尺寸以 1200×800px 为基准，scale = min(宽/1200, 高/800)，限制 0.2–2，卡片宽高、间距、圆角、速度随之缩放。当前参数 ' + JSON.stringify(snapshot) + '，主题 ' + appearance + '（light 背景 #ffffff、开场底色 #eeeeea；dark 背景 #18181c、开场底色 #232328）。单位：cardWidth/cardHeight/gap/corner/introRing/introCard 为基准 px；curvature 为百分比（70 即 0.7）；momentum 为惯性百分比，衰减系数 = 0.88 + momentum/100 × 0.1（每 16.667ms）；smoothing 为每 16.667ms 向目标靠近比例的百分比（14 即 0.14）；dragSpeed、wheelSpeed 为百分比倍率；speed 为基准 px/s；introDuration 为 0.1 秒（42 即 4.2s）。交互：只在卡片带（中心线上下 cardHeight×h/2 范围）内响应按下与滚轮；横向拖拽 1:1 移动，取最近 100ms 指针采样求速度，松手速度 ×16.67 限制 ±90 后按衰减滑行；目标位置与显示位置分离，显示位置按 smoothing 指数追随；位移小于 6px 视为点击，命中卡片后（clickOpen 开启时）打开放大层：背景 rgba(238,238,234,.96)（深色 rgba(24,24,28,.96)），图片按原比例适配 80% 宽 74% 高居中，从卡片弧形包围盒 FLIP 放大，520ms cubic-bezier(0.22,1,0.36,1)；右上 44px 圆形关闭按钮（图标 assets/icons/x-close.svg，延迟 0.3 倍时长旋转淡入）；点击背景、图片、关闭或 Escape 以 420ms 收回到当前卡片位置，不在视口时淡出缩小至 0.96；焦点移到关闭按钮，关闭后回到画廊。滚轮取横纵向较大分量，单次限制 ±240，Ctrl+滚轮保留缩放；左右方向键按 pitch 步进对齐，Home 回初始位置，Enter/空格放大居中卡片，Escape 停止滑行。autoScroll 默认开启，按 speed 向 direction（left/right）持续移动，拖拽、放大和开场期间暂停，结束后继续。autoIntro 默认开启：挂载后自动播放一次圆环开场，也可随时调用 playIntro() 重播。圆环开场：等待前 12 张图片加载（最多 1.5s），时长 introDuration；0–46% 12 张卡片以 introRing 半径（不超过容器短边 34%）围成圆环，按 easeOutQuad 旋转 600°，卡片宽 introCard，依序淡入；47–62% easeInOutCubic 收拢为斜向错位的一叠并轻微摆动；60–71% 收紧；71–100% 以 easeOutExpo 从 0.92 倍开场尺寸指数放大到 1，同时沿横向展开、其余卡片在展开 35%–85% 间淡入，并启用曲率；80–90% 开场底色淡出。开场期间不响应拖拽、滚轮与键盘。取消、失焦、页面隐藏或离开视口时停止临时运动并暂停渲染循环，静止时不运行动画帧。减少动态效果时跳过开场、无惯性、smoothing 视为 1、放大无过渡、关闭自动流动。WebGL 不可用或上下文丢失时改用 Canvas 2D 按 48 条竖条绘制同一几何。原生 HTML/CSS/JavaScript、WebGL、requestAnimationFrame、ResizeObserver、IntersectionObserver，无第三方依赖；接入 Vue 3 + Vite 时在卸载时 destroy。引入 gallery.css、effect.js，放入有明确高度的 .library-arc-flow 容器（data-appearance 为 light/dark），LibraryArcFlow.mount(root,config,items)，items 为 {src,alt}；API update/playIntro/reset/settle/resume/getConfig/inspect/destroy，重复挂载先销毁，多实例隔离，destroy 释放事件、纹理、缓冲、着色器与观察器。不添加自动演示、虚拟光标或闲置循环。图片清单 ' + JSON.stringify(items) + '，交付内嵌同一组 assets/images 图片与关闭图标，可离线打开，图片版权归原作者。不要带入公共导航、参数面板或封面跳转。';
    }
    if (cover) {
        const resetCover = () => { runtime.update({ autoScroll:false }); runtime.reset(); };
        listen(root,'pointerenter',event => { if (event.isTrusted && event.pointerType === 'mouse') { runtime.update({ autoScroll:true }); runtime.resume(); } });
        listen(root,'pointerleave',resetCover); listen(window,'blur',resetCover);
        let downX = 0, downY = 0;
        listen(root,'pointerdown',event => { downX = event.clientX; downY = event.clientY; });
        listen(root,'click',event => { if (event.isTrusted && Math.hypot(event.clientX - downX,event.clientY - downY) < 6) parent.postMessage({ type:'library:cover-open' },location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'arc-flow-gallery',title:'Arc Flow Gallery · 弧流画廊',
            readme:'纯图片原生 WebGL 组件，无运行库和字体依赖；不支持 WebGL 时自动改用 Canvas 2D。图片与关闭图标已内嵌，可离线使用；图片版权归原作者，关闭图标见 31Library assets/icons。给容器明确高度，初始化 LibraryArcFlow.mount 后自动播放开场并持续流动（autoIntro、autoScroll 可关闭），playIntro() 可重播，移除前 destroy。',
            async bundle() {
                const snapshot = { ...config },appearance = root.dataset.appearance;
                const toBase64 = bytes => { let binary = ''; for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i,i + 0x8000)); return btoa(binary); };
                const [css,effect,icon,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('gallery.css',location.href).href), LibraryDelivery.read(new URL('effect.js',location.href).href),
                    LibraryDelivery.read(new URL('../../../../assets/icons/x-close.svg',location.href).href),
                    Promise.all(items.map(async item => ({ ...item,src:'data:image/jpeg;base64,' + toBase64(new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true))) })))
                ]);
                const serialize = value => JSON.stringify(value).replaceAll('<','\\u003c');
                return {
                    html:'<div class="library-arc-flow" data-appearance="' + appearance + '" style="width:100%;height:clamp(320px,56vw,720px)"></div>',
                    css:css.replaceAll('../../../../assets/icons/x-close.svg','data:image/svg+xml;base64,' + btoa(icon)),
                    js:'/* Images: 31Library assets/images; rights retained by original creators. */\n' + effect + '\n(() => { const config = ' + serialize(snapshot) + '; const items = ' + serialize(embedded) + '; document.querySelectorAll(".library-arc-flow").forEach(root => LibraryArcFlow.mount(root,config,items)); })();\n/* The circle intro plays on mount (autoIntro); call root.libraryComponent.playIntro() to replay it. */',
                    prompt:prompt(snapshot,appearance),background:appearance === 'dark' ? '#18181c' : '#ffffff'
                };
            },prompt
        });
    }
    sync();
    const destroyRuntime = runtime.destroy;
    runtime.destroy = () => { events.splice(0).forEach(fn => fn()); destroyRuntime(); };
    listen(window,'pagehide',event => { if (event.persisted) runtime.settle(); else runtime.destroy(); });
})();
