(() => {
    'use strict';
    const $=id => document.getElementById(id),root=$('slide-counter'),stage=$('preview-panel');
    const defaults=LibrarySlideCounter.defaults,config={...defaults};
    const chevronIcon=new URL('../../../../assets/icons/chevron-down.svg',location.href).href;
    const runtime=LibrarySlideCounter.mount(root,{...config,chevronIcon});
    const {ranges,themes,tabs}=LibraryStudioControls;
    let delivery;
    const snapshot=() => ({...config,initial:runtime.getState().value});
    const refresh=() => { if(view.code)delivery?.refresh(); };
    const render=ranges([['total','页'],['initial','页'],['speed','×'],['width','px']],config,sync);
    function controls() { $('initial').max=config.total;render();$('tone').value=config.tone; }
    function sync() {
        const next={...config,initial:Math.min(config.total,config.initial)};
        runtime.update(next);Object.assign(config,runtime.getConfig());controls();refresh();
    }
    $('tone').addEventListener('change',event => {config.tone=event.target.value;sync();});
    $('reset').addEventListener('click',() => {Object.assign(config,defaults);runtime.reset(defaults);controls();refresh();});
    root.addEventListener('slide-counter:change',refresh);
    themes(stage,root,refresh);const view=tabs(stage,() => {runtime.settle();refresh();});
    if(document.documentElement.hasAttribute('data-cover')) {
        // Only a real pointer moving over the cover chooses a slot. No timer or synthetic input.
        stage.addEventListener('pointermove',event => {
            if(event.pointerType!=='mouse' || event.target.closest('.sc-hit,.sc-button'))return;
            const rect=stage.getBoundingClientRect();
            runtime.go(Math.floor((event.clientX-rect.left)/rect.width*config.total)+1);
        });
        const reset=() => {runtime.reset();root.querySelector(':focus')?.blur();};
        stage.addEventListener('pointerleave',reset);document.addEventListener('pointerleave',reset);
    } else delivery=LibraryDelivery.register({
        id:'slide-counter',title:'Slide Counter · 幻灯计数器',
        readme:'放置 .library-slide-counter 容器，引入 CSS 和 JS 后调用 LibrarySlideCounter.mount(root, config)。onChange({value,total}) / slide-counter:change 连接外部幻灯内容，示例自身不包含轮播。go(page,{animate:false}) 静态定位；update(patch) 修改参数，reset() 恢复配置的 initial，settle() 清理拖动并落定，getConfig()/getState() 读取状态，destroy() 清理事件、帧循环和数字动画。重复 mount 自动销毁旧实例，多实例独立。Vue onMounted 挂载，onBeforeUnmount 销毁。组件内嵌 Inter Regular、OFL 许可与公共 chevron-down.svg，无网络或第三方运行依赖。',
        async bundle() {
            const current=snapshot(),appearance=root.dataset.appearance;
            const [css,js,icon,fontData,fontLicense]=await Promise.all([
                LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),
                LibraryDelivery.read(chevronIcon),LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),
                LibraryDelivery.read(new URL('../../../../assets/fonts/INTER-OFL.txt',location.href).href)
            ]);
            let binary='';new Uint8Array(fontData).forEach(byte => {binary+=String.fromCharCode(byte);});
            const font='/* Inter font license\n'+fontLicense.replace(/\*\//g,'* /')+'\n*/\n@font-face{font-family:LibrarySlideCounterInter;font-style:normal;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,'+btoa(binary)+') format("truetype")}';
            current.chevronIcon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon);
            return {html:'<div class="library-slide-counter" data-appearance="'+appearance+'"></div>',
                css:font+'\n'+css.replaceAll('Inter,Arial','LibrarySlideCounterInter,Inter,Arial'),
                js:js+'\n(() => { const config = '+JSON.stringify(current)+'; document.querySelectorAll(".library-slide-counter").forEach(root => LibrarySlideCounter.mount(root,config)); })();',
                background:appearance==='dark'?'#18181c':'#ffffff'};
        },
        prompt() {
            return '实现 Slide Counter · 幻灯计数器，当前参数 '+JSON.stringify(snapshot())+'，主题 '+root.dataset.appearance+'。'
                +'横排细线导航：左侧当前两位数字、右侧总页数，数字下方11px是一像素轨道，右侧18px间距放两个30px圆形前后按钮，按钮间距6px并向下偏移13px。数字Inter Regular 12.5px、行高1、字距0.06em、tabular-nums，每位0.72em宽，在1em窗口内放0–9竖列。'+
                '只有变化位滚动，620/speed毫秒 cubic-bezier(.3,1.35,.5,1)，十位比个位晚70/speed毫秒；连续操作从当前可见位置衔接。滑块高2px、圆角2px，占轨道1/total宽，拖动时高3px。两个边界分别由弹簧驱动：运动方向的前沿刚度420、后沿150、阻尼比0.72，保留反向速度，requestAnimationFrame分步积分，小幅过冲并最终准确落在[value-1,value]。速度缩放积分时间，收敛后停止帧循环。'+
                'total为2–24页，initial为1–total，width为260–680px并不超出宿主，speed为0.5–2倍，tone为auto/white/butter/ink。默认9页、第2页、460px、1倍、auto。浅色背景白色、文字和auto滑块#18181c、轨道#e2e2e6、按钮#eeeef0；深色背景#18181c、文字及auto滑块白色、按钮#232328、轨道#5c5c66。Butter滑块#ffda77，Ink#18181c，White#fff，白色适合深色背景。'+
                '轨道点击或拖动按floor(位置比例*total)选槽，限制1–total；指针捕获支持移出继续拖动。鼠标/触屏、Tab、按钮Enter和空格可用；轨道方向键与圆形按钮循环首尾，Home/End直达首尾。悬停、拖动或键盘聚焦轨道显示7px刻度，移开淡出。粗指针轨道和按钮44px触控区域。role=slider与aria-valuemin/max/now/valuetext同步，焦点环清晰。仅真实操作触发，无自动演示、虚拟光标、闲置循环；参数修改静态同步。Escape、pointercancel、窗口失焦、pagehide或隐藏页面结束拖动并落定，减少动态效果时直接选页，无滚动弹簧。'+
                '原生HTML/CSS/JavaScript、Web Animations API和requestAnimationFrame，无React或动画库依赖，适配现有Vue3+Vite工作台。放置.library-slide-counter，引入effect.css/effect.js，LibrarySlideCounter.mount(root,config)；onChange({value,total})或slide-counter:change事件关联宿主幻灯，此组件不包含轮播。提供go/update/reset/settle/getConfig/getState/destroy，多实例独立，destroy清理所有事件、数字动画、帧循环与指针捕获，重复挂载先销毁。Vue在onMounted挂载、onBeforeUnmount销毁。箭头使用assets/icons/chevron-down.svg旋转，缺失留空，不自行绘制。离线代码内嵌同一箭头、Inter400与OFL许可，不包含公共导航、工作台或封面跳转。异步交付前截取当前页码、参数和主题。';
        }
    });
    controls();
})();
