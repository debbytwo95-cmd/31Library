(() => {
    'use strict';
    const $=id=>document.getElementById(id), root=$('amount-pad'), stage=$('preview-panel');
    const defaults=LibraryAmountPad.defaults, config={...defaults}, runtime=LibraryAmountPad.mount(root,config);
    const {ranges,themes,tabs}=LibraryStudioControls, cover=document.documentElement.hasAttribute('data-cover');
    let delivery;
    const refresh=()=>{if(view.code)delivery?.refresh();};
    const render=ranges([['size','px'],['width','px'],['decimals','']],config,sync);
    function sync(){runtime.update(config);render();refresh();}
    ['currency','label'].forEach(key=>$(key).addEventListener('input',event=>{config[key]=event.target.value;sync();}));
    $('max').addEventListener('input',event=>{if(event.target.value!=='' && event.target.validity.valid){config.max=Number(event.target.value);sync();}});
    $('max').addEventListener('blur',()=>{$('max').value=config.max;});
    $('reset').addEventListener('click',()=>{Object.assign(config,defaults);['currency','label','max'].forEach(key=>{$(key).value=config[key];});runtime.reset();sync();});
    themes(stage,root,refresh);
    const view=tabs(stage,()=>{runtime.settle();refresh();});
    if(cover){
        stage.addEventListener('pointerenter',event=>{if(event.isTrusted && event.pointerType==='mouse')root.querySelector('input').focus({preventScroll:true});});
        root.addEventListener('click',event=>{if(event.isTrusted)parent.postMessage({type:'library:cover-open'},location.origin);});
        const leave=()=>{root.querySelector('input').blur();runtime.reset();};
        stage.addEventListener('pointerleave',leave);document.addEventListener('pointerleave',leave);
    }else{
        delivery=LibraryDelivery.register({
            id:'amount-pad',title:'Amount Pad · 金额输入',
            async bundle(){
                const snapshot={...config}, appearance=root.dataset.appearance;
                const [css,js,font]=await Promise.all([LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()]);
                return {html:'<div class="library-amount-pad" data-appearance="'+appearance+'"></div>',css:font.replaceAll('LibraryButtonInter','LibraryAmountPadInter')+'\n'+css.replaceAll('Inter,','LibraryAmountPadInter,Inter,'),js:js+'\n(() => { const config = '+JSON.stringify(snapshot)+'; document.querySelectorAll(".library-amount-pad").forEach(root => LibraryAmountPad.mount(root, config)); })();',background:appearance==='dark'?'#18181c':'#ffffff'};
            },
            prompt(){
                const snapshot={...config};
                return '制作 Amount Pad · 金额输入，依据用户提供的 uibrik Amount Pad 源码适配。当前参数 '+JSON.stringify(snapshot)+'；currency 为货币前缀，decimals 为 0–6 位小数，max 为最大金额（单位为当前货币），size 为初始字号 px，width 为最大宽度 px，label 为真实输入的可访问名称，defaultValue 为空字符串。Inter 600、行高 1.15、字距 -0.035em、等宽数字。当前主题 '+root.dataset.appearance+'。无卡片底色与额外键盘，居中显示货币和金额，空值淡灰 0；真实 input 使用 decimal/numeric 移动键盘。数字由 -0.42em、0.8 倍、5px 模糊落入，单位质量弹簧 bounce .38 / .42s；位置与缩放弹簧 bounce .12 / .36s，连续输入延续当前位置和速度。数字按左侧位置标识，千分位逗号按从右数的组标识，增长时平滑移动；小数未填位显示浅色 0。超出 max 或小数位数时拒绝输入，红字在零宽末位 600ms 内下落、短停再弹离；超限提示 Up to 加格式化上限显示 1400ms，已有金额用 stiffness 900、damping 20、初速度 -260 的衰减弹簧抖动。12 位整数上限；按内容实测宽度自动缩小，不改变原始字号。Backspace 删除最后字符，Escape 清空，清空从右侧每 35ms 错峰下落；粘贴替换金额并逐字符通过相同规则，支持 1250.50 与 1,250.50、逗号小数。默认仅真实鼠标、键盘和触屏输入触发，无自动输入、演示、虚拟光标或闲置循环；焦点光标为 CSS 闪烁，失焦隐藏。取消或失焦时结束临时动画并保留金额；减少动态效果直接显示正常数字及位置，拒绝数字只淡入淡出。原生 HTML/CSS/JavaScript，无 React/Tailwind/Motion 运行依赖；在现有页面放置 .library-amount-pad，加载一次隔离样式和 effect.js 后调用 LibraryAmountPad.mount(root,config)，Vue 在 onMounted 挂载、onBeforeUnmount 销毁。提供 update/press/clear/paste/setValue/reset/settle/inspect/getConfig/destroy，onChange(value,amount) 与 amount-pad:change 事件；reset 恢复默认参数与空金额，destroy 清理输入监听、媒体监听、ResizeObserver、RAF 和节点，多实例独立。交付内嵌 Inter 字体和 OFL 许可，代码不含工作台和索引外框。';
            }
        });
    }
    sync();
})();
