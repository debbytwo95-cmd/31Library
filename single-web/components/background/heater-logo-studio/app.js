(() => {
  const $=id=>document.getElementById(id), root=$('heater'), stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  if(cover)stage.dataset.theme='light';
  const image=new URL('../../../../assets/icons/site-logo.png',location.href).href;
  const theme=()=>stage.dataset.theme==='dark'?'#080302':'#ffffff';
  const effect=mountHeaterLogo(root,{image,background:theme(),entrance:!cover}), initial=effect.getConfig();
  const numbers=['size','lines','thickness','taper','entryDuration','heat','glow','grain','distortion','speed'];
  const cleanup=[];let delivery;
  function listen(node,type,fn){node.addEventListener(type,fn);cleanup.push(()=>node.removeEventListener(type,fn));}
  function sync(){const c=effect.getConfig();numbers.forEach(key=>{const input=$(key);input.value=c[key];input.style.setProperty('--progress',100*(c[key]-Number(input.min))/(Number(input.max)-Number(input.min))+'%');$(key+'-value').value=c[key]+(key==='lines'?' 行':key==='entryDuration'?' ms':' %');});$('color').value=c.color;delivery?.refresh();}
  numbers.forEach(key=>listen($(key),'input',e=>{effect.update({[key]:Number(e.target.value)});sync();}));
  listen($('color'),'input',e=>{effect.update({color:e.target.value});sync();});
  listen($('reset'),'click',()=>{effect.update({...initial,background:theme()});effect.reset();sync();});
  listen($('opening'),'click',effect.open);
  document.querySelectorAll('[data-stage-theme]').forEach(button=>listen(button,'click',()=>{stage.dataset.theme=button.dataset.stageTheme;document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});effect.update({background:theme()});sync();}));
  const observer=new MutationObserver(()=>{$('state').textContent=root.dataset.renderer==='WebGL'?'WebGL · '+({idle:'静止',opening:'逐节亮起',heating:'升温中',cooling:'冷却中',active:'已升温','asset-error':'标志读取失败','context-lost':'上下文丢失'}[root.dataset.motion]||'静止'):'WebGL 不可用';});observer.observe(root,{attributes:true,attributeFilter:['data-motion','data-renderer']});
  if(cover){
    listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
    listen(root,'pointerenter',e=>{if(e.pointerType==='mouse')effect.open();});
    listen(root,'pointerdown',e=>{if(e.pointerType!=='mouse')effect.open();});
    listen(root,'keydown',e=>{if(!e.repeat&&['Enter',' '].includes(e.key))effect.open();});
    listen(root,'pointerleave',effect.reset);
    listen(root,'pointercancel',effect.reset);
  }
  else delivery=mountLabWorkbench({id:'heater-logo',title:'Heater Logo · 热光标志',clear:effect.reset,
    async bundle(){
      const c=effect.getConfig();
      const [css,bytes]=await Promise.all([LibraryDelivery.read(new URL('component.css',location.href).href),LibraryDelivery.read(c.image,true)]);
      let binary='';new Uint8Array(bytes).forEach(byte=>binary+=String.fromCharCode(byte));c.image='data:image/png;base64,'+btoa(binary);
      return {html:'<div class="library-heater-logo" role="group" aria-label="热光标志：鼠标移入，触屏或键盘按住 Enter、空格升温"><canvas aria-hidden="true"></canvas></div>',css,js:'(()=>{const mountHeaterLogo='+mountHeaterLogo.toString()+';document.querySelectorAll(".library-heater-logo").forEach(root=>mountHeaterLogo(root,'+JSON.stringify(c)+'));})();',background:c.background};
    },
    prompt(){const c=effect.getConfig();delete c.image;return '实现 Heater Logo · 热光标志背景，参考 https://www.unicorn.studio/dashboard/remix/5ci97b6SheXbBBMWLBh1（Aryna Livadari，Animated logo as heater effect）及用户补充的渐变灯丝、逐节点亮入场。用原生 WebGL 1，无第三方库，暗色实体/浅色镂空的标志遮罩来自同附代码文档内嵌的 assets/icons/site-logo.png，不能自行绘制替代图标。图像居中保留四周12.5%内边距。横向灯丝中心等距，从上往下宽度逐行线性收窄、间隙逐渐扩大；顶部占比thickness/100，底部占比thickness*taper/10000，不是等宽灯丝。上亮下暖的橙红到奶白渐变，3px与25px柔光、四层向下重影、颗粒和暗角。当前参数 '+JSON.stringify(c)+'。size为画幅占短边百分比（实体占画幅75%），lines为实际灯丝行数，thickness为顶部灯丝占行距百分比，taper为底部相对顶部宽度百分比，entryDuration为入场总时长ms；heat/glow/grain/distortion/speed为百分比，color/background为十六进制颜色。entrance默认true，标志图片就绪后从上到下一节一节亮起一次：按行号index计算smoothstep(0,1.5,progress*(lines+1.5)-index)，重影和柔光也按对应行同步显现，禁止先显示整块光晕。完成后完整静止，不循环。open()从头重播，reset()取消并显示完整静止画面。封面传entrance:false，初始完整静止；真实移入open()，移出reset()。鼠标进入约0.8秒升温，操作期间推进亮度波动与细微热浪；移出约1.4秒冷却并完全复位。触屏或键盘Enter/空格按住升温，松开/取消冷却，允许纵向滚动；聚焦不触发。失焦、隐藏、reset立即复位，离开视口暂停入场与RAF。prefers-reduced-motion直接显示全部灯丝，不逐节点亮，只保留即时亮度反馈。不添加自动演示、虚拟光标、闲置循环或模拟输入；仅播放用户要求的一次逐节入场。原工程参数未取得，具体时长、升温冷却及输入映射为本次适配。复制专属HTML、CSS、JS，调用mountHeaterLogo(root,config)，容器提供宽高。提供update/getConfig/open/reset/destroy；重挂载先销毁，多实例独立，销毁清理事件、观察器、RAF和GPU资源，处理WebGL上下文恢复。不带导航、工作台或封面跳转，内嵌同一标志可离线运行。在正常动态效果下验证逐节入场的早期、中期、完整结束、重播及取消，核对灯丝宽度递减和间距递增，再测减少动态效果、双实例和交付。';}
  });
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());observer.disconnect();destroy();};sync();
})();
