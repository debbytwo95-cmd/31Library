(() => {
    'use strict';
    const $=id => document.getElementById(id), root=$('price-switch'), stage=$('preview-panel');
    const defaults=LibraryPriceSwitch.defaults, config={ ...defaults }, runtime=LibraryPriceSwitch.mount(root,config);
    const cover=document.documentElement.hasAttribute('data-cover'), { ranges,themes,tabs }=LibraryStudioControls;
    const texts=['freeLabel','premiumLabel','monthlyLabel','annualLabel'];
    const colors=['background','activeBackground','freeText','paidText','inactiveText','borderColor'];
    let delivery;
    const refresh=() => { if(view.code) delivery?.refresh(); };
    const render=ranges([['width','px'],['height','px'],['duration','ms'],['bounce',''],['borderWidth','px']],config,sync);
    function sync() { runtime.update(config);render();refresh(); }
    texts.forEach(key => {
        $(key).addEventListener('input',event => { config[key]=event.target.value || defaults[key];sync(); });
        $(key).addEventListener('blur',() => { $(key).value=config[key]; });
    });
    colors.forEach(key => $(key).addEventListener('input',event => { config[key]=event.target.value;sync(); }));
    $('shadow').addEventListener('change',event => { config.shadow=event.target.checked;sync(); });
    $('reset').addEventListener('click',() => {
        Object.assign(config,defaults);texts.concat(colors).forEach(key => { $(key).value=config[key]; });$('shadow').checked=config.shadow;
        runtime.reset();sync();
    });
    themes(stage,root,refresh);
    const view=tabs(stage,() => { runtime.settle();refresh(); });
    if(cover) {
        root.querySelectorAll('button').forEach((button,i) => button.addEventListener('pointerenter',event => {
            if(event.isTrusted && event.pointerType==='mouse') runtime.select(['free','annual','monthly','annual'][i]);
        }));
        stage.addEventListener('pointerleave',() => runtime.reset());
        document.addEventListener('pointerleave',() => runtime.reset());
    } else {
        delivery=LibraryDelivery.register({
            id:'price-switch',title:'Price Switch · 价格切换',
            async bundle() {
                const snapshot={ ...config }, appearance=root.dataset.appearance;
                const [styles,effect,font]=await Promise.all([
                    LibraryDelivery.read(new URL('effect.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<div class="library-price-switch" data-appearance="'+appearance+'" aria-label="价格方案"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryPriceSwitchInter')+'\n'+styles.replaceAll('Inter,','LibraryPriceSwitchInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-price-switch").forEach(root => LibraryPriceSwitch.mount(root, config));\n})();',
                    background:appearance==='dark'?'#171717':'#ffffff'
                };
            },
            prompt() {
                return '制作 Price Switch · 价格切换，参考公开 Framer Price Switch 的 Free、Premium Monthly、Premium Annual 三态布局。文案依次为 '+JSON.stringify(texts.map(key => config[key]))+'。宽度 '+config.width+' px（随容器收缩），高度 '+config.height+' px，内边距 4 px、两半间隔 4 px，圆角 40 px，主胶囊圆角 30 px。免费与付费主标签 Inter Regular 18px、行高 1.2、字距 -0.04em；免费状态周期副标签 12px/-0.02em，付费展开默认 18px/-0.04em（窄容器自适应到最低 12px）。背景与小胶囊 '+config.background+'，主胶囊 '+config.activeBackground+'，免费选中文字 '+config.freeText+'，周期选中文字 '+config.paidText+'，未选中文字 '+config.inactiveText+'，边框 '+config.borderColor+' / '+config.borderWidth+' px，投影 '+config.shadow+'。当前演示主题 '+root.dataset.appearance+'。点击 Premium 进入年付，点击月付或年付可直接选择；黑色主胶囊滑到右半，标题淡出、周期标签展开，小胶囊滑动并放大到所选周期。单位质量弹簧，感知时长 '+config.duration+' ms、回弹量 '+config.bounce+'；阻尼比 1-bounce，角频率 5.5/(阻尼比*duration秒)，每帧最多 1/30 秒、四子步积分，连续切换保留当前位置与速度，停稳停止帧。真实鼠标、触屏、Enter/空格、方向键循环、Home/End；radiogroup/radio、aria-checked、当前项 roving tabindex，Premium 为辅助入口且不增加 Tab 停靠。触屏取消不提交选择，失焦时停稳，减少动态效果直接切换。无自动演示、虚拟光标或闲置循环。原生 HTML/CSS/JavaScript，无第三方运行依赖，内嵌 Inter 字体与 OFL 许可。放置 .library-price-switch 容器，加载一次隔离 CSS 与脚本，再调用 LibraryPriceSwitch.mount(root, config)。提供 select/update/reset/settle/inspect/destroy、onChange 回调和 price-switch:change 事件；多实例独立，重挂载销毁旧实例，移除前 destroy 清理事件、ResizeObserver 和动画。长文案省略并保留完整可访问名称；交付不含工作台和封面跳转。初始为 Free。';
            }
        });
    }
    sync();
})();
