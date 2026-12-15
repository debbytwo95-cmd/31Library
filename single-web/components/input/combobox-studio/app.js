(() => {
    'use strict';
    const $ = id => document.getElementById(id), root = $('combobox'), stage = $('preview-panel'), field = root.parentElement;
    const defaults = LibraryCombobox.defaults, config = { ...defaults }, cover = document.documentElement.hasAttribute('data-cover');
    const keys = ['source', 'multiple', 'autocomplete', 'creatable', 'trigger', 'side', 'disabled', 'debounce', 'width'];
    const iconFiles = { chevron:'chevron-down.svg', check:'check.svg', plus:'plus-03.svg', close:'x-close.svg' };
    LibraryCombobox.data.stack.forEach(option => { iconFiles[option.icon] = option.icon + '.svg'; });
    const runtime = LibraryCombobox.mount(root, config);
    const { ranges, themes, tabs } = LibraryStudioControls;
    let delivery, icons = {};
    const snapshot = () => { const copy = {}; keys.forEach(key => { copy[key] = config[key]; }); return copy; };
    const refresh = () => { if (view.code) delivery?.refresh(); };
    const render = ranges([['debounce', 'ms'], ['width', 'px']], config, sync);
    function controls() {
        $('source').value = config.source; $('side').value = config.side;
        ['multiple', 'autocomplete', 'creatable', 'trigger', 'disabled'].forEach(key => { $(key).checked = config[key]; });
        $('debounce-control').hidden = config.source !== 'async';
        field.dataset.side = config.side;
    }
    function sync() { runtime.update({ ...snapshot(), icons }); controls(); render(); refresh(); }
    ['source', 'side'].forEach(key => $(key).addEventListener('change', event => { config[key] = event.target.value; sync(); }));
    ['multiple', 'autocomplete', 'creatable', 'trigger', 'disabled'].forEach(key => $(key).addEventListener('change', event => { config[key] = event.target.checked; sync(); }));
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); runtime.reset(); sync(); });
    themes(stage, root, refresh);
    const view = tabs(stage, () => { runtime.close(); runtime.settle(); refresh(); });
    // Icons come from the shared assets/icons folder; missing ones stay blank.
    Promise.all(Object.entries(iconFiles).map(([name, file]) => LibraryDelivery.read(new URL('../../../../assets/icons/' + file, location.href).href).then(markup => [name, markup], () => null)))
        .then(list => { icons = Object.fromEntries(list.filter(Boolean)); sync(); });
    if (cover) {
        const input = () => root.querySelector('input');
        stage.addEventListener('pointerenter', event => { if (event.isTrusted && event.pointerType === 'mouse') input()?.focus({ preventScroll:true }); });
        const leave = () => { input()?.blur(); runtime.reset(); runtime.update({ ...snapshot(), icons }); };
        stage.addEventListener('pointerleave', leave); document.addEventListener('pointerleave', leave);
    } else {
        delivery = LibraryDelivery.register({
            id:'combobox', title:'Combobox · 组合搜索框',
            async bundle() {
                const current = { ...snapshot(), icons }, appearance = root.dataset.appearance;
                const fontURL = weight => new URL('../../../../assets/fonts/inter-' + weight + '.ttf', location.href).href;
                const [css, js, font, regular] = await Promise.all([
                    LibraryDelivery.read(new URL('effect.css', location.href).href), LibraryDelivery.read(new URL('effect.js', location.href).href),
                    LibraryDelivery.fontCSS(), LibraryDelivery.read(fontURL(400), true)
                ]);
                let binary = ''; new Uint8Array(regular).forEach(byte => { binary += String.fromCharCode(byte); });
                const face = font.replaceAll('LibraryButtonInter', 'LibraryComboboxInter') + '\n@font-face{font-family:LibraryComboboxInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(binary) + ") format('truetype')}";
                return {
                    html:'<div class="library-combobox" data-appearance="' + appearance + '"></div>',
                    css:face + '\n' + css.replaceAll('Inter,"Noto Sans SC"', 'LibraryComboboxInter,Inter,"Noto Sans SC"'),
                    js:js + '\n(() => { const config = ' + JSON.stringify(current) + '; document.querySelectorAll(".library-combobox").forEach(root => LibraryCombobox.mount(root, config)); })();',
                    background:appearance === 'dark' ? '#18181c' : '#ffffff'
                };
            },
            prompt() {
                return '制作 Combobox · 组合搜索框，参考 uibrik Combobox（Pro）公开实时预览独立实现，原源码未公开。当前参数 ' + JSON.stringify(snapshot()) + '；当前主题 ' + root.dataset.appearance + '。'
                    + 'source 为 options（本地分组选项 Frameworks：React、Next.js、Vue、Svelte、Angular；Languages：TypeScript、JavaScript、Python、Rust、Go、Swift、Kotlin，默认单选 Next.js，多选 React 与 TypeScript）或 async（人员检索，空输入显示前 5 位建议，输入后按 debounce ms 防抖、约 420ms 返回姓名或部门匹配，新请求中止旧请求，首次加载显示 3 行脉动骨架，已有结果时保留并降至 60% 透明度）；'
                    + 'multiple 为多选，autocomplete 为行内补全，creatable 为无完全匹配时显示分隔线和 Create “query” 行，trigger 为是否显示字段右侧的展开按钮（chevron，关闭时隐藏且右内边距由 36px 收为 12px，点击字段仍可展开），side 为 bottom/top 首选方向（空间不足翻转），disabled 为禁用，width 为字段宽度 px。'
                    + '字段：最小高 40px、圆角 12px、内边距 4px 36px 4px 12px、1px 内描边，聚焦时采用当前主题主文字色描边加 3px 18% 同色光环；Inter 400 14px/20px，强调 Inter 600。右侧 chevron 展开时以弹簧（bounce .22 / .36s）转 180°。'
                    + '面板：距字段 6px，圆角 16px，最高 296px 并受可用空间限制，阴影 0 12px 32px -8px rgba(0,0,0,.18)；打开从 translateY(-6px) scale(.97) 透明弹簧展开（bounce .18 / .34s），关闭 150ms 淡出至 translateY(-4px) scale(.98)；高度随结果弹簧伸缩（bounce 0 / .26s）。'
                    + '选项：最小高 36px、圆角 12px、内边距 6px 8px、间距 10px；分组标题 12px/600 灰色。单块 #eeeef0 高亮随指针和方向键以无回弹弹簧（.26s）滑动并适配高度；匹配片段加粗，其余灰色；选中项右侧勾选图标以 pathLength 描边 260ms 画出。'
                    + '行内补全：输入为最佳选项开头时，在输入文字后以 70% 灰色显示剩余部分，Tab 或 → 接受，Enter 选择高亮项，Escape 收起并恢复已选文字，失焦同样收起。单选选中后填入名称并收起，聚焦时全选已选文字且显示完整列表；多选保持展开，选中项成为光标前 28px 高、圆角 8px、13px/600 的标签，弹性缩放进入、缩小淡出，Backspace 在空输入时移除最后一项。'
                    + '图标只使用仓库 assets/icons 中的 chevron-down.svg、check.svg、plus-03.svg、x-close.svg（标签移除，12px）及 brand-react、brand-nextjs、brand-vue、brand-svelte、brand-angular、brand-typescript、brand-javascript、brand-python、brand-rust、brand-golang、brand-swift、brand-kotlin（Simple Icons 单色，16px 置于选项左侧），描边与填充改为 currentColor 以灰色适配明暗，不改轮廓；图标缺失时保留空白位置及可访问名称，不绘制替代图形。默认只响应真实鼠标、键盘与触屏，无自动展开、演示、虚拟光标或闲置循环；减少动态效果时直接定位高亮、面板与标签。'
                    + '原生 HTML/CSS/JavaScript，无 React/Tailwind/Motion 运行依赖；放置 .library-combobox，引入一次隔离样式和 effect.js 后调用 LibraryCombobox.mount(root, config)，Vue 在 onMounted 挂载、onBeforeUnmount 销毁。提供 update/open/close/setValue/getValue/reset/settle/inspect/getConfig/destroy，onChange(value)、onSearch(query, signal)、onCreate(query) 回调与 combobox:change/open/close 事件；destroy 清理监听、请求、ResizeObserver、RAF 和节点，多实例独立。交付内嵌 Inter 400/600 字体与 OFL 许可及所用图标，代码不含工作台和索引外框。';
            }
        });
    }
    sync();
})();
