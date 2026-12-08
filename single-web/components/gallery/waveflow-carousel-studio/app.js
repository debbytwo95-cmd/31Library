(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryWaveflow.defaults };
    const root = $('waveflow-carousel'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    if (cover) config.autoplay = false;
    const images = [
        ['apple-gradient-blur.jpg','Afterglow','柔焦苹果'], ['orange-petals-macro.jpg','Petal Study','花瓣微距'],
        ['red-flower-motion-blur.jpg','Soft Static','红色花影'], ['yellow-lily-sky.jpg','Golden Hour','百合与蓝天'],
        ['face-orange-petals-blur.jpg','Quiet Light','花影侧脸'], ['peach-gradient-blur.jpg','Daydream','粉橙渐变'],
        ['orange-lily-blur.jpg','Wild Bloom','橙色百合'], ['white-flower-motion-blur.jpg','Paper Moon','白色花影'],
        ['coral-bloom-grain.jpg','Coral Notes','珊瑚花蕊'], ['peach-flower-blur.jpg','Pale Signal','浅橙花影'],
        ['pink-petals-motion-blur.jpg','Small Hours','粉色花瓣'], ['doves-orange-silhouette.jpg','Open Circle','人影与白鸽']
    ];
    const items = images.map(([file,title,caption]) => ({ src:'../../../../assets/images/' + file,title,caption }));
    const runtime = LibraryWaveflow.mount(root,config,items);
    let codeVisible = false, delivery;
    const units = { size:'px',gap:'px',amplitude:'px',wavelength:'px',ripple:'px',separation:'px',radius:'px',momentum:'%',hoverScale:'%',speed:'px/s' };
    function sync() {
        runtime.update(config);
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress',(100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]),Object.assign(document.createElement('span'),{ textContent:unit }));
        }
        ['layout','direction'].forEach(key => { $(key).value = config[key]; });
        $('autoplay').checked = config.autoplay;
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(units).forEach(key => $(key).addEventListener('input',event => { config[key] = Number(event.target.value); sync(); }));
    ['layout','direction'].forEach(key => $(key).addEventListener('change',event => { config[key] = event.target.value; sync(); }));
    $('autoplay').addEventListener('change',event => { config.autoplay = event.target.checked; sync(); });
    $('reset').addEventListener('click',() => { Object.assign(config,LibraryWaveflow.defaults,{ autoplay:false }); sync(); runtime.reset(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click',() => {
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
    $('preview-tab').addEventListener('click',() => setTab(false)); $('code-tab').addEventListener('click',() => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown',event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    function prompt(snapshot = { ...config },appearance = root.dataset.appearance) {
        return '实现 Waveflow Carousel · 波浪轮播：纯图片双排波浪，主题 ' + appearance + '，画面内不显示标题、说明、图片标签或徽标。当前配置 ' + JSON.stringify(snapshot) + '。size 图片边长、gap 间距、amplitude 主波高度、wavelength 波长、ripple 二次谐波高度、separation 双排中心距离、radius 圆角均为桌面基准 px；momentum 为每 16.667ms 惯性保留百分比；hoverScale 为缩放百分比；speed 自动播放速度 px/s；autoplay 控制播放；direction 为 opposite 反向或 same 同向；layout 为 mirror 镜像、parallel 平行或 offset 四分之一周期错相。按容器宽高等比缩放，正弦主波与二次谐波叠加，边界循环接续，图片竖直。按用户要求默认自动播放；拖拽时暂停，松手惯性收敛后恢复。悬停或聚焦仅缩放。触屏水平拖拽保留纵向滚动，方向键移动，Home 复位，Escape 暂停；键盘操作时暂停，焦点离开恢复。取消、失焦、隐藏或离开视口暂停，重新可见恢复。减少动态效果停止自动播放、惯性、平滑位移和缩放。reset 复位并暂停，resume 恢复；工作台重置关闭自动播放。无虚拟光标或模拟输入。原生 HTML/CSS/JavaScript、requestAnimationFrame、ResizeObserver、IntersectionObserver，无第三方依赖；Vue 3 + Vite 挂载且卸载清理。明确容器高度后引入 carousel.css 与 effect.js，LibraryWaveflow.mount(root,config,items)，items 含 src/title，title 仅用于辅助技术名称。API 为 update/reset/settle/resume/getConfig/destroy，多实例独立，重复挂载先销毁。封面移入播放、移出复位；预览与交付共用实现与参数。使用 assets/images/ 现有 12 张图片，交付内嵌图片、Inter 字体和 SIL OFL 许可，可离线打开；图片版权归原作者。不要带入导航、参数面板或封面跳转。参考 Interface Studio 的 Framer Waveflow Carousel 公开预览，独立实现。';
    }
    if (cover) {
        const resetCover = () => { runtime.update({ autoplay:false }); runtime.reset(); };
        root.addEventListener('pointerenter',event => { if (event.isTrusted && event.pointerType === 'mouse') runtime.update({ autoplay:true }); });
        document.addEventListener('pointerleave',resetCover); root.addEventListener('pointerleave',resetCover);
        window.addEventListener('blur',resetCover);
        let downX = 0;
        root.addEventListener('pointerdown',event => { downX = event.clientX; });
        root.addEventListener('click',event => { if (event.isTrusted && Math.abs(event.clientX - downX) < 6) parent.postMessage({ type:'library:cover-open' },location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'waveflow-carousel',title:'Waveflow Carousel · 波浪轮播',
            async bundle() {
                const snapshot = { ...config },appearance = root.dataset.appearance;
                const [styles,effect,font,regularFont,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('carousel.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),
                    LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),
                    Promise.all(items.map(async item => {
                        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true));
                        let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
                        return { ...item,src:'data:image/jpeg;base64,' + btoa(binary) };
                    }))
                ]);
                const serialized = value => JSON.stringify(value).replaceAll('<','\\u003c');
                let regularBinary = ''; new Uint8Array(regularFont).forEach(byte => { regularBinary += String.fromCharCode(byte); });
                const regularFace = '@font-face{font-family:LibraryWaveflowInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(regularBinary) + ') format("truetype")}';
                return {
                    html:'<div class="library-waveflow" data-appearance="' + appearance + '" style="height:560px"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryWaveflowInter') + '\n' + regularFace + '\n' + styles.replaceAll('Inter,','LibraryWaveflowInter,Inter,'),
                    js:'/* Images: 31Library assets/images; rights retained by original creators. */\n' + effect + '\n(() => {\n const config = ' + serialized(snapshot) + ';\n const items = ' + serialized(embedded) + ';\n document.querySelectorAll(".library-waveflow").forEach(root => LibraryWaveflow.mount(root,config,items));\n})();',
                    prompt:prompt(snapshot,appearance),background:appearance === 'dark' ? '#18181c' : '#f7f7f8'
                };
            },prompt
        });
    }
    sync();
})();
