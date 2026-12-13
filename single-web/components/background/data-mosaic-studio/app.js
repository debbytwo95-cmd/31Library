(() => {
  const $=id=>document.getElementById(id),root=$('data-mosaic'),stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  const effect=mountDataMosaic(root,cover?{autoplay:false,entranceDuration:0}:{}),initial=effect.getConfig();
  const controls=[...document.querySelectorAll('.mosaic-controls input')],cleanup=[];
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
    $('state').textContent=root.dataset.renderer==='WebGL'?'WebGL + Canvas':'WebGL 不可用';delivery?.refresh();
  }
  controls.forEach(input=>listen(input,'input',()=>{
    effect.update({[input.id]:input.type==='range'?Number(input.value):input.type==='checkbox'?input.checked:input.value});sync();
  }));
  listen($('reset'),'click',()=>{effect.update({...initial,background:stage.dataset.theme==='dark'?'#000000':'#f7f7f8'});effect.reset();sync();});
  document.querySelectorAll('[data-stage-theme]').forEach(button=>listen(button,'click',()=>{
    stage.dataset.theme=button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});
    effect.update({background:stage.dataset.theme==='dark'?'#000000':'#f7f7f8'});sync();
  }));
  if(cover)listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery=mountLabWorkbench({
    id:'data-mosaic',title:'Data Mosaic · 数据马赛克',clear:effect.reset,
    async bundle(){
      const snapshot=effect.getConfig();
      const [styles,font]=await Promise.all([LibraryDelivery.read(new URL('component.css',location.href).href),LibraryDelivery.fontCSS()]);
      const css=font.replaceAll('LibraryButtonInter','LibraryDataMosaicInter')+'\n'+styles;
      return {html:'<div class="library-data-mosaic" role="group" aria-label="数据马赛克：方块持续运动，鼠标经过浮现光晕；触屏按住或键盘按住 Enter 或空格探测"></div>',css,background:snapshot.background,
        js:'(() => {\nconst mountDataMosaic = '+mountDataMosaic.toString()+';\ndocument.querySelectorAll(".library-data-mosaic").forEach(root => mountDataMosaic(root,'+JSON.stringify(snapshot)+'));\n})();'};
    },
    prompt(){
      return '实现 Data Mosaic · 数据马赛克，使用 Vue3 + Vite 工作台、独立 WebGL1/GLSL 和 Canvas2D 运行时。参考 https://www.unicorn.studio/edit/o6gBpTC5eliilDPkuj2v 。已在原编辑器依次查看 Noise Fill、Circle、Mondrian、Dither、Vignette、Blob Tracking、Outline，另核对用户的10秒录屏；未取得原始项目 JSON 或着色器源码，不保证逐像素一致。原图层实读：Noise Fill=Perlin，Scale534%、Skew79%、Angle90°、Threshold90%、Speed10%、Drift27%、ColorA#48c9fb、ColorB#000000；Mondrian=Amount82%、Curve98%、Angle0°、Speed17%；Dither=Blue Noise、Threshold100%、Mix39%、Speed50%；Circle=#05a6ec、Radius18.6%、Falloff109%、Mix27%、Add、TrackMouse100%、Momentum100%；Vignette=黑色、Position51%/32%、Radius38.4%、Falloff100%、Skew0；Blob Tracking=MaxBlobs8、Smoothing18%、Threshold55%、Persistence100%、SquarePoint、Color#ddd3ff、Labels Size、LoopStraight、MaxDistance50%；Outline=Thickness39%、Threshold100%、Softness0、Intensity100%、Color#00a7da、Opacity67%、Overlay。按这些层的关系独立重建，时间和采样换算属于推算，不宣称是原公式。黑底。录屏抽取81帧，成熟阶段68帧的蓝通道统计及横移匹配见REFERENCE.md，原1152px宽画面约每0.48秒向右32px。底层两层梯度Perlin坐标向右漂移，参考尺寸下噪声坐标尺度6.0×5.6；112×69逻辑母格（宽度按行变化）使用一个纵切点、左右两个横切点构造四个共享边界的叶区，非均匀切点、独立阈值演化与行错位随时间变化，横向输送混合30%连续与70%平滑阶跃，按行有±12%差异；相邻亮叶自然拼接为L形及细条。保留局部渐变及暗区灰蓝颗粒。不要增加独立周期扫光。使用32×32环面 void-and-cluster 生成的蓝噪阈值纹理，按亮度做 step 阈值，并以 dither/100 混合原亮度，ditherSpeed 控制阈值相位更新，形成动态抖色而非随机逐帧白噪声。第一遍WebGL绘制合成噪声、分区、抖色和暗角并写入尺寸匹配的中间纹理；第二遍采样相邻像素差分，以67%混合深蓝与青色轮廓，暗色主题按成熟阶段实测蓝通道分位数拟合单调亮度响应曲线，同时按亮度校准暗灰蓝到浅青高亮的RGB色度。保留块内明暗渐变和L形边界。当前参数 '+JSON.stringify(effect.getConfig())+'。flow/noiseSpeed/partitionSpeed/dither/ditherSpeed分别为底层漂移、噪声演化、分块变化、蓝噪混合、抖色速度百分比，默认27/10/17/39/50；speed60表示每秒推进1个总时间单位；scale100基准1100×650；density/grain/gradient/height/response为散点、噪声细节、块内渐变、光带高度、指针响应百分比；tracking为目标上限0–24，默认8；connectionBrightness0–200默认130，0只隐藏连接；entranceDuration0–3000ms默认1500。第一遍绘制在中间纹理alpha保留抖色前信号；独立64×24追踪分析纹理每约0.105个时间单位采样中央8列3行，统计单元亮度、覆盖、峰值及帧差，保留上一轮活跃目标分数优势并优先覆盖不同列；节点缓动至格内实际亮度和帧差加权重心，标签0.06+0.42*sqrt(coverage)，按行列顺序连接、限制距离并加入异相脉冲和微小端点抖动。约1.5秒中心暗颗粒显现，replay重新入场，reset暂停完整初始画面。用户明确要求持续运动，详情及交付autoplay=true；索引封面autoplay=false且entranceDuration=0，仅真实鼠标进入时运动、移出回到初始静止帧。鼠标经过、触屏按住、Enter或空格按住触发小范围柔光；支持取消、失焦、隐藏、离开视口暂停与恢复、减少动态效果。减少动态效果冻结全部时钟，不进行抖色刷新，保留直接指针反馈。预览、封面、交付共用同一运行时，控制参数实时生效；独立代码只包含.library-data-mosaic容器、隔离CSS及初始化，不含工作台，不依赖外部图片、图标、网络或框架。内嵌Inter600字体及许可。mountDataMosaic(root,config)提供update/getConfig/reset/replay/play/pause/destroy/getRegions/getTrackingCells/getTrackers；实例独立，重挂载销毁旧实例，清理RAF、事件、观察器、WebGL缓冲、帧缓冲、中间纹理、追踪分析纹理和蓝噪纹理，支持上下文恢复。验证真实几何运动、底层向右漂移、静止分块内的抖色、渐变、光晕、连线、复位和离线双实例。';
    }
  });
  if(!cover)listen($('preview-tab'),'click',()=>effect.play());
  if(!cover)listen($('replay-animation'),'click',()=>{if($('preview-panel').hidden)$('preview-tab').click();effect.replay();sync();});
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};sync();
})();
