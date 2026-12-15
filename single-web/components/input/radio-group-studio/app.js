(() => {
    'use strict';
    const $=id => document.getElementById(id),root=$('radio-group'),stage=$('preview-panel'),defaults=LibraryRadioGroup.defaults;
    const config={...defaults,options:defaults.options.map(option => ({...option}))},runtime=LibraryRadioGroup.mount(root,config);
    const cover=document.documentElement.hasAttribute('data-cover'),{ranges,themes,tabs}=LibraryStudioControls;
    let delivery;
    const refresh=() => {if(view.code) delivery?.refresh();};
    const render=ranges([['width','px'],['padding','px'],['gap','px'],['radius','px'],['duration','ms'],['dotDuration','ms']],config,sync);
    function sync() {runtime.update(config);render();refresh();}
    for(const key of ['label','name','accent','darkAccent']) $(key).addEventListener('input',event => {config[key]=event.target.value;sync();});
    $('disabled').addEventListener('change',event => {config.disabled=event.target.checked;sync();});
    const serialize=() => config.options.map(option => [option.value,option.label,option.description].join(' | ')).join('\n');
    $('options').addEventListener('input',event => {
        const rows=event.target.value.trim().split('\n').map(line => line.split('|').map(part => part.trim()));
        const valid=rows.length>=2 && rows.length<=6 && rows.every(row => row.length>=2 && row.length<=3 && row[0] && row[1]) && new Set(rows.map(row => row[0])).size===rows.length;
        $('options').setAttribute('aria-invalid',String(!valid));
        if(!valid) return;
        config.options=rows.map(([value,label,description='']) => ({value,label,description}));
        if(!config.options.some(option => option.value===config.value)) config.value=config.options[0].value;
        sync();
    });
    root.addEventListener('radio-group:change',event => {config.value=event.detail.value;refresh();});
    $('reset').addEventListener('click',() => {
        Object.assign(config,defaults,{options:defaults.options.map(option => ({...option}))});
        for(const key of ['label','name','accent','darkAccent']) $(key).value=config[key];
        $('disabled').checked=config.disabled;$('options').value=serialize();$('options').setAttribute('aria-invalid','false');sync();runtime.settle();
    });
    themes(stage,root,refresh);
    const view=tabs(stage,() => {runtime.settle();refresh();});
    if(cover) {
        const fit=() => root.style.setProperty('--radio-cover-scale',Math.min(1,(stage.clientWidth-40)/config.width,Math.max(0,stage.clientHeight-90)/root.offsetHeight));
        const sizeObserver=new ResizeObserver(fit);sizeObserver.observe(stage);sizeObserver.observe(root);fit();
        const destroy=runtime.destroy;runtime.destroy=() => {sizeObserver.disconnect();destroy();};
        const reset=() => {config.value=defaults.value;runtime.update({value:defaults.value});runtime.settle();};
        stage.addEventListener('pointerleave',reset);document.addEventListener('pointerleave',reset);
        root.addEventListener('click',event => {if(event.isTrusted) parent.postMessage({type:'library:cover-open'},location.origin);});
    } else {
        delivery=LibraryDelivery.register({
            id:'radio-group',title:'Radio Group · 弹簧单选组',
            async bundle() {
                const snapshot=runtime.getConfig(),appearance=root.dataset.appearance;
                const [styles,effect,font]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()]);
                return {
                    html:'<div class="library-radio-group" data-appearance="'+appearance+'"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryRadioGroupInter')+'\n'+styles.replaceAll('Inter,','LibraryRadioGroupInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-radio-group").forEach(root => LibraryRadioGroup.mount(root, config));\n})();',
                    background:appearance==='dark'?'#18181c':'#ffffff'
                };
            },
            prompt() {
                const snapshot=runtime.getConfig();
                return '制作 Radio Group · 弹簧单选组，参考 https://uiarc.dev/components/radio-group 的公开源码。当前配置 '+JSON.stringify(snapshot)+'；当前主题 '+root.dataset.appearance+'。宽度 '+snapshot.width+' px，随容器收缩；每行内边距 '+snapshot.padding+' px、行间距 '+snapshot.gap+' px、圆角 '+snapshot.radius+' px。fieldset/legend 包含 2–6 个 label 包裹的原生 input[type=radio]；标题 Inter 600 13px/1.5，描述 400 12px/1.5，上间距 2px；标记 17px、内点 7px、与文案间距 12px。选中框只有一个，绝对定位在行背景之上和文字之下，1px 选中边框与选中色 5% oklab 混合透明底。原生 radio 的 name 保留表单提交，留空生成实例唯一名称。Tab 进入当前项，原生方向键循环与空格选择，支持真实鼠标悬停或点击切换、触屏轻触和取消，封面、详情与独立组件沿用同一切换反馈；仅封面移出复位，详情与独立组件保留当前选择。选中框 y/height 使用临界阻尼弹簧，感知时长 '+snapshot.duration+' ms，圆点从 scale .4/opacity 0 到 scale 1/opacity 1，感知时长 '+snapshot.dotDuration+' ms；bounce=0，角频率 2π/(感知时长秒×1.2)，解析积分，连续选择保留当前速度。按下圆环缩至 .88、未选圆点淡预览，松开恢复。首次挂载、尺寸改变和参数编辑即时落位；ResizeObserver 观察每行，长描述换行。减少动态效果直接切换；失焦或取消停稳，静止后停止帧。无自动演示、虚拟光标或闲置循环。浅色选中色 '+snapshot.accent+'，深色 '+snapshot.darkAccent+'，禁用 '+snapshot.disabled+'。原生 HTML/CSS/JavaScript，Vue 3 工作台接入，无第三方运行依赖，离线交付内嵌 Inter 及 OFL 许可。不使用额外图片或图标。加载隔离 CSS 与效果脚本，LibraryRadioGroup.mount(root, config)；update/select/reset/settle/getConfig/inspect/destroy。传 onValueChange 时受控，由宿主 update({value}) 确认；省略时内部管理。选择请求派发 radio-group:change。重挂载销毁旧实例，移除前 destroy 清理监听、观察器与动画，双实例独立；显式共享 name 时遵循原生单选框分组语义。表单 reset 回到挂载初值，交付初值使用当前选择，不含公共导航或工作台。';
            }
        });
    }
    sync();
})();
