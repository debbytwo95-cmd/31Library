(() => {
  const $=id=>document.getElementById(id), root=$('heater'), stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  if(cover)stage.dataset.theme='dark';
  const image=new URL('../../../../assets/icons/31logo.png',location.href).href;
  const theme=()=>stage.dataset.theme==='dark'?'#080302':'#ffffff';
  const effect=mountHeaterLogo(root,{image,background:theme(),entrance:!cover}), initial=effect.getConfig();
  const numbers=['size','lines','thickness','taper','entryDuration','rowStagger','heat','glow','streak','ambient','grain','distortion','speed'];
  const cleanup=[];let delivery;
  function listen(node,type,fn){node.addEventListener(type,fn);cleanup.push(()=>node.removeEventListener(type,fn));}
  function sync(){const c=effect.getConfig();numbers.forEach(key=>{const input=$(key);input.value=c[key];input.style.setProperty('--progress',100*(c[key]-Number(input.min))/(Number(input.max)-Number(input.min))+'%');$(key+'-value').value=c[key]+(key==='lines'?' 行':key==='entryDuration'?' ms':' %');});$('color').value=c.color;delivery?.refresh();}
  numbers.forEach(key=>listen($(key),'input',e=>{effect.update({[key]:Number(e.target.value)});sync();}));
  listen($('color'),'input',e=>{effect.update({color:e.target.value});sync();});
  listen($('reset'),'click',()=>{effect.update({...initial,background:theme()});effect.reset();sync();});
  listen($('replay-animation'),'click',()=>{if(stage.hidden)$('preview-tab').click();effect.reset();effect.open();});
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
    prompt(){
      const c=effect.getConfig();delete c.image;
      return [
        '实现 Heater Logo · 热光标志背景。已核对 Aryna Livadari 的 Electric Heater Mark 控制项与着色器：https://www.unicorn.studio/dashboard/remix/5ci97b6SheXbBBMWLBh1。使用原生 WebGL 1，无第三方依赖；保留仓库 assets/icons/31logo.png 的官方轮廓与渐变透明度遮罩，同附代码文档内嵌同一图片，不自行绘制替代图标。',
        '当前参数 '+JSON.stringify(c)+'。size为画幅占短边百分比，图片四周各留12.5%，有效标志高度为size的75%；lines为行数。thickness是参考粗细控制值%，基准占比=mix(.25,.92,thickness/100)；taper是渐变强度%，沿标志底到顶y计算targetDuty=mix(基准占比,mix(.14,.96,y),taper/100)。灯丝中心等距，宽度连续由上到下收窄，间隙逐渐扩大；用0.65px边缘抗锯齿。参考默认20行、thickness78、taper77，顶部和底部行中心占比约90.11%和30.13%。',
        'entryDuration为入场总时长ms，rowStagger为错峰控制值%。令D=entryDuration/1000，rowGrow=min(.22,D*.25)，step=min(.15*rowStagger/100,max(D*.55-rowGrow,.01)/max(lines-1,1))，每行age=秒数-index*step。从上到下一节一节点燃：前60ms亮度smoothstep渐入；前160ms以26Hz伪随机值短暂闪烁并收敛；宽度从目标的14%开始，在age=.03秒后用rowGrow时长smoothstep长到100%。rowsEnd=(lines-1)*step+rowGrow，整体升温用smoothstep(rowsEnd*.35,D,秒数)，不让全部灯丝一出现就达到最终亮度。默认D=2.56秒、rowStagger82，行间隔约62.53ms，最后一行1.188秒点燃、1.438秒长齐，整体.4928秒开始升温、2.56秒完成。原WebGL2整数哈希适配为WebGL1哈希，随机闪烁样本不保证逐帧相同。',
        '灯丝核心比边缘亮，粗段与内部更热，细段及轮廓偏暗红；余烬色#c7331c、中间色color（默认#f16a39）、高温色#f7d2af。光晕采用原参考三层采样：横向左右各6次，f=i/6，dx=f²*max(streak/100*.45,.02)标志宽度，权重exp(-2.6f)，总和/3.2，再乘mix(灯丝遮罩,.45,.35)、glow/100、升温曲线和.72；轮廓辉光在6个60°方向分别取3.5%和9.5%标志尺寸的遮罩，权重.65/.35、总和/6，乘(1-灯丝遮罩)、glow/100、升温曲线和.85；背后环境投光颜色#1a0402，坐标按标志宽1.25倍/高2.25倍归一化，exp(-1.3*距离平方)衰减，乘1.15、画框暗角、升温曲线和ambient/100。streak默认38%是横向拖光长度，glow默认78%是辉光强度，ambient默认100%是环境光相对原参考强度；光晕随热量平滑增强，不按行硬裁切，不添加向下重复描影。heat、grain、distortion、speed为百分比，background为十六进制颜色。浅色模式按同一光场做透明暖色叠加，保留可读性。',
        'entrance默认true，图片就绪后只播放一次，结束后静止；open()从头重播，reset()取消并显示完整静止画面。封面传entrance:false，真实移入open()，移出reset()。鼠标移入升温，触屏或键盘Enter/空格按住升温，松开/取消冷却，允许页面纵向滚动；聚焦不触发。失焦、隐藏与reset取消动画，离开视口暂停RAF。prefers-reduced-motion直接显示完整静态标志。用户仅要求一次入场，不继承参考的Loop intro；不添加自动演示、虚拟光标、闲置循环或模拟输入。',
        '复制专属HTML、隔离CSS与JS，调用mountHeaterLogo(root,config)，容器提供宽高。提供update/getConfig/open/reset/destroy；多实例独立，重挂载先销毁，清理事件、观察器、RAF与GPU资源，支持上下文恢复。不带公共导航、参数工作台或封面跳转，内嵌标志可离线运行。实际挂载后，在正常动态设置下验证入场点燃、细丝长粗、全部长齐、后续升温、完整结束、重播及取消，并验证减少动态效果、参数交付和双实例销毁。'
      ].join('\n');
    }
  });
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());observer.disconnect();destroy();};sync();
})();
