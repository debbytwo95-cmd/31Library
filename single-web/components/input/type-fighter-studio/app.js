(() => {
    'use strict';
    const $ = id => document.getElementById(id), root = $('type-fighter'), stage = $('preview-panel');
    const defaults = LibraryTypeFighter.defaults, config = {...defaults}, cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryTypeFighter.mount(root,config);
    const {ranges,themes,tabs} = LibraryStudioControls;
    let delivery;
    const snapshot = () => ({...config,defaultValue:runtime.getValue()});
    const refresh = () => { if (view.code) delivery?.refresh(); };
    const render = ranges([['flyDuration','s'],['sparkCount','个'],['penSpeed','px/s'],['width','px']],config,sync);
    function controls() {
        for (const key of ['mode','placeholder','label']) $(key).value = config[key];
        $('disabled').checked = config.disabled;
        document.querySelectorAll('[data-comet-control]').forEach(n=>{ n.hidden = config.mode !== 'comet'; });
        document.querySelector('[data-cursive-control]').hidden = config.mode !== 'cursive'; render();
    }
    function sync() { runtime.update(config); controls(); refresh(); }
    for (const key of ['placeholder','label']) $(key).addEventListener('input',e=>{ config[key] = e.target.value; sync(); });
    $('mode').addEventListener('change',e=>{ config.mode = e.target.value; sync(); });
    $('disabled').addEventListener('change',e=>{ config.disabled = e.target.checked; sync(); });
    $('reset').addEventListener('click',()=>{ Object.assign(config,defaults); sync(); runtime.reset(); refresh(); });
    themes(stage,root,refresh);
    const view = tabs(stage,refresh);
    root.addEventListener('type-fighter:change',refresh);
    if (cover) {
        stage.addEventListener('pointerenter',e=>{ if (e.isTrusted && e.pointerType === 'mouse') root.querySelector('input').focus({preventScroll:true}); });
        const leave = () => { root.querySelector('input').blur(); runtime.reset(); };
        stage.addEventListener('pointerleave',leave); document.addEventListener('pointerleave',leave);
    } else {
        delivery = LibraryDelivery.register({
            id:'type-fighter',title:'Type Fighter · 飞入手写输入',
            async bundle() {
                const current = snapshot(), appearance = root.dataset.appearance;
                const [css,js,font,regular] = await Promise.all([
                    LibraryDelivery.read(new URL('effect.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),
                    LibraryDelivery.fontCSS(),LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true)
                ]);
                let binary = ''; new Uint8Array(regular).forEach(b=>{ binary += String.fromCharCode(b); });
                const face = font.replaceAll('LibraryButtonInter','LibraryTypeFighterInter') + '\n@font-face{font-family:LibraryTypeFighterInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(binary) + ") format('truetype')}";
                return {
                    html:'<div class="library-type-fighter" data-appearance="' + appearance + '"></div>',
                    css:face+'\n'+css.replaceAll('Inter,"Noto Sans SC"','LibraryTypeFighterInter,Inter,"Noto Sans SC"'),
                    js:js+'\n(() => { const config = '+JSON.stringify(current)+'; document.querySelectorAll(".library-type-fighter").forEach(root => LibraryTypeFighter.mount(root,config)); })();',
                    background:appearance === 'dark' ? '#171717' : '#ffffff'
                };
            },
            prompt() {
                return '制作 Type Fighter · 飞入手写输入，依据 uibrik Type Fighter 公开实时演示独立实现并适配目标项目。当前参数 '+JSON.stringify(snapshot())+'；主题 '+root.dataset.appearance+'。'
                    +'输入框默认 420px 宽、48px 高、16px 水平内边距、12px 圆角，浅色填充 #f5f5f5、字色 #171717；深色填充 #262626、字色 #fafafa。文字 Inter 400 16px/24px。聚焦有 4px 低透明度光环。placeholder 单位字符串、label 为原生输入框的可访问名称、disabled 禁用输入、width 单位 px。'
                    +'mode=comet 时，新增字素从框外随机方向飞入各自排版落点，旋转和 2px 模糊按立方减速衰减，flyDuration 单位秒；每个落点按 sparkCount 个微小单色粒子散开并在 240–420ms 消失，字形 160ms 轻弹结束。多个字符可并发飞入，不能复制或丢失文本。'
                    +'mode=cursive 时，英文字母大小写、数字、空格及常用标点采用独立绘制的 SVG 单线手写笔画，1.45px 描边，按路径长度和 penSpeed 像素/秒依次揭示；保留手写连笔与上下延伸。中文、表情和未覆盖字形保留原字并逐字横向揭示，每字时长为 max(160ms,字宽×4/penSpeed×1000ms)，不能声称有真实中文笔画。原站 Pro 源码未获取，手写路径为近似重绘。'
                    +'底层保留原生 text input，外层 aria-hidden 视觉镜像不拦截输入，Intl.Segmenter 按字素分段。支持鼠标与触屏定位/拖动选区、方向键、Home/End、Shift 选区、Backspace/Delete、原生撤销重做与粘贴。IME 合成中显示原生文字，不对拼音和候选变化播放；记录整个合成事务中真实 compositionstart/input 的来源，确认后按当前模式触发一次，不只检查 compositionend.isTrusted，兼容结束事件被标为非可信的原生输入法提交。取消不产生字符动画，重置清除事务标记，中文词组和中英混输均有效。长内容随光标横向滚动。失焦、pointercancel、pagehide、窗口失焦或减少动态效果直接完成动画并清除粒子，保留文本；无空闲 RAF 循环。'
                    +'仅真实输入触发动效，不添加自动演示、虚拟光标、模拟输入或闲置循环。默认空值；defaultValue 为初始化及 reset 恢复内容，setValue 和参数更新静态生效，工作台重置清空、恢复所有默认参数并保留主题/页签。'
                    +'原生 DOM、SVG 和 requestAnimationFrame 实现，无第三方效果依赖；Vue 3 onMounted 调用 LibraryTypeFighter.mount(root,config)，onBeforeUnmount 调用 destroy。实例提供 update/setValue/getValue/getConfig/reset/settle/inspect/destroy，onChange(value) 与 type-fighter:change 的 detail.value 返回文本；挂载新实例先销毁旧实例，清理 RAF、监听、ResizeObserver 与 DOM，同页多实例独立。'
                    +'引入一次隔离于 .library-type-fighter 的样式与运行时后放置容器，交付只含组件。内嵌 Inter 400/600 字体及 OFL 许可，不使用图片或额外图标；中文回退系统字体。封面、预览和导出共用实现及当前参数，静态初始内容不自动播放。';
            }
        });
    }
    sync();
})();
