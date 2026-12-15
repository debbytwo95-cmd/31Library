(() => {
    'use strict';
    const $ = id => document.getElementById(id), root = $('collapsing-breadcrumb'), stage = $('preview-panel');
    const defaults = LibraryCollapsingBreadcrumb.defaults, config = {...defaults,items:defaults.items.map(item => ({...item}))};
    const chevronIcon = new URL('../../../../assets/icons/chevron-down.svg',location.href).href;
    const runtime = LibraryCollapsingBreadcrumb.mount(root,{...config,chevronIcon});
    const {ranges,themes,tabs} = LibraryStudioControls;
    let delivery;
    const snapshot = () => ({...config,items:config.items.map(item => ({...item})),chevronIcon:'',dotsIcon:''});
    const refresh = () => { if(view.code) delivery?.refresh(); };
    const render = ranges([['maxVisible','项'],['width','px'],['duration','s']],config,sync);
    function controls() { $('trail').value=config.items.map(item => item.label).join(', '); $('expandOn').value=config.expandOn; $('separator').value=config.separator; render(); }
    function sync() { runtime.update({...config,chevronIcon}); controls(); refresh(); }
    $('trail').addEventListener('input',event => {
        const labels = event.target.value.split(/[,，]/).map(value => value.trim()).filter(Boolean).slice(0,12);
        config.items=labels.map((label,index) => ({label,...(index<labels.length-1 ? {href:'#crumb-'+index} : {})}));
        runtime.update({...config,chevronIcon}); refresh();
    });
    $('trail').addEventListener('blur',controls);
    ['expandOn','separator'].forEach(key => $(key).addEventListener('change',event => {config[key]=event.target.value; runtime.reset(); sync();}));
    $('reset').addEventListener('click',() => {Object.assign(config,defaults,{items:defaults.items.map(item => ({...item}))}); sync(); runtime.reset();});
    themes(stage,root,refresh); const view=tabs(stage,refresh);
    if(document.documentElement.hasAttribute('data-cover')) {
        const leave = () => runtime.reset();
        stage.addEventListener('pointerleave',leave); document.addEventListener('pointerleave',leave);
    } else delivery=LibraryDelivery.register({
        id:'collapsing-breadcrumb',title:'Collapsing Breadcrumb · 折叠面包屑',
        async bundle() {
            const current=snapshot(), appearance=root.dataset.appearance;
            const [css,js,font,regular,icon]=await Promise.all([
                LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),
                LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),LibraryDelivery.read(chevronIcon)
            ]);
            let binary=''; new Uint8Array(regular).forEach(byte => {binary+=String.fromCharCode(byte);});
            const face=font.replaceAll('LibraryButtonInter','LibraryBreadcrumbInter')+'\n@font-face{font-family:LibraryBreadcrumbInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,'+btoa(binary)+") format('truetype')}";
            current.chevronIcon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon);
            return {html:'<div class="library-collapsing-breadcrumb" data-appearance="'+appearance+'"></div>',css:face+'\n'+css.replaceAll('Inter,"Noto Sans SC"','LibraryBreadcrumbInter,Inter,"Noto Sans SC"'),js:js+'\n(() => { const config = '+JSON.stringify(current)+'; document.querySelectorAll(".library-collapsing-breadcrumb").forEach(root => LibraryCollapsingBreadcrumb.mount(root,config)); })();',background:appearance==='dark' ? '#18181c' : '#ffffff'};
        },
        prompt() {
            return '制作 Collapsing Breadcrumb · 折叠面包屑，参考用户提供的 uibrik 源码。当前参数 '+JSON.stringify(snapshot())+'；主题 '+root.dataset.appearance+'。'
                +'使用语义 nav/ol/li，末项 aria-current=page；Inter 400 14px/20px、当前项 600，行高区域 28px。隐藏且 inert 的测量层读取每项自然宽度（包含分隔符），宽度不足时从首项后开始折叠，保留根路径与末项；maxVisible=0 自动适配，正值控制折叠时最多显示项数，至少保留首尾。'
                +'省略按钮悬停 80ms 展开，移出导航 320ms 收起；expandOn=click 时仅点击、轻触或键盘激活，点击始终有效。每项宽度使用 duration 秒的临界阻尼弹簧（omega=8/duration），反转保留速度，无超调，展开错峰索引乘30ms；文字从-6px与0透明度在300ms内展开，额外延迟索引乘30ms+50ms，收起150ms，cubic-bezier(.23,1,.32,1)。展开后横向滚动并按位置渐隐24px/32px边缘。'
                +'Tab、Enter/空格展开并聚焦首条隐藏链接，Escape、外部点击、焦点移出、窗口失焦收拢。触控取消只清除待执行的悬停计时，保留已展开路径以支持原生横向滚动；取消的轻触不展开。减少动态效果直接落定。width 单位 px，duration 单位秒，separator 为 chevron/slash，items 为 label/href/icon URL，label 为可访问名称。仅真实用户操作触发，无自动演示、虚拟光标或模拟输入。'
                +'Vue 3 + Vite 工作台，独立 DOM/ResizeObserver/Web Animations API/解析弹簧实现，无 React、Tailwind、Motion 依赖。图标仅使用 assets/icons/chevron-down.svg 旋转为右向，省略号图标缺失按仓库规则保留28px空位及Show N more可访问名称，不绘制替代图标。离线代码内嵌箭头、Inter 400/600 与OFL许可。'
                +'将 .library-collapsing-breadcrumb 放入已有页面，引入effect.css与effect.js，调用LibraryCollapsingBreadcrumb.mount(root,config)。实例提供update/getConfig/inspect/reset/destroy，destroy清理监听、观察器、定时器、帧循环与动画，多实例独立。Vue onMounted挂载、onBeforeUnmount销毁。工作台重置默认参数和折叠态并保留主题与页签；交付仅含组件。';
        }
    });
    controls();
})();
