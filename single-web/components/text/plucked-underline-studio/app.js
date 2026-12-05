(() => {
    'use strict';
    const $ = id => document.getElementById(id), root = $('plucked-underline'), stage = $('preview-panel');
    const defaults = LibraryPluckedUnderline.defaults, config = { ...defaults,words:[...defaults.words],hrefs:[...defaults.hrefs] };
    const runtime = LibraryPluckedUnderline.mount(root,config), cover = document.documentElement.hasAttribute('data-cover');
    const { ranges,words,themes,tabs } = LibraryStudioControls;
    let delivery;
    const refresh = () => { if (view.code) delivery?.refresh(); };
    const render = ranges([['fontSize','px'],['msPerPixel','ms/px'],['depthLimit','px'],['strokeWidth','px'],['gap','px']],config,sync);
    function sync() { runtime.update(config);Object.assign(config,runtime.inspect().config);render();refresh(); }
    words($('words'),config,sync);
    $('hrefs').addEventListener('input',event => { config.hrefs = event.target.value.split(/[,，\n]/).map(value => value.trim());sync(); });
    $('hrefs').addEventListener('blur',() => { $('hrefs').value = config.hrefs.join(', '); });
    $('reset').addEventListener('click',() => {
        Object.assign(config,defaults,{ words:[...defaults.words],hrefs:[...defaults.hrefs] });
        $('words').value = config.words.join(', ');$('hrefs').value = config.hrefs.join(', ');
        $('selection-status').textContent = '所有参数实时生效';sync();
    });
    root.addEventListener('click',event => {
        const link = event.target.closest('a');if (!link) return;event.preventDefault();
        if (cover) parent.postMessage({ type:'library:cover-open' },location.origin);
        else $('selection-status').textContent = '已选择 '+link.textContent+' · '+link.getAttribute('href');
    });
    themes(stage,root,refresh);
    const view = tabs(stage,code => { runtime.reset();if (code) delivery?.refresh(); });
    if (cover) {
        stage.addEventListener('pointerleave',() => runtime.reset());
        document.addEventListener('pointerleave',() => runtime.reset());
    } else {
        delivery = LibraryDelivery.register({
            id:'plucked-underline',title:'Plucked Underline · 拨弦下划线',
            async bundle() {
                const snapshot = { ...config,words:[...config.words],hrefs:[...config.hrefs] }, appearance = root.dataset.appearance;
                const [styles,effect,font] = await Promise.all([
                    LibraryDelivery.read(new URL('plucked-underline.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<nav class="library-plucked-underline" data-appearance="'+appearance+'" aria-label="Sections"></nav>',
                    css:font.replaceAll('LibraryButtonInter','LibraryPluckedUnderlineInter')+'\n'+styles.replaceAll('font-family:Inter,','font-family:LibraryPluckedUnderlineInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-plucked-underline").forEach(root => LibraryPluckedUnderline.mount(root, config));\n})();',
                    background:appearance==='dark' ? '#18181c' : '#f7f7f8'
                };
            },
            prompt() {
                return '制作 Plucked Underline · 拨弦下划线。参考 https://microinteractions.dev/plucked-underline/ 。原生 nav 与真实 a href，文字 '+JSON.stringify(config.words)+'，链接地址 '+JSON.stringify(config.hrefs)+'；主题 '+root.dataset.appearance+'，Inter Semibold '+config.fontSize+' px，间距 '+config.gap+' px，至少 44px 点击高度，窄屏自动换行，超长单项省略。每条弦为 viewBox="0 0 100 12" 的 SVG，固定二次贝塞尔路径从 M0 6 到 100 6；指针拨弦点 x 限制 15–85%，深度 clamp(width/18,2,'+config.depthLimit+') px，控制点 y=6+2*depth。每次触发先禁用过渡、写路径并强制样式提交，再打开 clip-path 与 data-ringing；路径 d 在振动中保持不变，仅 scaleY 到 0.001，vector-effect:non-scaling-stroke 保持 '+config.strokeWidth+' px 描边。振动时长 clamp(width*'+config.msPerPixel+',400,1200) ms（系数 '+config.msPerPixel+' ms/px），ResizeObserver 随字体和布局重测；保留参考 linear() 衰减振荡采样，约 2.4 周期、阻尼比 0.2。打开 140ms、收起 110ms，cubic-bezier(.23,1,.32,1)。鼠标进入仅武装，首次真实 pointermove 才拨弦，文档记录前次指针坐标以排除滚动误触发；移出只收拢，不冻结余振。键盘 focus-visible 立即显示平直下划线和焦点环，Enter 原生导航。触屏与笔 pointerdown 拨弦，振完停留 400ms 后收起，pointercancel 立即复位，50ms 共享时间戳屏蔽模拟鼠标事件。窗口失焦、离页和重置清理；减少动态效果立即显隐。无自动演示、虚拟光标或闲置循环。组件样式限定 .library-plucked-underline，无第三方运行依赖，需现代浏览器 CSS linear()/clip-path/ResizeObserver，内嵌 Inter 字体与许可。引入一次样式与脚本，再 LibraryPluckedUnderline.mount(root,config)，支持 update/reset/inspect/destroy、多实例独立与重复挂载清理，销毁移除监听、观察器、计时器和过渡。宿主自行配置链接目标与 aria-current="page" 当前页状态；交付不含工作台导航、参数面板或封面跳转。';
            }
        });
    }
    sync();
})();
