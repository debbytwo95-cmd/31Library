(() => {
    'use strict';
    const $ = id => document.getElementById(id), root = $('tag-input'), stage = $('preview-panel');
    const defaults = LibraryTagInput.defaults, config = {...defaults,delimiters:[...defaults.delimiters]}, cover = document.documentElement.hasAttribute('data-cover');
    const iconURL = new URL('../../../../assets/icons/x-close.svg',location.href).href;
    const runtime = LibraryTagInput.mount(root,{...config,closeIcon:iconURL});
    const {ranges,themes,tabs} = LibraryStudioControls;
    let delivery;
    const snapshot = () => ({placeholder:config.placeholder,max:config.max,duration:config.duration,width:config.width,ignoreCase:config.ignoreCase,disabled:config.disabled,delimiters:[...config.delimiters],label:config.label,defaultValue:runtime.getValue()});
    const refresh = () => { if (view.code) delivery?.refresh(); };
    const render = ranges([['max','个'],['duration','s'],['width','px']],config,sync);
    function controls() {
        $('placeholder').value = config.placeholder; $('delimiters').value = config.delimiters.join('');
        ['ignoreCase','disabled'].forEach(key => { $(key).checked = config[key]; }); render();
    }
    function sync() { runtime.update({...config,closeIcon:iconURL}); controls(); refresh(); }
    $('placeholder').addEventListener('input',e => { config.placeholder = e.target.value; sync(); });
    $('delimiters').addEventListener('change',e => { config.delimiters = [...e.target.value]; sync(); });
    ['ignoreCase','disabled'].forEach(key => $(key).addEventListener('change',e => { config[key] = e.target.checked; sync(); }));
    $('reset').addEventListener('click',() => { Object.assign(config,defaults,{delimiters:[...defaults.delimiters]}); sync(); runtime.reset(); refresh(); });
    themes(stage,root,refresh);
    const view = tabs(stage,refresh);
    root.addEventListener('tag-input:change',refresh);
    if (cover) {
        stage.addEventListener('pointerenter',e => { if (e.isTrusted && e.pointerType === 'mouse') root.querySelector('input').focus({preventScroll:true}); });
        const leave = () => { root.querySelector('input').blur(); runtime.reset(); };
        stage.addEventListener('pointerleave',leave); document.addEventListener('pointerleave',leave);
    } else {
        delivery = LibraryDelivery.register({
            id:'tag-input',title:'Tag Input · 标签输入',
            async bundle() {
                const current = snapshot(), appearance = root.dataset.appearance;
                const [css,js,font,regular,icon] = await Promise.all([
                    LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),
                    LibraryDelivery.fontCSS(),LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),
                    LibraryDelivery.read(iconURL).catch(() => '')
                ]);
                let binary = ''; new Uint8Array(regular).forEach(b => { binary += String.fromCharCode(b); });
                const face = font.replaceAll('LibraryButtonInter','LibraryTagInputInter') + '\n@font-face{font-family:LibraryTagInputInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(binary) + ") format('truetype')}";
                current.closeIcon = icon ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(icon) : '';
                return {
                    html:'<div class="library-tag-input" data-appearance="' + appearance + '"></div>',
                    css:face + '\n' + css.replaceAll('Inter,"Noto Sans SC"','LibraryTagInputInter,Inter,"Noto Sans SC"'),
                    js:js + '\n(() => { const config = ' + JSON.stringify(current) + '; document.querySelectorAll(".library-tag-input").forEach(root => LibraryTagInput.mount(root,config)); })();',
                    background:appearance === 'dark' ? '#171717' : '#ffffff'
                };
            },
            prompt() {
                return '制作 Tag Input · 标签输入，参考 uibrik Tag Input 用户提供的源码与公开实时预览，适配现有项目。当前参数 ' + JSON.stringify(snapshot()) + '；主题 ' + root.dataset.appearance + '。'
                    + '外框 6px 内边距、12px 圆角、1px 内描边，聚焦 #a3a3a3 描边与 3px 18% 光环；标签 28px 高、8px 圆角、6px 间距，文字 Inter 600 14px/20px，标签最多展示 16ch，过长省略，默认 Design/Motion/React。'
                    + '透明输入框下方镜像绘制文字，Enter、delimiters 中的分隔符或失焦提交修剪后的非空文字；文字从镜像位置飞入新标签，底色从 .85 缩放并淡入，关闭按钮淡入。布局按 duration 秒无回弹弹簧移动，折行时外框高度同样缓动；删除项 160ms 缩小至 .8、淡出并模糊 2px，其他项立即补位。重复标签 300ms 在 0/-3/3/-2/0px 间轻推，ignoreCase 控制大小写去重。'
                    + '粘贴按换行、制表符及 delimiters 批量分割，最多 max 个，满额只读，调低上限不删除已有标签。空输入 Backspace 先选中最后标签、再次按下移除；← 在光标开头逐项选择，→ 后移并回到输入，Delete 移除，Escape 取消选择。点击或触摸关闭按钮移除并聚焦输入；输入法合成期间 Enter 不提交。禁用时整体 .5 透明度且忽略操作。placeholder 仅空列表显示，width 单位 px，label 为可访问名称。'
                    + '仅真实鼠标、键盘、触屏操作触发，不添加自动演示、模拟输入、虚拟光标或闲置循环；取消、失焦清除选择，减少动态效果时直接落定。原生 DOM/Web Animations API/ResizeObserver，无 React、Tailwind、Motion 依赖。样式全部隔离于 .library-tag-input。关闭图标仅使用 assets/icons/x-close.svg，离线交付内嵌它与 Inter 400/600 字体及 OFL 许可，缺失图标保留空位与可访问名称。'
                    + '引入一次 effect.css 与 effect.js，调用 LibraryTagInput.mount(root,config)，Vue onMounted 挂载、onBeforeUnmount 销毁。支持 defaultValue、value/onChange 受控模式（回调后 update({value})）、transform(text) 返回字符串或 null，tag-input:change 的 detail.value 返回候选值；实例提供 update/setValue/getValue/getConfig/reset/settle/inspect/destroy，destroy 清理监听、观察器、动画与节点，多实例独立。工作台重置恢复默认参数与标签并保留主题、页签，交付不包含工作台外框。';
            }
        });
    }
    sync();
})();
