(() => {
    'use strict';
    const $=id => document.getElementById(id),root=$('slider'),stage=$('preview-panel'),defaults=LibrarySlider.defaults;
    const config={...defaults,value:[...defaults.value]},runtime=LibrarySlider.mount(root,config),cover=document.documentElement.hasAttribute('data-cover');
    const {ranges,themes,tabs}=LibraryStudioControls;
    let delivery;
    const refresh=() => {if(view.code) delivery?.refresh();};
    const renderRanges=ranges([['width','px'],['thumbSize','px'],['trackSize','px'],['duration','ms'],['minStepsBetweenThumbs','步']],config,sync);
    const textKeys=['label','prefix','suffix','name','accent','darkAccent'],numericKeys=['min','max','step','largeStep'];
    const writeNumber=(id,value) => {if(document.activeElement!==$(id)) $(id).value=value;};
    function render() {
        const range=Array.isArray(config.value);
        for(const key of textKeys) $(key).value=config[key];
        for(const key of numericKeys) writeNumber(key,config[key]);
        for(const key of ['marks','showValue','disabled']) $(key).checked=config[key];
        writeNumber('lowerValue',range?config.value[0]:config.value);writeNumber('upperValue',range?config.value[1]:config.max);
        $('upper-control').hidden=!range;$('minStepsBetweenThumbs').disabled=!range;$('mode').value=range?'range':'single';renderRanges();
    }
    function sync() {runtime.update(config);Object.assign(config,runtime.getConfig());render();refresh();}
    for(const key of textKeys) $(key).addEventListener('input',event => {config[key]=event.target.value;sync();});
    for(const key of numericKeys) {
        $(key).addEventListener('input',event => {
            const v=event.target.valueAsNumber;
            const valid=Number.isFinite(v) && (key!=='min' || v<config.max) && (key!=='max' || v>config.min) && (key!=='step' || v>0 && v<=config.max-config.min) && (key!=='largeStep' || v>=0);
            event.target.setAttribute('aria-invalid',String(!valid));if(valid) {config[key]=v;sync();}
        });
        $(key).addEventListener('blur',() => {$(key).removeAttribute('aria-invalid');render();});
    }
    for(const key of ['lowerValue','upperValue']) {
        $(key).addEventListener('input',event => {const v=event.target.valueAsNumber;if(!Number.isFinite(v)) return;if(Array.isArray(config.value)) config.value[key==='lowerValue'?0:1]=v;else config.value=v;sync();});
        $(key).addEventListener('blur',render);
    }
    for(const key of ['marks','showValue','disabled']) $(key).addEventListener('change',event => {config[key]=event.target.checked;sync();});
    $('mode').addEventListener('change',event => {
        Object.assign(config,event.target.value==='single'?{label:'Volume',value:60,min:0,max:100,step:1,largeStep:10,minStepsBetweenThumbs:0,prefix:'',suffix:'%',marks:true}:{label:'Budget',value:[2000,8000],min:0,max:10000,step:500,largeStep:1000,minStepsBetweenThumbs:1,prefix:'$',suffix:'',marks:false});sync();
    });
    root.addEventListener('slider:change',event => {config.value=event.detail.value;const vals=Array.isArray(config.value)?config.value:[config.value];$('lowerValue').value=vals[0];$('upperValue').value=vals[1] ?? config.max;refresh();});
    $('reset').addEventListener('click',() => {Object.assign(config,defaults,{value:[...defaults.value]});numericKeys.forEach(key => $(key).removeAttribute('aria-invalid'));sync();});
    themes(stage,root,refresh);
    const view=tabs(stage,() => {runtime.settle();refresh();});
    if(cover) {
        // Hover exposes the real focus/scale feedback; values only change on an actual drag or press.
        root.addEventListener('pointerover',event => {if(event.isTrusted && event.pointerType==='mouse') {const thumb=event.target.closest('[data-slider-thumb]');if(thumb) thumb.focus({preventScroll:true});}});
        const reset=() => {root.querySelector('[data-slider-thumb]:focus')?.blur();runtime.reset();};
        stage.addEventListener('pointerleave',reset);document.addEventListener('pointerleave',reset);
        root.addEventListener('click',event => {if(event.isTrusted && !event.target.closest('.library-slider-control')) parent.postMessage({type:'library:cover-open'},location.origin);});
    } else {
        delivery=LibraryDelivery.register({
            id:'slider',title:'Slider · 惯性滑块',
            readme:'LibrarySlider.mount(root, config)；value 数值或区间数组。update/setValue/getConfig/reset/settle/inspect/destroy。slider:change 与 slider:commit，detail.value 为当前值；可传 onValueChange/onValueCommit。内部管理值，外部更新使用 update({value})。name 非空时提交隐藏字段，区间两个同名字段；表单 reset 恢复挂载初值。文档内嵌 Inter 400/600 与 OFL 许可，无网络或第三方依赖。背景透明，data-appearance="dark" 应放在深色背景容器；浅色主题使用浅色背景。每个容器只 mount 一次，重挂载自动销毁旧实例；移除前 destroy。',
            async bundle() {
                const snapshot=runtime.getConfig(),appearance=root.dataset.appearance;
                const [styles,effect,font,regular]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true)]);
                let binary='';new Uint8Array(regular).forEach(byte => binary+=String.fromCharCode(byte));
                return {
                    html:'<div class="library-slider" data-appearance="'+appearance+'"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibrarySliderInter')+'\n@font-face{font-family:LibrarySliderInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,'+btoa(binary)+') format("truetype")}\n'+styles.replaceAll('Inter,','LibrarySliderInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-slider").forEach(root => LibrarySlider.mount(root, config));\n})();',
                    background:appearance==='dark'?'#18181c':'#fff'
                };
            },
            prompt() {
                const c=runtime.getConfig();
                return '制作 Slider · 惯性滑块，参考 https://uiarc.dev/components/slider 及公开 registry 的 TSX/CSS/motion tokens。当前参数 '+JSON.stringify(c)+'，主题 '+root.dataset.appearance+'。原生 HTML/CSS/JavaScript 效果，接入 Vue 3 + Vite 工作台，无 React/Motion 运行依赖。宽 '+c.width+' px（随容器收缩）、圆点直径 '+c.thumbSize+' px、轨道高 '+c.trackSize+' px；标题与读数 Inter 13px/1.5，标题600，读数400；圆点白色带轻投影，选中填充浅色 '+c.accent+'，深色 '+c.darkAccent+'。value 数值或两个数字的区间，最小 '+c.min+'、最大 '+c.max+'、步长 '+c.step+'、大步长 '+c.largeStep+'，双圆点间至少 '+c.minStepsBetweenThumbs+' 步。拖拽用 pointer capture，水平跟手1:1，touch-action:pan-y 允许纵向滚动；轨道点击带追赶弹簧，双点重叠按首段移动方向选择。超出边界使用 iOS 式阻力，最多9px；松手用末6个样本且暂停60ms后速度为0，投影速度×.099，视觉步长>=12px时惯性最多多走一步。临界阻尼解析弹簧，感知时长 '+c.duration+' ms、bounce0、角频率2π/(秒×1.2)，传递松手速度，静止后停帧。气泡弹出、拖动放大1.16，松手保留700ms再淡出，键盘焦点显示；气泡和两端标签限制在轨道内，触屏气泡加高10px。数字按位键控10字轮、方向性循环、相邻字淡出与最多3px模糊；位数和分隔符宽度同步弹簧收放。方向键、Shift+方向键、PageUp/PageDown、Home/End；边界键以150px/s初速轻推后复位。role=slider 每点带允许范围、值与格式化读数和名称；可选表单name生成隐藏字段。变化派发slider:change，松手或键盘／刻度调值派发slider:commit；输入内部管理，宿主update传值。触屏取消、失焦、隐藏或卸载清理捕获与动画，不在取消时提交惯性；减少动态效果即时落位，不滚动、不回弹。无自动演示、虚拟光标或闲置循环。封面、预览与交付共用同一实现；独立CSS作用于.library-slider，无图片或图标，内嵌Inter400/600与OFL许可，可离线运行。LibrarySlider.mount(root, config)，实例提供update/setValue/getConfig/reset/settle/inspect/destroy；表单reset恢复挂载值，双实例独立，移除前destroy释放监听、ResizeObserver、计时器和帧。实际挂载后验证正常运动、结束复位、减少动态效果和离线双实例。';
            }
        });
    }
    render();
})();
