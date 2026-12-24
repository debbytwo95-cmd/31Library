(() => {
    'use strict';
    const $ = id => document.getElementById(id), defaults = LibraryGradientSection.defaults;
    const config = { ...defaults }, root = $('gradient-section'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');
    const runtime = LibraryGradientSection.mount(root, config);
    let codeVisible = false, delivery;
    function sync() {
        runtime.update(config);
        for (const key of Object.keys(defaults)) {
            $(key).value = config[key];
            if ($(key).type === 'range') {
                $(key).style.setProperty('--progress', (100 * (config[key] - Number($(key).min)) / (Number($(key).max) - Number($(key).min))) + '%');
                $(key + '-output').replaceChildren(document.createTextNode(config[key]), Object.assign(document.createElement('span'), { textContent:['inertia','recovery'].includes(key) ? 'ms' : '%' }));
            }
        }
        if (codeVisible) delivery?.refresh();
    }
    Object.keys(defaults).forEach(key => $(key).addEventListener('input', event => {
        config[key] = event.target.type === 'range' ? Number(event.target.value) : event.target.value; sync();
    }));
    $('reset').addEventListener('click', () => { Object.assign(config, defaults); runtime.reset(); sync(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab, index) => {
            const active = Boolean(index) === code;
            tab.classList.toggle('selected', active); tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false));
    $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    if (cover) {
        stage.dataset.coverTone = 'light';
        stage.addEventListener('pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') runtime.go(true); });
        stage.addEventListener('pointerleave', runtime.reset);
        stage.addEventListener('pointercancel', runtime.reset);
        stage.addEventListener('click', event => { if (!event.target.closest('button')) parent.postMessage({ type:'library:cover-open' }, location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'gradient-section', title:'Gradient Section · 渐变区块转场',
            async bundle() {
                const snapshot = { ...config }, appearance = stage.dataset.theme;
                const [styles, effect, font] = await Promise.all([
                    LibraryDelivery.read(new URL('gradient-section.css', location.href).href),
                    LibraryDelivery.read(new URL('effect.js', location.href).href), LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<div class="library-gradient-section" role="region" aria-label="渐变区块，向下滚动查看下一节" tabindex="0"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryGradientInter') + '\n' + styles.replaceAll('Inter,','LibraryGradientInter,Inter,'),
                    js:effect + '\n(() => {\n const config = ' + JSON.stringify(snapshot) + ';\n document.querySelectorAll(".library-gradient-section").forEach(root => LibraryGradientSection.mount(root, config));\n})();',
                    background:appearance === 'dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                const snapshot = { ...config };
                return '制作 Gradient Section · 渐变区块转场，属于组件 / 区块转场。参考 Julian Fella 的 Gradient Section Transition 视频，独立实现曲面扫过和苔绿柔光；原始触发方式未确认，采用真实滚动驱动。使用原生 HTML/CSS/JavaScript 与 Canvas 2D，无第三方运行库，接入现有 Vue 3 + Vite 或目标框架并处理卸载。当前参数：' + JSON.stringify(snapshot) + '。curve 为屏高百分比的弧度（0–100%），softness 为屏高百分比柔边宽度（3–40%），distance 为可滚动距离占容器高度的比例（100–400%），inertia 为滚动惯性响应时间（0–400ms，默认 160ms，0 为直接跟随），elasticity 为轮廓拉伸幅度（0–100%，默认 70%，0 关闭动态拉伸），recovery 为独立尾部回收响应时间（200–1400ms，默认720ms）；glow/paper/ink 为六位 Hex 颜色，四个文本参数分别控制首末节标题与副标题。固定一屏 viewport，原生纵向滚动 track 高度为 100% + distance%，原生滚动归一化进度作为目标，经临界阻尼惯性跟随后驱动曲面与文字，解析积分使用 omega=4.6/(inertia/1000)，按真实帧间隔计算，反向输入消减旧方向速度，不拦截原生滚动；在整体进度之外独立计算两侧 rim、中间 belly 和尾部弧度 closingArc；rim 用 100+inertia*0.25 ms 临界阻尼，belly 用 180+inertia*0.75 ms、阻尼比0.86，末段上沿 exitLift 用 recovery*0.8 ms，尾弧 closingArc 用 recovery ms，两者均为临界阻尼、单调柔和回收。使用真实 dt 的二阶弹簧解析积分。拉伸量为 clamp((rim-belly)*6.4,-0.7,0.7)*elasticity/100，改变前后弧度与横向轮廓幂次，不能只整体平移或缩放整幅画面。下滚时中间拉长、两侧随后跟上；退出弧度采用 closingArc+deformation*0.6，横向轮廓幂次采用0.85+abs(deformation)*0.4，使尾部保持宽而饱满，避免缩尖。末段基础尾弧从进度0.62到0.96趋向零，独立弹簧让长弧变浅、展平再退出，先保留拉长轮廓，再慢慢回收；exitLift 独立缓慢上移，不能在主体速度停下时就将整条尾弧提前移出画面，停手后仍能观察到形状回收。前后边界随滚动及轮廓形变共同变化，通过平滑混合浅色、苔绿、深色形成柔边曲面。首节衬线标题在左上角，末节在左下角；Georgia 系统字体，辅助文案 Inter 11px，内嵌字体及许可。只响应真实滚动、触屏纵向滑动、按钮点击和键盘方向键/PageUp/PageDown/Home/End/空格，无自动循环、虚拟光标或模拟输入。首次保持静止，滚动停止后短暂惯性收敛，整体进度、两侧、中间与尾弧都达到各自目标且速度接近零时停止逐帧绘制，可及时反向滚动；按钮通过原生平滑滚动抵达首末节。失焦、隐藏、触屏取消时清除惯性；pointercancel 只取消按钮或键盘导航，不中断浏览器接管的原生触屏滑动。重置立即清空速度并回到首节。尊重减少动态效果，移除曲面和位移，直接切换内容。提供 LibraryGradientSection.mount(root,config)，实例 update/reset/go/destroy/getState，多实例独立，重复挂载及销毁释放事件、ResizeObserver 和 RAF。所有样式在 .library-gradient-section 内隔离，文本用 textContent 写入，交付不含公共导航、参数面板或封面跳转。实际挂载并验证正常动态下的触发前、运动中、结束、反向复位、触屏与键盘、减少动态效果和离线双实例。';
            }
        });
    }
    sync();
})();
