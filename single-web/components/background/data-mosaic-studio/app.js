(() => {
  const $=id=>document.getElementById(id),root=$('data-mosaic'),stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  const effect=mountDataMosaic(root,cover?{autoplay:false}:{}),initial=effect.getConfig();
  const controls=[...document.querySelectorAll('.mosaic-controls input')],cleanup=[];
  const themeColor=()=>stage.dataset.theme==='dark'?'#000000':'#f7f7f8';
  let delivery;
  function listen(target,type,handler){target.addEventListener(type,handler);cleanup.push(()=>target.removeEventListener(type,handler));}
  function sync(){
    const config=effect.getConfig();
    controls.forEach(input=>{
      if(input.type==='checkbox')input.checked=config[input.id];else input.value=config[input.id];
      if(input.type==='range'){
        input.style.setProperty('--progress',(config[input.id]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
        const output=$(input.id+'-value');output.value=config[input.id]+' '+output.dataset.unit;
      }
    });
    $('state').textContent=root.dataset.renderer!=='WebGL'?'WebGL2 不可用':root.dataset.tracking==='true'?'WebGL2':'WebGL2 · 无追踪';delivery?.refresh();
  }
  controls.forEach(input=>listen(input,'input',()=>{
    effect.update({[input.id]:input.type==='range'?Number(input.value):input.type==='checkbox'?input.checked:input.value});sync();
  }));
  listen($('reset'),'click',()=>{effect.update({...initial,background:themeColor()});effect.reset();sync();});
  document.querySelectorAll('[data-stage-theme]').forEach(button=>listen(button,'click',()=>{
    stage.dataset.theme=button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});
    effect.update({background:themeColor()});sync();
  }));
  if(cover)listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery=mountLabWorkbench({
    id:'data-mosaic',title:'Data Mosaic · 数据马赛克',clear:effect.reset,
    async bundle(){
      const snapshot=effect.getConfig();
      const [styles,font]=await Promise.all([LibraryDelivery.read(new URL('component.css',location.href).href),LibraryDelivery.fontCSS()]);
      const css=font.replaceAll('LibraryButtonInter','LibraryDataMosaicInter')+'\n'+styles;
      return {html:'<div class="library-data-mosaic" role="group" aria-label="数据马赛克：噪声分块持续向右流动，光晕跟随鼠标或触点"></div>',css,background:snapshot.background,
        js:'(() => {\nconst mountDataMosaic = '+mountDataMosaic.toString()+';\ndocument.querySelectorAll(".library-data-mosaic").forEach(root => mountDataMosaic(root,'+JSON.stringify(snapshot)+'));\n})();'};
    },
    prompt(){
      return '实现 Data Mosaic · 数据马赛克：使用 Vue3 + Vite 工作台和独立的 WebGL2（GLSL ES 3.00）运行时，复刻 Unicorn Studio「Automations」模板 https://www.unicorn.studio/edit/o6gBpTC5eliilDPkuj2v?template=true 的背景动效，不含模板中的营销文字。'
        +'按原模板由下至上的七个图层，每层做一次全屏绘制，并读取上一层的结果：'
        +'1) Noise Fill：Perlin 三维梯度噪声（hash33 梯度，三次平滑插值），Position 50%/50%，Scale 534%（uScale=5.34，scale=mix(1,14,uScale)），Amplitude 100%（noise=mix(.5,n*.5+.5,3.2)），Skew 79%（采样乘 vec2(.79,.21)），Angle 90°，Phase 0，Threshold 90%（noise=smoothstep(noise-.5,noise+.5,.9)），Chroma 50%，Color A #48c9fb，Color B #000000。颜色为 mid+amp*cos(TAU*t)，加上 chroma 正交波纹后经 1/(1+exp(-4c+.25)*7.5) 压缩。Speed 10%，z 相位为 time*.03；Drift 27%：坐标减去 vec2(0,drift*time*.0125*scale)，旋转后表现为向右流动，原 1152px 宽画面约 69px/s。'
        +'2) Circle：#05a6ec，Radius 18.6%，Falloff 109%，Skew 50%，Angle 14°，Mix 27%，Add 混合；Track mouse 100%，Momentum 100%，每帧移动剩余距离的 1/8；指针移动前位于中心。'
        +'3) Mondrian（UV 扭曲）：Amount 82%，Curve 98%，Angle 0，Strength 和 Opacity 100%，Speed 17%。16 层像素网格，第 i 层权重 exp(-i/3)，curve=exp(-(15-i)/3)^mix(0,-.5,curve)，像素尺寸 mix(1+amount*50,1,curve)/1000×短边，网格偏移按 15 组固定向量乘 mix(.35,0,curve)，并沿垂直方向以 sin(time*.035+i*1.618)*|strength|*.18 摆动；对各层像素中心 UV 加权平均后采样下层。'
        +'4) Dither：Blue noise（每个噪声像素对应 2 个画面像素），Threshold 100%（一级量化 floor(c+noise)），Mix 39%，Speed 50%；阈值相位为 floor(time)/TAU 的旋转。蓝噪纹理在本地用 64×64 环面 void-and-cluster 生成。'
        +'5) Vignette：#000000（浅色主题为 #f7f7f8），Position 51%/32%（距顶部），Radius 38.4%，Falloff 100%，Skew 0（只按纵向距离），Mix 100%。'
        +'6) Blob Tracking：在四分之一分辨率下计算前后帧亮度运动掩码（Threshold 55%，Persistence 100%，上升 .6，衰减 .85）→ 峰值场 → 16×1 浮点槽位纹理，用 8×8 网格加权重心分配 Max blobs 8 个槽位（Smoothing 18%，Size 50%，最小间距 .07，跟踪半径 .05）。绘制 Square point 方点（半径 .005，Fill 46%，Line width 20%），颜色 #ddd3ff；Connectors 为 Loop straight、Dotted，Max distance 50%；Labels 为 Size，Scale 20%，显示 0.xxxx 格式的数字，字形来自本地生成的距离场字库，以 0.7 作为边缘。'
        +'7) Outline：Sobel 亮度边缘，Thickness 39%（按画面像素偏移 thickness*4），Threshold 100%，Softness 0，Intensity 100%，颜色 #00a7da，Overlay 混合，Opacity 67%。'
        +'各层 uTime 每帧加上该层的 speed，按 60fps 计算，首帧即为 1×speed；渲染限制在 60fps。当前参数 '+JSON.stringify(effect.getConfig())+'。'
        +'speed 为整体时钟百分比；noiseScale、noiseDrift、noiseSpeed、threshold、mondrianAmount、mondrianCurve、mondrianSpeed、ditherMix、ditherSpeed、glowRadius、glowMix、bandPosition、bandRadius、blobThreshold、connectionDistance、outlineThickness、outlineOpacity 与原面板百分比一一对应；blobCount 为 0–16，设为 0 时关闭追踪；connections 控制 Loop straight 与 None；labels 控制 Size 与 None。'
        +'用户要求持续运动：详情和交付中 autoplay=true；索引封面 autoplay=false，只在真实鼠标移入时运动，移出后回到首帧。不加入自动演示或虚拟光标。reset 清空时钟、追踪纹理与指针并暂停，replay 从首帧重新播放。支持触屏按住、取消、页面隐藏、离开视口时暂停，以及减少动态效果（冻结时钟，只保留光晕跟随）。'
        +'mountDataMosaic(root,config) 提供 update、getConfig、reset、replay、play、pause、getTrackers、destroy；多个实例互不影响，销毁时释放 RAF、事件、观察器、帧缓冲、纹理与程序。独立代码只包含 .library-data-mosaic 容器、隔离 CSS 和初始化，内嵌 Inter 字体及许可，不依赖外部图片或网络。';
    }
  });
  if(!cover)listen($('preview-tab'),'click',()=>effect.play());
  if(!cover)listen($('replay-animation'),'click',()=>{if($('preview-panel').hidden)$('preview-tab').click();effect.replay();sync();});
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};sync();
})();
