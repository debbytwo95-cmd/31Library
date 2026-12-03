/* Studio controls only. The exported renderer is the same function used here. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('pixel-arc');
  const effect = mountDataPixelArc(root);
  if (document.documentElement.hasAttribute('data-cover')) {
    const open = () => parent.postMessage({type:'library:cover-open'},location.origin);
    root.addEventListener('click',open);
    const destroy = effect.destroy;
    effect.destroy = () => { root.removeEventListener('click',open); destroy(); };
  }
  const initial = effect.getConfig();
  const numbers = ['density','dotSize','speed','hover','center','drop','thickness','falloff'];
  const colors = ['background','baseColor','accentColor','highlight'];
  const units = {density:' 格 / 短边',dotSize:'%',speed:'%',hover:'%',center:'% 高度',drop:'% 高度',thickness:'% 高度',falloff:'%'};
  const presets = {band:{center:100,drop:0,thickness:60,falloff:600},arc:{center:40,drop:90,thickness:35,falloff:250}};
  let delivery;
  function sync() {
    const c = effect.getConfig();
    for (const key of numbers) {
      const input = $(key); input.value = c[key];
      input.style.setProperty('--progress',(c[key]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
      $(key+'-value').value = c[key]+units[key];
    }
    colors.forEach(key => { $(key).value = c[key]; });
    document.querySelectorAll('[data-preset]').forEach(button => button.setAttribute('aria-pressed',String(Object.entries(presets[button.dataset.preset]).every(([key,value])=>c[key]===value))));
    $('state').textContent = root.dataset.renderer === 'WebGL' ? 'WebGL' : 'WebGL 不可用';
    delivery?.refresh();
  }
  [...numbers,...colors].forEach(key => $(key).addEventListener('input',event => { effect.update({[key]:numbers.includes(key)?Number(event.target.value):event.target.value}); sync(); }));
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click',()=>{ effect.update(presets[button.dataset.preset]); sync(); }));
  $('reset').addEventListener('click',()=>{ effect.update(initial); sync(); });
  delivery = mountLabWorkbench({
    id:'data-pixel-arc',title:'Data Pixel Arc · 数据像素弧',clear:effect.reset,
    async bundle() {
      const snapshot = effect.getConfig();
      const css = await LibraryDelivery.read(new URL('component.css',location.href).href);
      return {
        html:'<div class="library-data-pixel-arc" role="group" aria-label="数据像素弧：移动指针，触屏按住移动，键盘按住 Enter 或空格"><canvas aria-hidden="true"></canvas></div>',
        css,
        js:'(() => {\nconst mountDataPixelArc = '+mountDataPixelArc.toString()+';\ndocument.querySelectorAll(".library-data-pixel-arc").forEach(root => mountDataPixelArc(root, '+JSON.stringify(snapshot)+'));\n})();',
        background:snapshot.background
      };
    },
    prompt() {
      const c = effect.getConfig();
      return '实现 Data Pixel Arc · 数据像素弧，参考用户提供的 Originkit Data Pixel Arc 源码。使用原生 WebGL 1 片元着色器，无第三方依赖，无图片或外部资源。固定大小方格，留间隙，以透明度和亮度调制；弧线为 |x|^1.8，使用正弦和余弦叠加波动，基础色、强调色和高光按 i、i^1.5、i^3 混合。当前配置：'+JSON.stringify(c)+'。density 为短边格数；dotSize 为像素填充百分比；speed 为百分比，100 对应每秒着色器时间 2.4；hover 为百分比，100 对应探针亮度增量 0.45；center、drop、thickness 为高度百分比；falloff 除以 100 为边缘衰减指数；四个颜色值为十六进制。探针半径为容器短边 28%，指数跟随速率为 9/s，DPR 上限 2。鼠标进入/移动触发局部探针和时间波动，移出约 0.9 秒内平滑回到初始静帧；触屏/笔按住移动，松手、取消后复位，允许纵向滚动；键盘聚焦后按住 Enter 或空格探测中心，松开恢复，聚焦本身不触发。无自动演示、模拟输入或闲置循环。减少动态效果时冻结时间，探针即时反馈。失焦、页面隐藏和 reset 清除交互；update 仅更新静帧。使用专属类 library-data-pixel-arc 隔离样式，不修改 body 和通用元素；容器宽高响应布局。放入结构、引入一次 CSS 与脚本，调用 mountDataPixelArc(root, config)；实例提供 update/getConfig/reset/destroy，重复挂载清理旧实例，多实例独立。destroy 清理事件、ResizeObserver、RAF、WebGL shader/program/buffer；支持上下文丢失后恢复，不支持 WebGL 时明确提示。复制组件排除工作台、导航和封面逻辑，下载独立 HTML 可离线打开。将效果适配目标技术栈并实际挂载，正常动态设置下验证运动、复位与双实例，再测减少动态效果。';
    }
  });
  sync();
})();
