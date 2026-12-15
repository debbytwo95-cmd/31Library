(() => {
    'use strict';
    const $=id=>document.getElementById(id),root=$('segmented-control'),stage=$('preview-panel'),defaults=LibrarySegmentedControl.defaults;
    const config={...defaults,options:defaults.options.map(option=>({...option}))};
    let delivery;
    const runtime=LibrarySegmentedControl.mount(root,{...config,onValueChange(value){config.value=value;runtime.update({value});refresh();}});
    const cover=document.documentElement.hasAttribute('data-cover'),{ranges,themes,tabs}=LibraryStudioControls;
    const view=tabs(stage,()=>{runtime.settle();refresh();});
    function refresh() {if(view.code) delivery?.refresh();}
    const render=ranges([['width','px'],['height','px'],['padding','px'],['radius','px'],['duration','ms']],config,sync);
    function sync() {runtime.update(config);render();refresh();}
    $('label').addEventListener('input',event=>{config.label=event.target.value;sync();});
    $('fullWidth').addEventListener('change',event=>{config.fullWidth=event.target.checked;sync();});
    const serialize=()=>config.options.map(option=>[option.value,option.label,option.accessory].join(' | ')).join('\n');
    $('options').addEventListener('input',event=>{
        const rows=event.target.value.trim().split('\n').map(line=>line.split('|').map(part=>part.trim()));
        const valid=rows.length>=2&&rows.length<=5&&rows.every(row=>row.length>=2&&row.length<=3&&row[0]&&row[1])&&new Set(rows.map(row=>row[0])).size===rows.length;
        $('options').setAttribute('aria-invalid',String(!valid));if(!valid) return;
        config.options=rows.map(([value,label,accessory=''])=>({value,label,accessory}));
        if(!config.options.some(option=>option.value===config.value)) config.value=config.options[0].value;
        sync();
    });
    $('reset').addEventListener('click',()=>{
        Object.assign(config,defaults,{options:defaults.options.map(option=>({...option}))});
        $('label').value=config.label;$('fullWidth').checked=config.fullWidth;$('options').value=serialize();$('options').setAttribute('aria-invalid','false');sync();runtime.settle();
    });
    themes(stage,root,refresh);
    if(cover) {
        const reset=()=>{config.value=defaults.value;runtime.update({value:defaults.value});runtime.settle();delete root.dataset.intent;};
        stage.addEventListener('pointerleave',reset);document.addEventListener('pointerleave',reset);
        const destroy=runtime.destroy;runtime.destroy=()=>{stage.removeEventListener('pointerleave',reset);document.removeEventListener('pointerleave',reset);destroy();};
    } else {
        delivery=LibraryDelivery.register({
            id:'segmented-control',title:'Segmented Control · 分段控件',
            async bundle() {
                const snapshot=runtime.getConfig(),appearance=root.dataset.appearance;
                const [styles,effect,font]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()]);
                return {
                    html:'<div class="library-segmented-control" data-appearance="'+appearance+'"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibrarySegmentedInter')+'\n'+styles.replaceAll('Inter,','LibrarySegmentedInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-segmented-control").forEach(root => {\n  const instance = LibrarySegmentedControl.mount(root, {...config, onValueChange(value) { instance.update({value}); }});\n });\n})();',
                    background:appearance==='dark'?'#18181c':'#ffffff'
                };
            },
            prompt() {
                const snapshot=runtime.getConfig();
                return '制作 Segmented Control · 分段控件。当前配置 '+JSON.stringify(snapshot)+'，主题 '+root.dataset.appearance+'。2–5 个短选项，默认 Review / Activity / Files，role=group 和 aria-label，原生 button[type=button] 带 aria-pressed，只有当前项 tabindex=0。始终受控：onValueChange(value) 请求选择，由宿主 update({value}) 确认；悬停或聚焦调用 onOptionIntent 并派发 segmented-control:intent，不改变选择，segmented-control:change 表示请求。Tab 进入当前项，方向键循环，Home/End 首尾，Enter/空格和触屏轻触选择；取消不提交，失焦停稳。文字 Inter 600 13px/1.4，字重和大小不随选择变化，可选 accessory 为跟随文案的纯文本，间距6px。外框1px描边、圆角 '+snapshot.radius+' px；轨道3px内边距、选项间距2px，选项高度 '+snapshot.height+' px，水平内边距 '+snapshot.padding+' px（380px以下最多10px）；胶囊内圆角为外框减4px。浅色轨道#eeeef0，选中胶囊#ffffff，主文字#18181c，辅助#7b7b82，边框#e2e2e6，选中胶囊阴影0 1px 2px rgba(24,24,28,.06)；深色轨道#232328、胶囊#18181c、白色主文字、#9999a4辅助、#5c5c66边框。胶囊绝对定位在所有标签之下，x/width 使用临界阻尼解析弹簧，感知时长 '+snapshot.duration+' ms，bounce=0，角频率2π/(时长秒×1.2)，连续反转保留当前速度；结束停止动画帧。fullWidth='+snapshot.fullWidth+'，开启时总宽 '+snapshot.width+' px并受容器最大宽约束，选项等分但不压缩文案；空间不足横向滚动、隐藏滚动条，仅溢出边缘显示20px渐隐，选中项滚入视野。ResizeObserver处理字体和尺寸变化，首次挂载/编辑参数/重排即时定位。减少动态效果直接切换且关闭颜色过渡。无自动演示、虚拟光标或闲置循环。Vue 3 工作台加独立原生 HTML/CSS/JavaScript，无第三方运行依赖，无图片图标依赖；离线文档内嵌Inter及OFL许可。LibrarySegmentedControl.mount(root,{...config,onValueChange})，update/select/reset/settle/getConfig/inspect/destroy；选择回调逐实例确认，销毁清理监听、观察器、动画，重挂载先销毁，双实例独立。不含公共导航或工作台。';
            }
        });
    }
    sync();
})();
