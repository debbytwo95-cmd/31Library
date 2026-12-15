(() => {
    'use strict';
    const $ = id => document.getElementById(id), config = { ...LibraryCurved.defaults };
    const root = $('curved-carousel'), stage = $('preview-panel');
    const cover = document.documentElement.hasAttribute('data-cover');

    const images = [
        ['apple-gradient-blur.jpg','Afterglow','柔焦苹果'], ['orange-petals-macro.jpg','Petal Study','花瓣微距'],
        ['red-flower-motion-blur.jpg','Soft Static','红色花影'], ['yellow-lily-sky.jpg','Golden Hour','百合与蓝天'],
        ['face-orange-petals-blur.jpg','Quiet Light','花影侧脸'], ['peach-gradient-blur.jpg','Daydream','粉橙渐变'],
        ['orange-lily-blur.jpg','Wild Bloom','橙色百合'], ['white-flower-motion-blur.jpg','Paper Moon','白色花影'],
        ['coral-bloom-grain.jpg','Coral Notes','珊瑚花蕊'], ['peach-flower-blur.jpg','Pale Signal','浅橙花影'],
        ['pink-petals-motion-blur.jpg','Small Hours','粉色花瓣'], ['orange-lily-blur.jpg','Open Circle','人影与白鸽']
    ];
    const items = images.map(([file,title,caption]) => ({ src:'../../../../assets/images/' + file,title,caption }));
    const runtime = LibraryCurved.mount(root,config,items);
    let codeVisible = false, delivery;
    const units = { curve:'',cardWidth:'px',cardHeight:'px',gap:'px',radius:'px',momentum:'%',captionSize:'px',numberSize:'px',captionPadding:'px',captionFade:'' };
    function sync() {
        runtime.update(config);
        for (const [key,unit] of Object.entries(units)) {
            const input = $(key); input.value = config[key];
            input.style.setProperty('--progress',(100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min))) + '%');
            $(key + '-output').replaceChildren(document.createTextNode(config[key]),Object.assign(document.createElement('span'),{ textContent:unit }));
        }
        ['showCaptions','showNumbers'].forEach(key => { $(key).checked = config[key]; });

        if (codeVisible) delivery?.refresh();
    }
    Object.keys(units).forEach(key => $(key).addEventListener('input',event => { config[key] = Number(event.target.value); sync(); }));
    ['showCaptions','showNumbers'].forEach(key => $(key).addEventListener('change',event => { config[key] = event.target.checked; sync(); }));
    $('reset').addEventListener('click',() => { Object.assign(config,LibraryCurved.defaults); sync(); runtime.reset(); });
    document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click',() => {
        stage.dataset.theme = root.dataset.appearance = button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other => {
            other.classList.toggle('selected',other === button); other.setAttribute('aria-pressed',String(other === button));
        });
        if (codeVisible) delivery?.refresh();
    }));
    function setTab(code) {
        codeVisible = code; runtime.settle(); stage.hidden = code; $('code-panel').hidden = !code;
        if (!code) runtime.resume();
        [$('preview-tab'),$('code-tab')].forEach((tab,index) => {
            const active = Boolean(index) === code; tab.classList.toggle('selected',active); tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1;
        });
        if (code) delivery?.refresh();
    }
    $('preview-tab').addEventListener('click',() => setTab(false)); $('code-tab').addEventListener('click',() => setTab(true));
    document.querySelector('.tabs').addEventListener('keydown',event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault(); const code = event.key === 'Home' ? false : event.key === 'End' ? true : !codeVisible;
        setTab(code); $(code ? 'code-tab' : 'preview-tab').focus();
    });
    function prompt(snapshot = { ...config },appearance = root.dataset.appearance) {
        return '实现 Curved Carousel · 曲面轮播，原生 Canvas 2D、HTML/CSS/JavaScript，无第三方依赖；接入 Vue 3 + Vite。主题 '+appearance+'，当前参数 '+JSON.stringify(snapshot)+'。curve 曲率0–1.5，cardWidth/cardHeight/gap/radius/captionSize/numberSize/captionPadding 单位px；momentum 每16.667ms惯性保留百分比；captionFade 0–1底部黑色遮罩；showCaptions/showNumbers布尔。循环纹理逐列采样：arc(x)=x*(1+curve*.2*(x/half)^2)，half=max(260,width/2)；透视为 max(900,width*1.15)/(max(900,width*1.15)+curve*210*n^2)，卡片向两侧抬升 min(curve*120,(height-cardHeight)/2+16)*n^2。水平拖拽松手惯性衰减，纵向触摸保留页面滚动；方向键浏览，Home复位，Escape停止；取消、失焦、隐藏与离开视口停止。减少动态效果关闭惯性；不添加自动播放或模拟输入。图片和标题采用同组仓库assets/images资源，白色标题与编号绘入纹理，居中裁切、圆角及底部渐变。容器.library-curved须有明确高度；引入carousel.css与effect.js，LibraryCurved.mount(root,config,items)，items含src/title。API update/reset/settle/resume/getConfig/getState/destroy，多实例独立，重复挂载先清理；Vue卸载调用destroy。交付内嵌同组图片、Inter字体及SIL OFL许可，可离线使用，图片版权归原作者。不要带入工作台、导航或封面跳转。';
    }
    if (cover) {
        const resetCover = () => runtime.reset();
        document.addEventListener('pointerleave',resetCover);root.addEventListener('pointerleave',resetCover);window.addEventListener('blur',resetCover);
        let downX = 0;
        root.addEventListener('pointerdown',event => { downX = event.clientX; });
        root.addEventListener('click',event => { if (event.isTrusted && Math.abs(event.clientX - downX) < 6) parent.postMessage({ type:'library:cover-open' },location.origin); });
    } else {
        delivery = LibraryDelivery.register({
            id:'curved-carousel',title:'Curved Carousel · 曲面轮播',
            async bundle() {
                const snapshot = { ...config },appearance = root.dataset.appearance;
                const [styles,effect,font,regularFont,embedded] = await Promise.all([
                    LibraryDelivery.read(new URL('carousel.css',location.href).href),
                    LibraryDelivery.read(new URL('effect.js',location.href).href),LibraryDelivery.fontCSS(),
                    LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',location.href).href,true),
                    Promise.all(items.map(async item => {
                        const bytes = new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true));
                        let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
                        return { ...item,src:'data:image/jpeg;base64,' + btoa(binary) };
                    }))
                ]);
                const serialized = value => JSON.stringify(value).replaceAll('<','\\u003c');
                let regularBinary = ''; new Uint8Array(regularFont).forEach(byte => { regularBinary += String.fromCharCode(byte); });
                const regularFace = '@font-face{font-family:LibraryCurvedInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,' + btoa(regularBinary) + ') format("truetype")}';
                return {
                    html:'<div class="library-curved" data-appearance="' + appearance + '" style="height:560px"></div>',
                    css:font.replaceAll('LibraryButtonInter','LibraryCurvedInter') + '\n' + regularFace + '\n' + styles.replaceAll('Inter,','LibraryCurvedInter,Inter,'),
                    js:'/* Images: 31Library assets/images; rights retained by original creators. */\n' + effect + '\n(() => {\n const config = ' + serialized(snapshot) + ';\n const items = ' + serialized(embedded) + ';\n document.querySelectorAll(".library-curved").forEach(root => LibraryCurved.mount(root,config,items));\n})();',
                    prompt:prompt(snapshot,appearance),background:appearance === 'dark' ? '#18181c' : '#f7f7f8'
                };
            },prompt
        });
    }
    sync();
})();
