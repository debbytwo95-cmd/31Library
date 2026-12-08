(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryArcRing.defaults };
    const root = $('arc-ring-gallery'), stage = $('preview-panel'), cover = document.documentElement.hasAttribute('data-cover');
    if (cover) config.autoplay = false;
    const images = [
        ['yellow-lily-sky.jpg','黄色百合与蓝天'], ['white-flower-motion-blur.jpg','白色花影'],
        ['orange-petals-macro.jpg','橙色花瓣微距'], ['face-orange-petals-blur.jpg','花影侧脸'],
        ['pink-petals-motion-blur.jpg','粉色花瓣'], ['doves-orange-silhouette.jpg','人影与白鸽'],
        ['peach-flower-blur.jpg','浅橙花影'], ['red-flower-motion-blur.jpg','红色花影']
    ];
    const items = images.map(([file,alt]) => ({ src:'../../../../assets/images/' + file,alt }));
    const runtime = LibraryArcRing.mount(root,config,items), events = [];
    const listen = (node,name,fn) => { node.addEventListener(name,fn); events.push(() => node.removeEventListener(name,fn)); };
    let codeVisible = false, delivery;
    const units = { cardWidth:'px',aspect:'%',ringRadius:'px',corner:'px',arcTop:'%',sensitivity:'°/100px',friction:'%',hoverTravel:'°',speed:'°/s' };
    function sync() {
        runtime.update(config);
        $('autoplay').checked = config.autoplay;
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress',100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]),Object.assign(document.createElement('span'),{ textContent:unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(units).forEach(key => listen($(key),'input',event => { config[key] = Number(event.target.value); sync(); }));
    listen($('autoplay'),'change',event => { config.autoplay = event.target.checked; sync(); if (!codeVisible) runtime.resume(); });
    listen($('reset'),'click',() => { Object.assign(config,LibraryArcRing.defaults,{ autoplay:false }); sync(); runtime.reset(); });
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
    listen($('preview-tab'),'click',() => setTab(false)); listen($('code-tab'),'click',() => setTab(true));
    listen(document.querySelector('.tabs'),'keydown',event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    function prompt(snapshot = { ...config },appearance = root.dataset.appearance) {
        return '实现 Arc Ring Gallery · 弧环画廊。纯图片横向卡片沿大圆环排列，上方弧线裁切可见，无标题、图片标签、按钮或其他可见文字。16 张卡片每隔 22.5 度排列，8 张公共图片重复两组，初始角度 -11.25 度，图片随圆环整体转动。当前参数 ' + JSON.stringify(snapshot) + '，主题 ' + appearance + '。cardWidth、ringRadius、corner 为 1280px 基准下的 px，aspect 为宽高比百分比（147 即 1.47:1），arcTop 为容器高度百分比，sensitivity 为每基准 100px 的角度，friction 为每 16.667ms 惯性保留百分比，hoverTravel 为悬停最大偏移角度，autoplay 控制自动播放，speed 为自动转动速度（度/秒），默认 4°/s。容器宽高约束下等比适配。真实鼠标经过轻转，移出回到当前持久位置；横向拖拽或触屏滑动转动、拖拽时暂停自动播放，松手惯性衰减后恢复自动流转；纵向触屏保留页面滚动。滚轮操作画廊时阻止页面滚动，Ctrl+滚轮保留缩放。左右方向键步进 22.5 度，Home 初态，Escape 停止，取消、失焦或切换页签清除临时运动。按用户要求默认自动播放；切换代码、取消、失焦、隐藏和离开视口暂停，返回预览或重新可见时恢复。键盘操作暂停至焦点离开。减少动态效果时直接响应，无自动播放、悬停偏移和惯性。重置恢复默认尺寸和位置并暂停，重新打开自动播放恢复；无虚拟光标或模拟输入；封面真实移入播放，移出停止并复位。原生 HTML/CSS/JavaScript、requestAnimationFrame、ResizeObserver，无第三方依赖；接入 Vue 3 + Vite 并处理卸载。引入 gallery.css、effect.js，放入有明确高度且 width:100% 的 .library-arc-ring 容器，LibraryArcRing.mount(root,config,items)，items 为 src/alt；API update/reset/settle/resume/getConfig/inspect/destroy，重复挂载先销毁，多实例隔离，移除前 destroy。预览、封面、交付共用运行时，交付内嵌同一组 assets/images 图片，可离线打开，图片版权归原作者。图片清单 ' + JSON.stringify(items) + '。参考 Details MCP https://www.details.so/mcp，原页持续旋转和滚动位移已观察，按用户要求启用默认自动播放；拖拽与键盘为本项目适配。不要带入公共导航、参数面板或封面跳转。';
    }
    if (cover) {
        const resetCover = () => { runtime.update({ autoplay:false }); runtime.reset(); };
        listen(root,'pointerenter',event => { if (event.isTrusted && event.pointerType === 'mouse') { runtime.update({ autoplay:true }); runtime.resume(); } });
        listen(root,'pointerleave',resetCover); listen(window,'blur',resetCover);
        let downX = 0, downY = 0;
        listen(root,'pointerdown',event => { downX = event.clientX; downY = event.clientY; });
        listen(root,'click',event => { if (event.isTrusted && Math.hypot(event.clientX - downX,event.clientY - downY) < 6) parent.postMessage({ type:'library:cover-open' },location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'arc-ring-gallery',title:'Arc Ring Gallery · 弧环画廊',
            readme:'纯图片原生组件，无运行库和字体依赖。图片已内嵌，可离线使用；版权归原作者。给容器明确高度，初始化 LibraryArcRing.mount，移除前 destroy。',
            async bundle() {
                const snapshot = { ...config },appearance = root.dataset.appearance;
                const [css,effect,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('gallery.css',location.href).href), LibraryDelivery.read(new URL('effect.js',location.href).href),
                    Promise.all(items.map(async item => {
                        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true));
                        let binary = ''; for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i,i + 0x8000));
                        return { ...item,src:'data:image/jpeg;base64,' + btoa(binary) };
                    }))
                ]);
                const serialize = value => JSON.stringify(value).replaceAll('<','\\u003c');
                return {
                    html:'<div class="library-arc-ring" data-appearance="' + appearance + '" style="width:100%;height:clamp(300px,45vw,600px)"></div>',css,
                    js:'/* Images: 31Library assets/images; rights retained by original creators. */\n' + effect + '\n(() => { const config = ' + serialize(snapshot) + '; const items = ' + serialize(embedded) + '; document.querySelectorAll(".library-arc-ring").forEach(root => LibraryArcRing.mount(root,config,items)); })();',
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
