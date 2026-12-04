/* Workbench controls and delivery share the standalone renderer. */
(() => {
  const $ = id => document.getElementById(id), root = $('light-bloom'), stage = $('preview-panel');
  const effect = mountLightBloom(root), initial = effect.getConfig();
  const cover = document.documentElement.hasAttribute('data-cover');
  const numbers = ['rise','spread','speed','hover','count','amount','drift','grain','vignette'];
  const colors = ['background','baseColor','accentColor'], selects = ['variant','direction'];
  let delivery;
  const cleanup = [];
  function listen(target,type,handler) { target.addEventListener(type,handler); cleanup.push(()=>target.removeEventListener(type,handler)); }
  function sync() {
    const c = effect.getConfig();
    for (const key of numbers) {
      const input = $(key); input.value = c[key];
      input.style.setProperty('--progress',(c[key]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
      $(key+'-value').value = c[key]+(key==='count'?' 束':' %');
    }
    [...colors,...selects].forEach(key => { $(key).value = c[key]; });
    ['count','amount','drift'].forEach(key => { $(key).disabled = c.variant==='bloom'; });
    $('state').textContent = root.dataset.renderer === 'WebGL' ? 'WebGL' : 'WebGL 不可用';
    delivery?.refresh();
  }
  [...numbers,...colors,...selects].forEach(key => listen($(key),'input',event => {
    effect.update({[key]:numbers.includes(key)?Number(event.target.value):event.target.value}); sync();
  }));
  listen($('reset'),'click',()=>{ effect.update({...initial,background:stage.dataset.theme==='dark'?'#000000':'#ffffff'}); effect.reset(); sync(); });
  document.querySelectorAll('[data-stage-theme]').forEach(button => listen(button,'click',()=>{
    stage.dataset.theme = button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{
      other.classList.toggle('selected',other===button); other.setAttribute('aria-pressed',String(other===button));
    });
    effect.update({background:stage.dataset.theme==='dark'?'#000000':'#ffffff'}); sync();
  }));
  if (cover) listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery = mountLabWorkbench({
    id:'light-bloom', title:'Light Bloom · 边缘光晕', clear:effect.reset,
    async bundle() {
      const snapshot = effect.getConfig();
      const css = await LibraryDelivery.read(new URL('component.css',location.href).href);
      return {
        html:'<div class="library-light-bloom" role="group" aria-label="边缘光晕：移动指针，触屏按住移动，键盘按住 Enter 或空格"><canvas aria-hidden="true"></canvas></div>',
        css,
        js:'(() => {\nconst mountLightBloom = '+mountLightBloom.toString()+';\ndocument.querySelectorAll(".library-light-bloom").forEach(root => mountLightBloom(root, '+JSON.stringify(snapshot)+'));\n})();',
        background:snapshot.background
      };
    },
    prompt() {
      const c = effect.getConfig();
      return '实现 Light Bloom · 边缘光晕，参考用户提供的 Originkit Light Bloom 源码。使用原生 WebGL 1 / GLSL，无第三方依赖和外部资源。保留边缘外光源、指数距离衰减并按光源边缘亮度归一化，基础色到高光色双 smoothstep 渐变，两层一维噪声光束、静态颗粒与暗角。当前配置：'+JSON.stringify(c)+'。variant 为 bloom 柔光或 shafts 光束，direction 为出光边缘 bottom/top/left/right；background/baseColor/accentColor 为十六进制配色；rise/spread/amount/grain/vignette 为百分比，count 为噪声光束采样频率；speed 为百分比，100 对应每秒时间推进 2；drift 除以 100 为光束时间倍率；hover 为百分比，光源跟随距离上限 100%，亮度增量为 hover/100*0.25。原始默认值 rise79/spread72/speed100/hover114/count17/amount70/drift79/grain12/vignette25。鼠标进入后光源按上下边缘横向、左右边缘纵向跟随，呼吸与光束漂移默认自动播放，移出约1.3秒光源居中、提亮恢复，自动播放继续。触屏或笔按住移动，松手或取消复位，允许纵向滚动；键盘聚焦后按住Enter/空格激活中心，松开复位，聚焦不触发。允许用户明确要求的自动呼吸与光束漂移，不添加虚拟光标或模拟输入。画面离开视口或页面隐藏时暂停RAF，恢复可见后继续播放。减少动态效果时冻结时间与缓动，仅即时定位和提亮。指针与强度指数速率8/s与5/s，DPR上限2。失焦、页面隐藏和reset清除临时状态；update实时更新配置并复位。专属类 library-light-bloom，容器宽高响应布局，不改写通用元素。放入结构、引入一次CSS和脚本，调用 mountLightBloom(root,config)，实例暴露update/getConfig/reset/play/pause/destroy，reset和pause清除交互并暂停，play恢复自动播放，重挂载清理旧实例，多实例独立。destroy释放事件、ResizeObserver、RAF和WebGL shader/program/buffer；处理上下文丢失恢复，不支持WebGL时显示提示。封面、详情预览与导出默认使用参考黑色背景，保留浅色白底切换，交付同步当前实际配色。复制代码不含工作台、导航或封面跳转，下载为离线HTML。适配目标技术栈并实际挂载，正常动态效果下验证真实触发、运动和复位，再测减少动态效果及双实例独立销毁。';
    }
  });
  listen($('preview-tab'),'click',effect.play);
  const destroy = effect.destroy;
  effect.destroy = () => { cleanup.splice(0).forEach(remove=>remove()); destroy(); };
  sync();
})();
