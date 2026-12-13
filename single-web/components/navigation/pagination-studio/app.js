(() => {
    'use strict';
    const $=id => document.getElementById(id),root=$('pagination'),stage=$('preview-panel');
    const defaults=LibraryPagination.defaults,config={...defaults},chevronIcon=new URL('../../../../assets/icons/chevron-down.svg',location.href).href;
    const runtime=LibraryPagination.mount(root,{...config,chevronIcon});
    const {ranges,themes,tabs}=LibraryStudioControls;
    let delivery;
    const snapshot=() => ({...config,defaultPage:runtime.inspect().page,chevronIcon:''});
    const refresh=() => {if(view.code)delivery?.refresh();};
    const fields=[['total','页'],['defaultPage','页'],['siblings','页'],['boundaries','页'],['duration','s'],['width','px']];
    const render=ranges(fields,config,sync);
    function controls() {render();$('size').value=config.size;$('jump').value=String(config.jump);}
    function sync() {config.defaultPage=Math.min(config.total,config.defaultPage);runtime.update({...config,chevronIcon});runtime.reset();controls();refresh();}
    ['size','jump'].forEach(key => $(key).addEventListener('change',event => {config[key]=key==='jump'?event.target.value==='true':event.target.value;sync();}));
    $('reset').addEventListener('click',() => {Object.assign(config,defaults);sync();});
    root.addEventListener('pagination:change',refresh);
    themes(stage,root,refresh);const view=tabs(stage,refresh);
    if(document.documentElement.hasAttribute('data-cover')) {
        stage.addEventListener('pointerleave',() => runtime.reset());
        document.addEventListener('pointerleave',() => runtime.reset());
    } else delivery=LibraryDelivery.register({
        id:'pagination',title:'Pagination · 滚动分页',
        async bundle() {
            const current=snapshot(),appearance=root.dataset.appearance;
            const [css,js,font,icon]=await Promise.all([
                LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),LibraryDelivery.read(chevronIcon)
            ]);
            current.chevronIcon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon);
            return {html:'<div class="library-pagination" data-appearance="'+appearance+'"></div>',css:font.replaceAll('LibraryButtonInter','LibraryPaginationInter')+'\n'+css.replaceAll('Inter,Arial','LibraryPaginationInter,Inter,Arial'),js:js+'\n(() => { const config = '+JSON.stringify(current)+'; document.querySelectorAll(".library-pagination").forEach(root => LibraryPagination.mount(root,config)); })();',background:appearance==='dark'?'#171717':'#ffffff'};
        },
        prompt() {
            return '制作 Pagination · 滚动分页，依据用户提供的 uibrik Pagination 源码。当前参数 '+JSON.stringify(snapshot())+'；主题 '+root.dataset.appearance+'。'
                +'语义 nav，label 为可访问名称，当前页 aria-current=page，前后按钮在边界禁用，使用礼貌播报。默认 total=24、defaultPage=6、siblings=1、boundaries=1、jump=true、size=md、duration=0.35秒、width=520px。槽位算法：run=siblings*2+1；若run+1+boundaries>=total显示全部，否则start=max(1,page-siblings)，可留出尾端边界时显示连续run页+跳页空位+末端boundaries页，接近末尾改为首端boundaries页+空位+最后run页。槽位数固定，每槽位按总页数位数预留宽度，翻页不改变宽度；编辑跳页时该槽位宽度扩展到按钮高度的1.75倍。'
                +'黑色当前页胶囊在槽位间用无超调临界阻尼弹簧滑动，omega=8/duration，反向保留速度。数字从右按位复用，仅变化的数字滚动：前进从下向上、后退从上向下，旧数字退出同时淡出、新数字进入淡入。sm/md/lg 高度32/36/40px、字号13/14/15px、圆角8/10/11px、图标16/17/18px，Inter 600。'
                +'点击跳页空位展开输入框并聚焦，只允许数字并限制到总页数位数，Enter或失焦提交并夹在1到total，Escape取消并恢复当前页焦点。容器小于352px或放不下全部槽位时改为当前页/总页数与前后箭头。Tab、Enter/空格与触屏轻触可用，pointercancel、窗口失焦或页面隐藏时取消编辑并落定动画，减少动态效果直接落定。只响应真实用户操作，无自动演示、虚拟光标或闲置翻页。'
                +'接入现有 Vue 3 + Vite 工作台，独立DOM/ResizeObserver/Web Animations API/requestAnimationFrame运行时，无React、Tailwind或Motion依赖；不带导航、工作台和示例页面。引入effect.css/effect.js并调用LibraryPagination.mount(root,config)，通过onPageChange或pagination:change回调关联内容。不传page时实例管理状态；受控page配合onPageChange并调用update({page})更新。提供update/getConfig/inspect/go/reset/destroy，多实例独立，destroy清理全部事件、观察器、动画与帧循环。Vue onMounted挂载、onBeforeUnmount销毁。'
                +'图标仅用assets/icons/chevron-down.svg旋转为左右箭头；省略号图标缺失保留空位与Jump to a page可访问名称，不绘制替代图标。独立代码内嵌公共箭头、Inter600及OFL许可，预览、封面与交付共享实现。工作台重置恢复默认参数和页码，保留主题与页签。';
        }
    });
    controls();
})();
