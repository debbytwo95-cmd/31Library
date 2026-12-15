(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryLikeButton.defaults;
    const config = { ...defaults }, root = $('like-component'), stage = $('preview-panel');
    const runtime = LibraryLikeButton.mount(root, config), cover = document.documentElement.hasAttribute('data-cover');
    let codeVisible = false, delivery;
    function sync() {
        for (const key of Object.keys(defaults)) $(key).value = config[key];
        for (const [key, unit] of [['burst', '%'], ['corner', 'px']]) {
            const input = $(key);
            input.style.setProperty('--progress', 100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent: unit }));
        }
        if (codeVisible) delivery?.refresh();
    }
    for (const key of Object.keys(defaults)) $(key).addEventListener(['effect', 'color'].includes(key) ? 'change' : 'input', event => {
        if (key === 'start' && event.target.value === '') return;
        runtime.update({ [key]: ['start', 'burst', 'corner'].includes(key) ? Number(event.target.value) : event.target.value });
        Object.assign(config, runtime.getConfig()); sync();
    });
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); runtime.reset(defaults); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.settle(); stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => { const active = Boolean(index) === code; tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false)); $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) {
        stage.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') runtime.setLiked(true); });
        document.addEventListener('pointerleave', () => { runtime.reset(); root.querySelector('button').blur(); });
    } else delivery = LibraryDelivery.register({
        id: 'like-button', title: 'Like Button · 点赞按钮',
        readme: '将交付 HTML 中含心形 SVG 的完整 .library-like 容器放入页面。LibraryLikeButton.mount(root, config) 返回 update(patch)、setLiked(boolean)、settle()、reset()、getConfig()、getState()、destroy()。onChange({liked,count}) 与 library-like-change 事件用于连接业务。示例只维护本地状态。移除前 destroy；再次 mount 自动销毁旧实例并保留原图标。20px 心形来自共享 assets/icons/heart.svg，未点赞轮廓、点赞填充。心形、Inter 字体与 OFL 许可内嵌。',
        async bundle() {
            const snapshot = { ...config }, appearance = root.dataset.appearance;
            const [styles, effect, font, heart] = await Promise.all([
                LibraryDelivery.read(new URL('button.css', location.href).href),
                LibraryDelivery.read(new URL('effect.js', location.href).href), LibraryDelivery.fontCSS(),
                LibraryDelivery.read(new URL('../../../../assets/icons/heart.svg', location.href).href)
            ]);
            return {
                html: '<div class="library-like" data-appearance="' + appearance + '">' + heart + '</div>',
                css: font.replaceAll('LibraryButtonInter', 'LibraryLikeInter') + '\n' + styles.replaceAll('Inter,', 'LibraryLikeInter,Inter,'),
                js: effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-like").forEach(root => LibraryLikeButton.mount(root, config));\n})();',
                background: appearance === 'dark' ? '#18181c' : '#ffffff'
            };
        },
        prompt() {
            return '实现 Like Button · 点赞按钮。当前参数 ' + JSON.stringify(config) + '，主题 ' + root.dataset.appearance + '。start 为未点赞整数计数（0–999999999999），点赞加 1，取消减回基数；effect 为 Bloom/Firework；burst 为 0–100%，0 关闭粒子；corner 为 0–22px；color 为 Red（#e5484d）或 Ink（浅色 #18181c、深色 #ffffff）。44px 高胶囊、水平内边距16px、图文间距8px、图标位20px，Inter Semibold 15px、行高1、字距-0.02em；数值滚动槽18px高。数字使用 en-US 千位分隔和等宽数字，按从右向左位数固定节点，只替换变化的数字。点赞新数字从下进入、旧数字上移离开，取消相反；420ms cubic-bezier(.22,1,.36,1)，按字符位从右往左错峰40ms。Bloom 为圆片变空心环480ms、七对不同配色彩点扩散620ms并延迟80ms；Firework 十二枚确定性粒子横向抛出、纵向先升后落720ms，随机种子固定，颜色使用粉紫绿蓝橙红浅蓝。图标层缩至0再过冲1.3、回弹.92并到1，总650ms；取消260ms轻缩。20px 心形使用共享 assets/icons/heart.svg 原始路径，未点赞显示当前文字颜色的轮廓，点赞填充当前颜色并缩放回弹；禁止替换或重绘。原生 HTML/CSS/JavaScript 与 Web Animations API，无第三方运行依赖；独立交付内嵌原心形 SVG、Inter 和字体许可。放置含心形 SVG 的完整 .library-like 容器，调用 LibraryLikeButton.mount(root, config)，返回 update/reset/setLiked/settle/getConfig/getState/destroy；onChange({liked,count}) 或 library-like-change 连接业务，业务请求由宿主处理。update 静态同步参数不触发粒子，reset 恢复初始未点赞状态。多实例独立，重复挂载先销毁旧实例，销毁清理所有事件动画。仅真实点击、轻触、Enter/空格切换，无自动演示、虚拟光标或闲置循环。连续反转立即取消旧动画；pointercancel、Escape、失焦和页面隐藏结束动画并保留点赞状态。减少动态效果时静态更新且无粒子、缩放或滚动。封面真实移入点赞、移出静态复位，封面逻辑不进入独立交付。异步读取前截取当前参数和主题，交付初始未点赞。';
        }
    });
    sync();
})();
