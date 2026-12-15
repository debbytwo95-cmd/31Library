(() => {
  const $=id=>document.getElementById(id),root=$('horizon-glow'),stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  // The cover rests with the light already risen, and lifts the horizon clear of the card title so the pointer can reach the light.
  const effect=mountHorizonGlow(root,cover?{autoplay:false,rest:80,horizon:62}:{}),initial=effect.getConfig();
  const palettes={
    dark:Object.fromEntries(Object.entries(initial).filter(([key])=>/^stop\d$/.test(key))),
    light:{stop0:'#f7f8fa',stop1:'#dceafd',stop2:'#a9cfff',stop3:'#5ea8ff',stop4:'#3d93ff',stop5:'#9cc7ff',stop6:'#ffffff'}
  };
  const controls=[...document.querySelectorAll('.horizon-controls input')],cleanup=[];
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
    id:'horizon-glow',title:'Horizon Glow · 地平线辉光',clear:effect.reset,
    async bundle(){
      const snapshot=effect.getConfig(),css=await LibraryDelivery.read(new URL('component.css',location.href).href);
      return {html:'<div class="library-horizon-glow" role="group" aria-label="地平线辉光：指针越靠近地平线中央，光源、星云与光晕越亮"></div>',css,background:snapshot.stop0,
        js:'(() => {\nconst mountHorizonGlow = '+mountHorizonGlow.toString()+';\ndocument.querySelectorAll(".library-horizon-glow").forEach(root => mountHorizonGlow(root,'+JSON.stringify(snapshot)+'));\n})();'};
    },
    prompt(){
      return '实现 Horizon Glow · 地平线辉光：用原生 JavaScript 与 WebGL2（GLSL ES 3.00）制作可独立复用的背景动效，接入现有 Vue 3 + Vite 工作台。'
        +'画面：深蓝近黑的背景，光源藏在画面下方微弯的黑色地平线后。指针越靠近地平线中央，光源越大、星云越亮，横向光晕越厚；移远后逐渐暗下。画面中不含文字。'
        +'交互：接近度 near = 1 − min(1, 指针到光源(50%, horizon+0.3%)的像素距离 ÷ 画面对角线)，不低于 rest；没有指针时等于 rest。三个进度分别为 near^(1+4×curve)，curve 取 beamCurve、nebulaCurve、flareCurve 的百分比。每个 60Hz 帧走完剩余距离的 follow，按实际帧间隔换算。'
        +'以下图层在一个全屏片元着色器内由下至上合成，纵坐标距顶部计算：'
        +'1) 黑色背景。'
        +'2) 点光（Add），位于 50%/(horizon+0.1%)，颜色 #6619ff：b = beamScale×进度×0.25 ÷ 距离（x 乘画面宽高比），亮度 mix(b, b², 0.5)，结果取 tanh。'
        +'3) 星云（Add），位于 50%/horizon：圆形范围半径 nebulaSize×画面高度，遮罩 smoothstep(0.1, 0.75, 1−距离/半径)。视线从 z=−3 出发步进 40 次、总长 1，起点按 interleaved gradient noise 抖动；采样坐标乘 mix(2, 8, nebulaScale)，沿 +Z 以 time×0.05 前进。密度为三层 dot noise（两个无理旋转矩阵的 cos/sin 点积，层间旋转并放大 2.2、2.6 倍），振幅 mix(0.4, 2.4, nebulaAmplitude)。Base #c29cff 与 Emission #535353 在 OKLab 中取中点，经余弦色板着色；增益 mix(2, 6, nebulaBrightness×进度)，透射率 exp(−20×密度×步长)，最后做 ACES 色调映射。time 每帧增加 nebulaSpeed。'
        +'4) 地平线剪影（Normal）：黑色椭圆，顶点位于 50%/horizon，宽 horizonWidth×画面宽度，宽高比 2.7396，边缘做 1px 抗锯齿。'
        +'5) 横向光晕（Screen，不透明度 flareOpacity），位于 53%/(horizon+0.3%)，颜色 #1f1b8c：厚度 flareThickness×进度×0.25 ÷ smoothstep(0, 0.4, 纵向距离+0.02)，乘 (1−纵向距离)²，再乘长度衰减 1−smoothstep(0, flareLength, 横向距离)，结果取 tanh。'
        +'6) 渐变映射：smoothstep(0, 1, 明度) 作为位置，在 0 / 18.1 / 36.6 / 53.8 / 70 / 85 / 100% 七个色标 stop0–stop6 之间用 OKLab 插值，并加入 ±0.5/255 的抖动消除色带。'
        +'当前参数 '+JSON.stringify(effect.getConfig())+'；除颜色和 autoplay 外均为百分比。'
        +'行为：autoplay 控制没有指针时星云是否继续流动。索引封面 autoplay=false、rest=80、horizon=62，只在真实鼠标移入时运动，移出后光照平滑回落并静止。触屏按住时跟随，抬起、取消或窗口失焦后回到静置状态，仍允许纵向滚动。页面隐藏或离开视口时暂停；减少动态效果时星云静止、光照直接到位。不加入自动演示、虚拟光标或模拟输入。'
        +'渲染像素比不超过 1.5。mountHorizonGlow(root, config) 返回 update、getConfig、getLight、reset、replay、play、pause、destroy；多个实例互不影响，销毁时释放 RAF、事件、观察器、缓冲、程序与 WebGL 上下文，并支持上下文丢失后恢复。'
        +'独立代码只包含 .library-horizon-glow 容器、隔离 CSS 和初始化，不依赖图片、字体或网络。完成后在真实浏览器中验证指针靠近、远离、移出、触屏、参数、重置、减少动态效果和双实例。';
    }
  });
  if(!cover)listen($('preview-tab'),'click',()=>effect.play());
  if(!cover)listen($('replay-animation'),'click',()=>{if($('preview-panel').hidden)$('preview-tab').click();effect.replay();sync();});
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};sync();
})();
