(() => {
  const $=id=>document.getElementById(id),root=$('furnace-glow'),stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  // The cover shares every default and only moves under a real pointer.
  const effect=mountFurnaceGlow(root,cover?{autoplay:false}:{}),initial=effect.getConfig();
  const palettes={
    dark:{fogColor:initial.fogColor,titleColor:initial.titleColor,background:initial.background},
    light:{fogColor:'#ff8285',titleColor:'#18181c',background:'#ffffff'}
  };
  const controls=[...document.querySelectorAll('.furnace-controls input')],cleanup=[];
  let delivery;
  function listen(target,type,handler){target.addEventListener(type,handler);cleanup.push(()=>target.removeEventListener(type,handler));}
  function sync(){
    const config=effect.getConfig();
    controls.forEach(input=>{
      if(input.type==='checkbox')input.checked=config[input.id];else if(input.value!==String(config[input.id]))input.value=config[input.id];
      if(input.type==='range'){
        input.style.setProperty('--progress',(config[input.id]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
        const output=$(input.id+'-value');output.value=(config[input.id]+' '+output.dataset.unit).trim();
      }
    });
    $('state').textContent=root.dataset.renderer==='WebGL'?'WebGL2':'WebGL2 不可用';delivery?.refresh();
  }
  controls.forEach(input=>listen(input,'input',()=>{
    effect.update({[input.id]:input.type==='range'?Number(input.value):input.type==='checkbox'?input.checked:input.value});sync();
  }));
  listen($('reset'),'click',()=>{effect.update({...initial,...palettes[stage.dataset.theme]});effect.reset();sync();});
  document.querySelectorAll('[data-stage-theme]').forEach(button=>listen(button,'click',()=>{
    stage.dataset.theme=button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});
    effect.update(palettes[stage.dataset.theme]);sync();
  }));
  if(cover)listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery=mountLabWorkbench({
    id:'furnace-glow',title:'Furnace Glow · 熔炉辉光',clear:effect.reset,
    async bundle(){
      const snapshot=effect.getConfig(),base=location.href;
      const [styles,license,font]=await Promise.all([
        LibraryDelivery.read(new URL('component.css',base).href),LibraryDelivery.read(new URL('../../../../assets/fonts/INTER-OFL.txt',base).href),
        LibraryDelivery.read(new URL('../../../../assets/fonts/inter-400.ttf',base).href,true)
      ]);
      let binary='';new Uint8Array(font).forEach(byte=>{binary+=String.fromCharCode(byte);});
      const face='/* Inter font license\n'+license.replace(/\*\//g,'* /')+'\n*/\n@font-face{font-family:LibraryFurnaceInter;font-weight:400;font-display:swap;src:url(data:font/ttf;base64,'+btoa(binary)+') format("truetype")}\n';
      return {html:'<div class="library-furnace-glow" role="img" aria-label="熔炉辉光：红色槽形光上流过两道光脉冲，雾气在中央缓慢翻涌"></div>',css:face+styles,background:snapshot.background,
        js:'(() => {\nconst mountFurnaceGlow = '+mountFurnaceGlow.toString()+';\ndocument.querySelectorAll(".library-furnace-glow").forEach(root => mountFurnaceGlow(root,'+JSON.stringify(snapshot).replaceAll('<','\\u003c')+'));\n})();'};
    },
    prompt(){
      return '实现 Furnace Glow · 熔炉辉光：用原生 JavaScript 与 WebGL2（GLSL ES 3.00）制作可独立复用的背景动效，接入现有 Vue 3 + Vite 工作台。'
        +'画面：黑色背景上一道 U 形红色光槽，两侧立壁贴住画面边缘向上收淡，内侧各有一条橙白亮带，底部是两组粉白细线构成的地线，弯角处散成扇形光丝；地线中央白热。槽内有暗红薄雾、细小像素点，中上方是字距很宽的标题，越靠两侧越淡。画面高度以 1230 单位为基准，变宽时只拉长地面。'
        +'按以下顺序渲染：'
        +'1) 光槽：只在尺寸、glow 或 glowColor 变化时重绘。把多个旋转高斯光核与 18 根 softplus 弯曲光丝的光量相加，按 1−exp(−光量) 曝光，得到预乘颜色和不透明度，左右镜像；立壁亮带与弯角扇形光丝的光量再乘沿光线方向拉长的数值噪声，形成细微拉丝，细于一个像素的部分淡出；glowColor 替换主红色并保持白色不变。'
        +'2) 雾场（半分辨率）：中心 47.6%/52.7%，范围 1−4×距离×(1−fogRadius)，距离以画面高度为单位。六层旋转点噪声 dot(cos(Gp), sin(φpG))，每层坐标放大 √2、加 0.2 的正弦扰动并旋转，振幅从 1+10×fogTurbulence 起逐层乘 0.707，经 smoothstep(−3,3) 后按 n/(1+n) 压缩；时间每个 60Hz 帧增加 fogSpeed。'
        +'3) 漫射：光槽沿横、纵和两条对角线依次做指数权重模糊，半径由雾场与 fogDiffusion 决定，约为画面高度的 1%–5%。'
        +'4) 合成：模糊光带轻微色散，做 ACES 色调映射（曝光 0.5+fogLuminance），加 5% 颗粒与 0.25×fogScatter 的散射，乘 fogColor 与雾浓度后叠加到光槽上。'
        +'5) 三道横向流光（Add，颜色 beamColor）：亮度 = 厚度×0.25 ÷ smoothstep(0,0.4,纵距+0.02) × (1−纵距)²，再乘 1−smoothstep(0,长度,横距)，取 tanh。中央光静止在 49.8%/80%；右行光在 78.2% 高度从左向右，左行光在 81.8% 高度从右向左。一个周期横跨三个画面宽度，进度每帧增加 速度÷100。'
        +'6) 像素点：间距 dotPitch、点宽为间距一半的方点网格，分布在光槽内侧，每点亮度随机；点内颜色取 OpenSimplex2S 噪声在 dotLight 与 dotDeep 之间的余弦过渡，用 Pin light 混合，采样位置按画面颜色轻微偏移。'
        +'7) 标题：Inter Regular，大小、间距与高度由参数给出，位于光槽后方，乘（1−光槽不透明度）；空间不足时等比缩小。浅色背景下光按最大通道值覆盖背景。最后加 ±0.5/255 的抖动消除色带。'
        +'当前参数 '+JSON.stringify(effect.getConfig())+'；dotPitch、titleSize、titleSpacing 以 1230 高度为单位，其余数值为百分比。'
        +'行为：autoplay 为 true 时持续流动；为 false 时只在指针停留或触屏按住时运动，移出、抬起、取消或窗口失焦后约半秒内缓停。索引封面使用 autoplay=false。页面隐藏或离开视口时暂停，减少动态效果时静止。不加入虚拟光标或模拟输入，触屏仍允许纵向滚动。'
        +'渲染像素比不超过 1.5。mountFurnaceGlow(root, config) 返回 update、getConfig、getPulses、seek、reset、replay、play、pause、destroy；多个实例互不影响，销毁时释放 RAF、事件、观察器、纹理、帧缓冲、程序与 WebGL 上下文，并支持上下文丢失后恢复。'
        +'独立代码只包含 .library-furnace-glow 容器、隔离 CSS、内嵌 Inter 字体及许可和初始化，不依赖图片或网络。完成后在真实浏览器中验证持续流动、仅悬停运动、触屏、参数、主题、重置、减少动态效果和双实例。';
    }
  });
  if(!cover)listen($('preview-tab'),'click',()=>effect.play());
  if(!cover)listen($('replay-animation'),'click',()=>{if($('preview-panel').hidden)$('preview-tab').click();effect.replay();sync();});
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};sync();
})();
