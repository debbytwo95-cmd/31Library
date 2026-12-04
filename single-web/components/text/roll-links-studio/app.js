(() => {
    'use strict';
    const $=id => document.getElementById(id), root=$('roll-links'), stage=$('preview-panel');
    const defaults=LibraryRollLinks.defaults, config={ ...defaults,words:[...defaults.words] };
    const runtime=LibraryRollLinks.mount(root,config), cover=document.documentElement.hasAttribute('data-cover');
    const { ranges,words,themes,tabs }=LibraryStudioControls;
    let delivery;
    const refresh=() => { if(view.code) delivery?.refresh(); };
    const render=ranges([['fontSize','px'],['stagger','ms'],['stiffness',''],['damping',''],['gap','px'],['dim','']],config,sync);
    function sync() { runtime.update(config);render();refresh(); }
    words($('words'),config,sync);
    $('reset').addEventListener('click',() => {
        Object.assign(config,defaults,{ words:[...defaults.words] });$('words').value=config.words.join(', ');sync();
    });
    themes(stage,root,refresh);
    const view=tabs(stage,code => { runtime.reset();if(code) delivery?.refresh(); });
    if(cover) {
        stage.addEventListener('pointerleave',() => runtime.reset());
        document.addEventListener('pointerleave',() => runtime.reset());
    } else {
        delivery=LibraryDelivery.register({
            id:'roll-links',title:'Roll Links · 滚动链接',
            async bundle() {
                const snapshot={ ...config,words:[...config.words] }, appearance=root.dataset.appearance;
                const [styles,effect,font]=await Promise.all([
                    LibraryDelivery.read(new URL('roll-links.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS()
                ]);
                return {
                    html:'<nav class="library-roll-links" data-appearance="'+appearance+'" aria-label="滚动链接菜单"></nav>',
                    css:font.replaceAll('LibraryButtonInter','LibraryRollLinksInter')+'\n'+styles.replaceAll('font-family:Inter,','font-family:LibraryRollLinksInter,Inter,'),
                    js:effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n document.querySelectorAll(".library-roll-links").forEach(root => LibraryRollLinks.mount(root, config));\n})();',
                    background:appearance==='dark' ? '#171717' : '#f7f7f8'
                };
            },
            prompt() {
                return '制作 Roll Links · 滚动链接。菜单文字 '+JSON.stringify(config.words)+'，每行一个按钮，右上角 01 起的编号，Inter Semibold，字号 '+config.fontSize+' px，行高 1.1，字距 -0.04em，行距 '+config.gap+' px，窄容器按最长行缩小。主题 '+root.dataset.appearance+'；浅色主体 #17181a，深色 #fff，其他行不透明度 '+config.dim+'。每个字符有两层相同文字，以 1.1em 窗口裁切，双层字鼓 translateY 从 0 到 -50%，逐字错峰 '+config.stagger+' ms。单位质量为 1，弹簧刚度 '+config.stiffness+' s⁻²，阻尼 '+config.damping+' s⁻¹，保留超调；逐帧最多 1/30 s 并分 4 子步积分。鼠标悬停或 Tab 聚焦时上滚并高亮，移出或失焦同方向错峰回滚；点击、Enter、空格重新播放，触屏轻触播放一次，最后一字启程 650ms 后回滚，pointercancel 与窗口失焦立即复位。无自动演示、虚拟光标或闲置循环，停稳停止动画帧；减少动态效果时直接更新状态。原生 HTML/CSS/JavaScript，无第三方运行库，内嵌仓库 Inter 字体和许可，中文系统回退。放置独立 nav 结构、引入一次隔离样式与脚本、调用 LibraryRollLinks.mount(root, config)，提供 update/reset/inspect/destroy，多实例独立，重挂载先销毁旧实例，销毁清理事件、ResizeObserver 和动画。按钮激活派发 roll-links:activate 事件，detail 含 index、word，由宿主接入路由或导航。交付排除工作台和站点导航。';
            }
        });
    }
    sync();
})();
