(() => {
    'use strict';
    const $=id=>document.getElementById(id),config={...LibraryEllipticalGallery.defaults};
    const root=$('elliptical-gallery'),stage=$('preview-panel'),cover=document.documentElement.hasAttribute('data-cover');
    // Shared sample images in assets/images; ratios are width / height of each file.
    const images=[['apple-gradient-blur.jpg','红苹果柔焦渐变',896/1344],['orange-petals-macro.jpg','橙色花瓣微距',1080/720],['red-flower-motion-blur.jpg','红色花影动态模糊',1200/1593],['yellow-lily-sky.jpg','黄色百合与蓝天',928/1201],
        ['face-orange-petals-blur.jpg','橙色花影中的侧脸',1200/675],['peach-gradient-blur.jpg','粉橙渐变柔焦',1080/1920],['orange-lily-blur.jpg','橙色百合柔焦',1200/1593],['white-flower-motion-blur.jpg','白色花朵动态模糊',1160/776],
        ['coral-bloom-grain.jpg','珊瑚色花蕊颗粒渐变',736/1308],['peach-flower-blur.jpg','浅橙花朵与蓝天柔焦',1200/1593],['pink-petals-motion-blur.jpg','粉色花瓣动态模糊',499/333],['doves-orange-silhouette.jpg','橙色人影与白鸽',736/919]];
    const items=images.map(([file,alt,ratio])=>({src:'../../../../assets/images/'+file,alt,ratio}));
    if(cover)config.intro=false;
    const runtime=LibraryEllipticalGallery.mount(root,config,items);
    let codeVisible=false,delivery;
    const units={count:'张',speed:'°/s',spread:'%',ellipse:'%',size:'%',depth:'%',blur:'px'};
    function sync(){
        runtime.update(config);
        for(const [key,unit] of Object.entries(units)){
            const input=$(key);input.value=config[key];input.style.setProperty('--progress',(100*(config[key]-Number(input.min))/(Number(input.max)-Number(input.min)))+'%');
            $(key+'-output').replaceChildren(document.createTextNode(config[key]),Object.assign(document.createElement('span'),{textContent:unit}));
        }
        $('direction').value=String(config.direction);
        if(codeVisible)delivery?.refresh();
    }
    Object.keys(units).forEach(key=>$(key).addEventListener('input',event=>{config[key]=Number(event.target.value);sync();}));
    $('direction').addEventListener('change',event=>{config.direction=Number(event.target.value);sync();});
    $('reset').addEventListener('click',()=>{Object.assign(config,LibraryEllipticalGallery.defaults);sync();runtime.reset();});
    $('play').addEventListener('click',()=>{if(!codeVisible)runtime.resume();});$('pause').addEventListener('click',()=>runtime.pause());
    document.querySelectorAll('[data-stage-theme]').forEach(button=>button.addEventListener('click',()=>{
        stage.dataset.theme=root.dataset.appearance=button.dataset.stageTheme;
        document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});
        if(codeVisible)delivery?.refresh();
    }));
    function setTab(code){
        codeVisible=code;runtime.pause();stage.hidden=code;$('code-panel').hidden=!code;
        if(!code){runtime.update(config);runtime.resume();}
        [$('preview-tab'),$('code-tab')].forEach((tab,index)=>{const active=Boolean(index)===code;tab.classList.toggle('selected',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
        if(code)delivery?.refresh();
    }
    $('preview-tab').addEventListener('click',()=>setTab(false));$('code-tab').addEventListener('click',()=>setTab(true));
    document.querySelector('.tabs').addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();const code=event.key==='Home'?false:event.key==='End'?true:!codeVisible;setTab(code);$(code?'code-tab':'preview-tab').focus();
    });
    function prompt(snapshot={...config},appearance=root.dataset.appearance){
        return '制作 Elliptical Gallery · 椭圆环绕画廊，参考 Melius 首页图片轨道。'+snapshot.count+' 张朝向屏幕的图片卡片沿同一椭圆环绕，循环使用 '+items.length+' 张图片（'+images.map(([file,alt])=>alt+' '+file).join('、')+'），卡片比例取图片宽高比：宽度=基准宽×clamp(0.85×比例,1,1.5)，高度=min(宽/比例,宽×1.4)，图片 object-fit: cover；圆角 8px，1px rgba(10,10,10,.12) 描边，投影 0 14px 34px rgba(26,22,22,.14)，加载前显示 #d9d9d9 占位。不添加中央文案、卡片标签、图标或链接。主题 '+appearance+'，浅色背景 #fff，深色背景 #18181c。默认自动旋转 '+snapshot.speed+' 度/秒，方向 '+(snapshot.direction<0?'逆时针（前景从左向右）':'顺时针（前景从右向左）')+'；画布沿用原站 1440×900 视口比例：宽 100%、aspect-ratio 1440/900、最高一屏；视口窄于 700px 时高 100svh 且至少 840px。按画布高度 k=高/900 换算原站布局：顶部留白 96k、底部 24k，轨道中心位于两者中点；水平展开 '+snapshot.spread+'%（横向半径=宽×展开/2，最多 700px×展开/88，侧边卡片距边缘至少 12px），前景纵向半径=画布高×'+snapshot.ellipse+'%，后景为前景的 84%，图片基准宽=画布高×'+snapshot.size+'%；透视强度 '+snapshot.depth+'%（透视系数=强度×(横向半径/k)/633.6，最大 0.5），后景最大模糊 '+snapshot.blur+' px。前景卡片完整高度不越过底部留白，后景不越过顶部留白。窄竖屏画布（宽小于 700px 且高至少为宽的 1.2 倍）按原站手机版：卡片数取数量×10/17，横向半径=min(宽×1.05,480)×展开/88，两侧超出画布；基准宽=min(164,宽×0.44)；顶部留白 104、底部 16，中心位于两者之间 47% 处；画布低于 840px 时，104、16、164 按高/840 缩小。角度=相位+序号/数量×2π，x=sin(角度)×横向半径，y=中心偏移+cos(角度)×前景或后景半径；缩放=.72/(1-cos(角度)×透视系数)。深度 v=min(1,(cos+1)/2+悬停进度)，透明度 .35+.65v，后景 blur((1-v)×最大模糊) saturate(.6+.4v)，前景与悬停卡片清晰；层级前景 150+40cos、后景 10+40v、悬停 300。'+(snapshot.intro?'开场 1.14 秒内按 easeOutCubic 旋入：角度额外偏移 (1-进度)×1.2，横向半径从 35% 展开、纵向从 0 展开，透明度同步淡入。':'')+'速度按每 16ms 帧插值：平时以 2.5% 趋向巡航速度，悬停时以 12% 减速至停驻。悬停或键盘聚焦单张时，卡片在 340ms 内按 easeInOutCubic 放大，前景最多 30%、后景最多 70%，且高度不超过画布高度的 30%（图片宽度超过原站的 13.9% 时按比例放宽）、不进入顶部留白，其余三边留出 12px；移出后恢复旋转。真实鼠标或触屏水平拖拽改变相位（位移/(1.2×横向半径)），松手保留拖拽角速度并逐渐回到巡航速度，停住 80ms 后松手不滑行；触屏纵向仍滚动页面。触屏无悬停：轻触图片放大并停驻，再次轻触或轻触空白处释放。鼠标点击图片或空格切换暂停和继续，左右键步进，Home/Escape 复位并暂停；重置保留主题和页签。失焦、隐藏或滚出视口暂停，返回恢复；减少动态效果时取消开场、自动旋转、惯性和放大过渡，保留手动操作。原生 HTML/CSS/JavaScript、requestAnimationFrame、ResizeObserver、IntersectionObserver，无第三方依赖，图片以 data URI 内嵌。LibraryEllipticalGallery.mount(root,config,items) 接收 {src,alt,ratio} 列表（缺少 ratio 时按图片加载尺寸），提供 update/reset/pause/resume/getConfig/destroy，多实例隔离，重复挂载清理旧实例，销毁清除动画、事件和观察器。封面、预览和交付共用实现。';
    }
    async function embed(item){
        const bytes=new Uint8Array(await LibraryDelivery.read(new URL(item.src,location.href).href,true));let binary='';
        for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
        return {...item,src:'data:image/jpeg;base64,'+btoa(binary)};
    }
    if(!cover)delivery=LibraryDelivery.register({
        id:'elliptical-gallery',title:'Elliptical Gallery · 椭圆环绕画廊',
        async bundle(){
            // Capture the parameters before reading the stylesheet, script and images.
            const snapshot={...config},appearance=root.dataset.appearance;
            const [styles,effect,embedded]=await Promise.all([LibraryDelivery.read(new URL('gallery.css',location.href).href),LibraryDelivery.read(new URL('effect.js',location.href).href),Promise.all(items.map(embed))]);
            return {html:'<div class="library-elliptical-gallery" data-appearance="'+appearance+'"></div>',css:styles,
                js:'/* Sample images: provided for interface demonstration; rights remain with the original creators. Replace them before publishing. */\n'+effect+'\n(() => {\n const config = '+JSON.stringify(snapshot)+';\n const items = '+JSON.stringify(embedded)+';\n document.querySelectorAll(".library-elliptical-gallery").forEach(root => LibraryEllipticalGallery.mount(root,config,items));\n})();',
                prompt:prompt(snapshot,appearance),background:appearance==='dark'?'#18181c':'#fff'};
        },prompt
    });
    sync();
})();
