(() => {
    'use strict';
    const $ = id => document.getElementById(id), cover = document.documentElement.hasAttribute('data-cover');
    const config = { ...LibraryDepthField.defaults }, stage = $('preview-panel'), root = $('depth-field');
    const imageFiles = ['apple-gradient-blur.jpg', 'orange-petals-macro.jpg', 'face-orange-petals-blur.jpg', 'white-flower-motion-blur.jpg', 'coral-bloom-grain.jpg', 'doves-orange-silhouette.jpg'];
    const images = imageFiles.map(file => '../../../../assets/images/' + file);
    const ranges = [
        ['speed', '前进速度', 0, 60, 1, '深度单位/s'], ['entryBurst', '入场峰值速度', 0, 500, 5, '深度单位/s'],
        ['entryDuration', '入场时长', 0, 4, 0.1, 's'], ['entryDelay', '入场延迟', 0, 10, 0.1, 's'],
        ['scrollBoost', '滚动推动', 0, 100, 1, ''], ['rotationSpeed', '旋转速度', 0, 120, 1, '°/s'],
        ['spread', '空间展开', 2, 20, 0.5, '世界单位'], ['depth', '纵深', 20, 160, 1, '深度单位'],
        ['count', '图片数量', 6, 80, 1, '张'], ['imageSize', '图片尺寸', 0.3, 8, 0.1, '倍率'],
        ['imageRadius', '图片圆角', 0, 120, 1, 'px'],
    ];
    const texts = [['title', '标题'], ['subtitle', '副标题'], ['buttonText', '主按钮文字'], ['buttonHref', '主按钮链接'], ['secondaryButtonText', '次按钮文字'], ['secondaryButtonHref', '次按钮链接'], ['fontSize', '标题字号'], ['height', '组件高度']];
    const selects = {
        rotationDirection: ['旋转方向', [['counterclockwise', '逆时针'], ['clockwise', '顺时针']]],
        textAlign: ['文字对齐', [['left', '左对齐'], ['center', '居中'], ['right', '右对齐']]],
        imageOrigin: ['图场原点', [['top-left','左上'],['top-center','顶部'],['top-right','右上'],['center-left','左侧'],['center','中心'],['center-right','右侧'],['bottom-left','左下'],['bottom-center','底部'],['bottom-right','右下']]],
    };
    const controls = ranges.map(([key,label,min,max,step,unit]) => `<div class="range-control"><label for="${key}">${label}<output id="${key}-output" for="${key}"></output></label><input id="${key}" type="range" min="${min}" max="${max}" step="${step}"></div>`).join('')
        + texts.map(([key,label]) => `<div class="select-control"><label for="${key}">${label}</label>${key === 'title' ? `<textarea id="${key}" rows="2"></textarea>` : `<input id="${key}" type="text">`}</div>`).join('')
        + Object.entries(selects).map(([key,[label,values]]) => `<div class="select-control"><label for="${key}">${label}</label><select id="${key}">${values.map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></div>`).join('')
        + ['background','color'].map((key,i) => `<div class="select-control"><label for="${key}">${i?'文字颜色':'背景颜色'}</label><input type="color" id="${key}"></div>`).join('')
        + '<div class="toggle-row"><label for="showText">显示标题与按钮</label><input id="showText" type="checkbox"></div>';
    document.querySelector('.settings-actions').insertAdjacentHTML('beforebegin', controls);
    const runtime = LibraryDepthField.mount(root, config, images);
    let codeVisible = false, delivery;
    function sync() {
        ranges.forEach(([key,,, , ,unit]) => {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress', 100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
            $(key + '-output').textContent = config[key] + (unit ? ' ' + unit : '');
        });
        [...texts.map(([key])=>key), ...Object.keys(selects), 'background', 'color'].forEach(key => $(key).value = config[key]);
        $('showText').checked = config.showText;
        $('pause').textContent = config.paused ? '继续穿行' : '暂停'; $('pause').setAttribute('aria-pressed', String(config.paused));
    }
    function apply() { runtime.update(config); sync(); if (codeVisible) delivery?.refresh(); }
    ranges.forEach(([key]) => $(key).addEventListener('input', e => { config[key] = Number(e.target.value); apply(); }));
    [...texts.map(([key])=>key), ...Object.keys(selects), 'background', 'color'].forEach(key => $(key).addEventListener('input', e => { config[key] = e.target.value; apply(); }));
    $('showText').addEventListener('change', e => { config.showText = e.target.checked; apply(); });
    $('pause').addEventListener('click', () => { config.paused = !config.paused; apply(); });
    $('replay').addEventListener('click', () => { config.paused = false; apply(); runtime.replay(); });
    $('reset').addEventListener('click', () => {
        const dark = stage.dataset.theme === 'dark';
        Object.assign(config, LibraryDepthField.defaults, { paused: true, background: dark ? '#18181c' : '#ffffff', color: dark ? '#f5f5f5' : '#242120' });
        apply(); runtime.replay();
    });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        const dark = stage.dataset.theme === 'dark'; config.background = dark ? '#18181c' : '#ffffff'; config.color = dark ? '#f5f5f5' : '#242120';
        document.querySelectorAll('[data-stage-theme]').forEach(other => { other.classList.toggle('selected', other === button); other.setAttribute('aria-pressed', String(other === button)); }); apply();
    }));
    function setTab(code) {
        codeVisible = code; runtime.setVisible(!code); stage.hidden = code; $('code-panel').hidden = !code;
        [$('preview-tab'), $('code-tab')].forEach((tab,i) => { const active = Boolean(i) === code; tab.classList.toggle('selected',active); tab.setAttribute('aria-selected',String(active)); tab.tabIndex=active?0:-1; });
        if(code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click', () => setTab(false)); $('code-tab').addEventListener('click', () => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown', e => {
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault(); const code=e.key==='Home'?false:e.key==='End'?true:!codeVisible; setTab(code); $(code?'code-tab':'preview-tab').focus();
    });
    if(cover) {
        runtime.setVisible(false); runtime.replay();
        root.addEventListener('pointerenter', e => { if(e.pointerType==='touch') return; runtime.setVisible(true); runtime.replay(); });
        root.addEventListener('pointerleave', () => { runtime.setVisible(false); runtime.replay(); });
        root.addEventListener('pointercancel', () => { runtime.setVisible(false); runtime.replay(); });
        root.addEventListener('click', e => { if(e.target.closest('a')) { e.preventDefault(); parent.postMessage({type:'library:cover-open'}, location.origin); } });
    }
    function prompt(snapshot = {...config}) {
        return '接入 ReactDrops Depth Field · 纵深图场 1.4.19。React + ReactDOM，保留 depth-field.tsx、depth-model.ts、depth-renderer.ts 与 CSS。DOM 图片使用固定自然宽高比盒；动画帧只写 transform/opacity，CSS 原生 perspective 与深度排序，缓存 ResizeObserver 尺寸。'+(snapshot.showText?'显示标题和按钮，等待图片解码后从空场在标题后逐张浮现；':'不显示标题、副标题或按钮，等待图片解码后从空场在中心逐张浮现；')+'不规则笛卡尔图片云连续向前、淡入、近大远小、前景不透明离开。统一投影比例做屏幕圆周旋转，不拉伸宽高、不局部摆动。前进与旋转共享入场加速，到达间隔均衡，按完整深度周期和旋转评估覆盖及重叠；角方向与到达顺序独立、图片分配与空间构造顺序独立。真实滚动按动画帧合并，仅读取 scrollTop，不测量布局；脉冲平滑加速并衰减。减少动态效果时静止，不加入模拟操作。参数 speed/entryBurst 为深度单位每秒、entryDuration/entryDelay 为秒、rotationSpeed 为度每秒、imageRadius 为 px、imageSize 为倍率，spread/depth 为世界/深度单位，count 为张数。当前参数：'+JSON.stringify(snapshot,null,2)+'。使用同一组仓库图片 '+imageFiles.join('、')+'，相对 URL 兼容子路径，交付内嵌图片及本地 Inter Variable（Plus Jakarta Sans 不随仓库提供）。React 导入 ./components/depth-field，静态集成引入 dist 样式与脚本后 LibraryDepthField.mount(element,config,images)，支持 update/pause/resume/replay/reset/setVisible/getConfig/destroy，重复挂载自动清理；多实例独立，销毁清除事件、RAF、观察器。保留 ReactDrops Component License 1.0 及 React/字体许可，对外作为可复用组件或源码包再分发需另获授权。';
    }
    async function embed(url, mime) {
        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(url, location.href).href, true)); let binary='';
        for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
        return 'data:'+mime+';base64,'+btoa(binary);
    }
    if(!cover) delivery=LibraryDelivery.register({
        id:'depth-field', title:'Depth Field · 纵深图场', archive:true,
        readme:'本地示例 index.html 可离线打开，图片、React 与字体已内嵌。React 源码在 components/，Example.tsx 同步本次参数。npm install 后 npm run build 重新构建 dist。原组件 ReactDrops Component License 1.0 第 3 节限制作为组件库/可复用源码包再分发，需相应授权；保留全部许可。图片仅供界面演示。',
        async bundle(archive=false) {
            const snapshot={...config}, appearance=stage.dataset.theme;
            const [css,js,embedded,font,fontLicense,license,reactLicense,reactDOMLicense] = await Promise.all([
                LibraryDelivery.read(new URL('dist/depth-field.css',location.href).href), LibraryDelivery.read(new URL('dist/depth-field.js',location.href).href),
                Promise.all(images.map(src=>embed(src,'image/jpeg'))), embed('../../../../assets/fonts/inter-variable.woff2','font/woff2'),
                LibraryDelivery.read(new URL('../../../../assets/fonts/INTER-OFL.txt',location.href).href), LibraryDelivery.read(new URL('LICENSE.reactdrops.txt',location.href).href), LibraryDelivery.read(new URL('LICENSE.react.txt',location.href).href), LibraryDelivery.read(new URL('LICENSE.react-dom.txt',location.href).href),
            ]);
            const offline={...snapshot};
            if(offline.buttonHref==='../../index.html') offline.buttonHref='#controls';
            const init='\n(() => { const config = '+JSON.stringify(offline)+'; const images = '+JSON.stringify(embedded)+'; document.querySelectorAll("[data-library-depth-field]").forEach(element => LibraryDepthField.mount(element,config,images)); })();';
            const files={ 'LICENSE.reactdrops.txt':license, 'INTER-OFL.txt':fontLicense };
            if(archive) {
                const names=['LICENSE.react.txt','LICENSE.react-dom.txt','components/depth-field.tsx','components/depth-model.ts','components/depth-renderer.ts','components/depth-field.css','effect.tsx','build.mjs','package.json','package-lock.json','tsconfig.json'];
                const source=await Promise.all(names.map(async name=>[name,await LibraryDelivery.read(new URL(name,location.href).href)]));
                Object.assign(files,Object.fromEntries(source),{'dist/depth-field.js':js,'dist/depth-field.css':css});
                const sourcePackage=JSON.parse(files['package.json']); sourcePackage.scripts.check='tsc --noEmit && node --check build.mjs'; files['package.json']=JSON.stringify(sourcePackage,null,2);
                files['Example.tsx']=['im','port { DepthField } fr','om "./components/depth-field";'].join('')+'\nconst images = '+JSON.stringify(embedded)+';\nexport function Example() { return <DepthField {...'+JSON.stringify(offline)+'} images={images} />; }';
            }
            return {html:'<div data-library-depth-field style="width:100%"></div>'+(archive?'<p id="controls">Depth Field · 图片沿纵深持续穿行，滚动平滑加速；系统减少动态效果时静止。</p>':''),
                css:'/* Inter OFL license\n'+fontLicense.replace(/\*\//g,'* /')+'\n*/\n@font-face{font-family:"Inter Variable";font-weight:100 900;font-display:swap;src:url('+font+')}\n'+css,
                js:'/* React / ReactDOM MIT licenses\n'+reactLicense.replace(/\*\//g,'* /')+'\n'+reactDOMLicense.replace(/\*\//g,'* /')+'\n*/\n'+js+init,files,prompt:prompt(snapshot),background:appearance==='dark'?'#18181c':'#ffffff'};
        },prompt,
    });
    sync();
    window.addEventListener('pagehide', e=>{ if(e.persisted) runtime.setVisible(false); else runtime.destroy(); });
    window.addEventListener('pageshow', e=>{ if(e.persisted) runtime.setVisible(!codeVisible&&!cover); });
})();
