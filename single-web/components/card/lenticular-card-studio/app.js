(() => {
    'use strict';
    const $=id => document.getElementById(id),root=$('lenticular-card'),stage=$('preview-panel');
    const sets={flowers:['orange-lily-blur.jpg','yellow-lily-sky.jpg','peach-flower-blur.jpg'],blur:['red-flower-motion-blur.jpg','orange-lily-blur.jpg','white-flower-motion-blur.jpg']};
    const config={...LibraryLenticular.defaults,imageSet:'flowers'};
    const images=() => sets[config.imageSet].map(name => new URL('../../../../assets/images/'+name,location.href).href);
    const runtime=LibraryLenticular.mount(root,{...config,images:images()});
    const field=root.parentElement;
    const fit=new ResizeObserver(() => {
        const style=getComputedStyle(field);
        const width=field.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
        const height=field.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
        root.style.setProperty('--lc-fit',Math.max(0,Math.min(width,height*.72))+'px');
    });
    fit.observe(field);
    const destroy=runtime.destroy;
    runtime.destroy=() => { fit.disconnect();destroy(); };
    const {ranges,themes,tabs}=LibraryStudioControls;
    let delivery;
    const refresh=() => { if(view.code)delivery?.refresh(); };
    const render=ranges([['width','px'],['tilt','deg'],['perspective','px'],['pitch','px'],['sheen',''],['stiffness',''],['damping',''],['radius','px']],config,sync);
    function sync() { runtime.update({...config,images:images()});render();refresh(); }
    $('imageSet').addEventListener('change',e => { config.imageSet=e.target.value;sync(); });
    $('reset').addEventListener('click',() => { Object.assign(config,LibraryLenticular.defaults,{imageSet:'flowers'});$('imageSet').value=config.imageSet;runtime.reset();sync(); });
    themes(stage,root,refresh);
    const view=tabs(stage,() => { runtime.reset();refresh(); });
    if(document.documentElement.hasAttribute('data-cover')) {
        root.addEventListener('click',event => { if(event.isTrusted)parent.postMessage({type:'library:cover-open'},location.origin); });
    } else {
        delivery=LibraryDelivery.register({id:'lenticular-card',title:'Lenticular Card · 柱镜照片卡片',
            readme:'三张图片、Inter 与许可均内嵌；无第三方运行依赖。mount(root, config) 返回 update/reset/inspect/destroy；同页多实例独立，移除前 destroy。鼠标移动、触屏拖动、方向键倾斜，Home/Escape 回正。减少动态效果不旋转。图片为仓库演示素材，版权归原作者，对外使用前请替换或确认授权。',
            async bundle() {
                const snapshot={...config},appearance=root.dataset.appearance,urls=images();
                const [css,js,font,...data]=await Promise.all([
                    LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),
                    ...urls.map(async url => { const bytes=new Uint8Array(await LibraryDelivery.read(url,true));let binary='';bytes.forEach(byte => { binary+=String.fromCharCode(byte); });return 'data:image/jpeg;base64,'+btoa(binary); })
                ]);
                return {html:'<div class="library-lenticular" data-appearance="'+appearance+'"></div>',css:font+'\n'+css,
                    js:js+'\n/* Current parameters: '+JSON.stringify(snapshot)+' */\ndocument.querySelectorAll(".library-lenticular").forEach(root => LibraryLenticular.mount(root, '+JSON.stringify({...snapshot,images:data})+'));',
                    background:appearance==='dark'?'#171717':'#ffffff'};
            },
            prompt() {
                return '实现 Lenticular Card · 柱镜照片卡片。参考 danqi 在 Kites Motion 的 lenticular photo card 视频，以 Vue 3 + Vite 工作台接入独立原生 HTML/CSS/JavaScript 运行时，无第三方依赖。卡片比例 0.72，宽度 '+config.width+' px（容器与可用高度不足时收缩），无描边，圆角 '+config.radius+' px；最大双轴倾角 '+config.tilt+' deg，透视距离 '+config.perspective+' px，棱纹间距 '+config.pitch+' px，彩虹反光 '+config.sheen+'（0–1）。单位质量弹簧刚度 '+config.stiffness+' s^-2、阻尼 '+config.damping+' s^-1，每帧 dt 最大 1/30 秒、4 子步，连续输入保留速度，停稳停止 requestAnimationFrame。图片依次为 '+sets[config.imageSet].join('、')+'，从仓库 assets/images/ 以相对路径引用，封面、预览与导出一致，离线代码内嵌三张图片。水平坐标 -1/0/1 对应左/中/右图，相邻图片以 smoothstep（t² × (3 − 2t)）控制上层图像不透明度，随视角连续淡入淡出，换帧端点斜率为零；竖纹明暗、color-dodge 彩虹和径向高光随视角同步。只响应真实操作：鼠标在卡片内移动；触屏拖动需 pointer capture，松手、取消回正；方向键每次 0.35，Home/Escape 回正，Tab 只聚焦不触发运动，失焦或隐藏时复位。减少动态效果禁止 3D 和弹簧，直接换图。无自动演示、虚拟光标或闲置循环。当前演示主题 '+root.dataset.appearance+'。提供 LibraryLenticular.mount(root, config)，实例 update/reset/inspect/destroy，重复挂载销毁旧实例；事件与动画完整清理，多实例独立。样式仅作用于专属类，交付不含导航或工作台，内嵌 Inter 与 OFL 许可。实际挂载到详情和双索引封面，验证正常动效触发、运动、回正，参数、主题、重置、触屏取消、减少动态效果、交付离线运行与双实例销毁，以及 /31Library/ 子路径。';
            }
        });
    }
    sync();
})();
