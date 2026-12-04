(() => {
  const $ = id => document.getElementById(id), root = $('sequin-orrery'), stage = $('preview-panel');
  const effect = mountSequinOrrery(root), initial = effect.getConfig();
  const cover = document.documentElement.hasAttribute('data-cover');
  const controls = [...document.querySelectorAll('.orrery-control input')];
  let delivery;
  const cleanup = [];
  function listen(target,type,handler) { target.addEventListener(type,handler); cleanup.push(()=>target.removeEventListener(type,handler)); }
  function sync() {
    const c = effect.getConfig();
    controls.forEach(input => {
      input.value = c[input.id];
      if (input.type === 'range') {
        input.style.setProperty('--progress',(c[input.id]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
        const output=$(input.id+'-value'); output.value=c[input.id]+' '+output.dataset.unit;
      }
    });
    $('state').textContent = root.dataset.renderer === 'WebGL2' ? 'WebGL2' : 'WebGL2 不可用';
    delivery?.refresh();
  }
  controls.forEach(input => listen(input,'input',()=>{effect.update({[input.id]:input.type==='range'?Number(input.value):input.value});sync();}));
  listen($('reset'),'click',()=>{ effect.update({...initial,background:stage.dataset.theme==='dark'?'#060a14':'#ffffff'}); sync(); });
  document.querySelectorAll('[data-stage-theme]').forEach(button => listen(button,'click',()=>{
    stage.dataset.theme=button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{
      other.classList.toggle('selected',other===button); other.setAttribute('aria-pressed',String(other===button));
    });
    effect.update({background:stage.dataset.theme==='dark'?'#060a14':'#ffffff'});sync();
  }));
  if (cover) listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery=mountLabWorkbench({
    id:'sequin-orrery',title:'Sequin Orrery · 光珠星环',clear:effect.reset,
    async bundle() {
      const snapshot=effect.getConfig();
      const css=await LibraryDelivery.read(new URL('component.css',location.href).href);
      return {
        html:'<div class="library-sequin-orrery" role="group" aria-label="光珠星环：移动指针扭转光链，点击扩散冲击波；触屏按住移动，键盘按住 Enter 或空格"><canvas aria-hidden="true"></canvas></div>',
        css,background:snapshot.background,
        js:'const mountSequinOrrery = '+mountSequinOrrery.toString()+';\ndocument.querySelectorAll(".library-sequin-orrery").forEach(root => mountSequinOrrery(root,'+JSON.stringify(snapshot)+'));'
      };
    },
    prompt() {
      return '实现 Sequin Orrery · 光珠星环。参考用户提供的 Originkit 源码，Vue 3 + Vite 工作台接入无框架 WebGL2 / GLSL ES 3.00 运行时；保留原透视投影、雅可比光珠形状、58点色带LUT、五行浮点环表、光链、散落光珠、八层散景、颗粒与暗角，不用简化的2D圆环替代。当前配置：'+JSON.stringify(effect.getConfig())+'。density/scale/hover/glow/ambient/dotted/redRings/whiteRings/stars/twinkle/bokeh/bokehSize/exposure/grain/vignette为百分比；tilt/trail/roll/angle为度；x/y是容器宽高偏移百分比；centerX/centerY/horizon是构图高度百分比；rings为环密度，particles为每环光链上限，innerTurns/bokehTurns为周期圈数，loopS为速度50%时周期秒数，speed为速度百分比；dotSize为1200×800基准光珠半径px，lineWidth单位0.1px。轨道默认自动旋转，闪烁与散景持续流动，无需鼠标进入；鼠标、触屏或笔按住、键盘按住Enter/空格触发指针反馈。指针透镜放大扭转提亮，横扫搅动，点击发出1.4秒冲击波；松手或移出后指针反馈复位，轨道继续旋转。聚焦不触发指针反馈；允许用户明确要求的自动旋转，不添加虚拟光标或模拟输入。取消/失焦/隐藏清理交互，离开视口或页面隐藏时暂停绘制，可见后继续；reset清理交互与时间并暂停旋转，点击实时预览或play恢复；pause暂停旋转；减少动态效果冻结时间与冲击波，保留即时透镜及提亮；触屏允许纵向滚动。DPR最高1.5，420万像素预算，GPU耗时自动调节。隔离类library-sequin-orrery，放置容器及canvas、引入一次CSS与脚本、调用mountSequinOrrery(root,config)。root.libraryComponent提供update/getConfig/reset/play/pause/destroy，多实例独立，重挂载清理旧实例，destroy释放监听器、ResizeObserver/IntersectionObserver、RAF、纹理、程序、VAO与GPU查询；处理WebGL上下文丢失恢复。离线HTML无需图片、图标、字体或第三方运行库，需要WebGL2支持。封面、详情、复制、下载共用效果及配置；验证正常动态真实触发、运动、复位、降动效、双实例及销毁。';
    }
  });
  listen($('preview-tab'),'click',()=>effect.play());
  const destroy=effect.destroy;
  effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};
  sync();
})();
