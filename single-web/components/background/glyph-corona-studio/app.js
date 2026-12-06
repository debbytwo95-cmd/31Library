/* Studio controls only. The exported renderer is the same function used here. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('corona');
  const cover = document.documentElement.hasAttribute('data-cover');
  const logo = new URL('../../../../assets/icons/site-logo.png', location.href).href;
  // Covers stay still until a real pointer enters; the detail page flows by default.
  const effect = mountGlyphCorona(root, cover ? { image:logo, animate:false } : { image:logo });
  const initial = effect.getConfig();
  const pct = v => Math.round(v * 100) + ' %';
  const ranges = { markSize:v => pct(v) + ' 高度', cell:v => v + ' px', reach:v => v.toFixed(2) + '×', shadow:v => v.toFixed(2), motes:v => (v * 100).toFixed(1) + ' %', brightness:pct, seed:v => String(v), speed:v => v.toFixed(1) + '×' };
  const motion = { idle:'静止', opening:'开场中', flowing:'流转中', active:'交互中', destroyed:'已销毁' };
  let delivery, markLabel = '31Library 站点图标';
  function state() {
    $('state').textContent = root.dataset.renderer === 'WebGL' ? 'WebGL · ' + (motion[root.dataset.motion] || '静止') : 'WebGL 不可用';
  }
  function sync() {
    const c = effect.getConfig();
    for (const [key, format] of Object.entries(ranges)) {
      const input = $(key); input.value = c[key];
      input.style.setProperty('--progress', 100 * (c[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
      $(key + '-value').value = format(c[key]);
    }
    $('mark').value = c.mark; $('knockout').checked = c.knockout; $('knockout').disabled = c.mark !== 'image';
    $('animate').checked = c.animate; $('interactive').checked = c.interactive;
    $('speed').disabled = !c.animate;
    if (document.activeElement !== $('phrase')) $('phrase').value = c.phrase;
    $('background').value = c.background; $('ink').value = c.ink;
    $('mark-name').textContent = c.mark === 'image' ? '标志：' + markLabel : '标志：' + $('mark').selectedOptions[0].textContent;
    state(); delivery?.refresh();
  }
  for (const key of Object.keys(ranges)) $(key).addEventListener('input', event => { effect.update({ [key]:Number(event.target.value) }); sync(); });
  for (const key of ['background', 'ink']) $(key).addEventListener('input', event => { effect.update({ [key]:event.target.value }); sync(); });
  $('mark').addEventListener('change', event => { effect.update({ mark:event.target.value }); sync(); });
  $('knockout').addEventListener('change', event => { effect.update({ knockout:event.target.checked }); sync(); });
  $('animate').addEventListener('change', event => { effect.play(event.target.checked); sync(); });
  $('interactive').addEventListener('change', event => { effect.update({ interactive:event.target.checked }); sync(); });
  $('phrase').addEventListener('input', event => { effect.update({ phrase:event.target.value }); sync(); });
  $('phrase').addEventListener('blur', sync);
  $('opening').addEventListener('click', () => { effect.open(); state(); });
  $('upload').addEventListener('click', () => $('mark-file').click());
  $('mark-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || !/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) { $('mark-name').textContent = '请上传 PNG、JPG、WebP 或 SVG 图片'; return; }
    try {
      const source = URL.createObjectURL(file), image = new Image();
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = source; });
      const w = image.naturalWidth || 512, h = image.naturalHeight || 512, s = 512 / Math.max(w, h);
      const board = document.createElement('canvas'); board.width = Math.max(1, Math.round(w * s)); board.height = Math.max(1, Math.round(h * s));
      board.getContext('2d').drawImage(image, 0, 0, board.width, board.height); URL.revokeObjectURL(source);
      markLabel = file.name.slice(0, 60);
      effect.update({ mark:'image', image:board.toDataURL('image/png') }); sync();
    } catch { $('mark-name').textContent = '图片读取失败，请换一张图片'; }
  });
  $('reset').addEventListener('click', () => { markLabel = '31Library 站点图标'; effect.update(initial); effect.reset(); sync(); });
  new MutationObserver(state).observe(root, { attributes:true, attributeFilter:['data-motion', 'data-renderer'] });
  if (cover) {
    // Covers flow while a real pointer is over them and return to the still frame on leave.
    const open = () => parent.postMessage({ type:'library:cover-open' }, location.origin);
    const wake = event => { if (event.pointerType !== 'touch') effect.play(true); };
    const rest = () => { effect.play(false); effect.reset(); };
    root.addEventListener('click', open); root.addEventListener('pointerenter', wake); root.addEventListener('pointerleave', rest); window.addEventListener('blur', rest);
    const destroy = effect.destroy;
    effect.destroy = () => { root.removeEventListener('click', open); root.removeEventListener('pointerenter', wake); root.removeEventListener('pointerleave', rest); window.removeEventListener('blur', rest); destroy(); };
  }
  async function dataUri(url) {
    if (!url || url.startsWith('data:')) return url;
    const bytes = new Uint8Array(await LibraryDelivery.read(url, true));
    let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return 'data:image/png;base64,' + btoa(binary);
  }
  function describe(c) {
    const mark = { image:'图片标志（' + markLabel + '，' + (c.knockout ? '浅色部分镂空' : '整张图片不透明部分') + '）', circle:'圆形', ring:'圆环（内径 60%）', diamond:'菱形', none:'无标志' }[c.mark];
    return '标志 ' + mark + '，标志高度 ' + Math.round(c.markSize * 100) + '% 容器高度（不超过宽高比 × 42%，并取整到行高倍数），字符行高 ' + c.cell + ' px（列宽为行高 0.6 倍），光束长度系数 ' + c.reach + '，标志遮挡 ' + c.shadow + '，漂浮字符密度 ' + c.motes + '，整体亮度 ' + c.brightness + '，构图种子 ' + c.seed + '，漂浮短语 ' + JSON.stringify(c.phrase) + '，背景 ' + c.background + '，字符色 ' + c.ink + '，光线流转 ' + (c.animate ? '开启（速度 ' + c.speed + '×）' : '关闭') + '，指针交互 ' + (c.interactive ? '开启' : '关闭') + '。';
  }
  delivery = mountLabWorkbench({
    id:'glyph-corona', title:'Glyph Corona · 字符光冕', clear:() => { effect.reset(); sync(); },
    async bundle() {
      const snapshot = effect.getConfig();
      const css = await LibraryDelivery.read(new URL('component.css', location.href).href);
      snapshot.image = snapshot.mark === 'image' ? await dataUri(snapshot.image) : '';
      return {
        html:'<div class="library-glyph-corona" role="group" aria-label="字符光冕：移动指针让字符闪烁，点击发出字符涟漪"><canvas aria-hidden="true"></canvas></div>',
        css,
        js:'(() => {\nconst mountGlyphCorona = ' + mountGlyphCorona.toString() + ';\ndocument.querySelectorAll(".library-glyph-corona").forEach(root => mountGlyphCorona(root, ' + JSON.stringify(snapshot) + '));\n})();',
        background:snapshot.background
      };
    },
    prompt() {
      const c = effect.getConfig();
      return '实现 Glyph Corona · 字符光冕背景，使用原生 WebGL 1 的两遍全屏着色器，无第三方依赖。第一遍在 1/2（短边小于 600px 时 1/3）分辨率渲染光：以容器中心为光源，方向向量缓慢旋转（SPIN 0.05），叠加三层值噪声——主体 smoothstep(.25,1,vn(dir*2.2)) ×1.48、细丝 vn(dir*9)^4.5、发丝 vn(dir*48)^9 ×3，长度 .3+.56*vn(dir*2.5)^1.6，按 exp(-r/(光束长度*长度)) 衰减；扇形 cone=mix(.45,1,exp(-da²/.81)) 方向 uDir=.3t+.22(.7sin(.043t+seed)+.3sin(.11t+2.3seed))；中心辉光 1.55*exp(-r/.07)。每像素沿回到中心的路径对标志柔化遮罩采样 20 次，T=clamp(1-平均覆盖×标志遮挡)，形成光隙阴影；色调 pow(1-exp(-2.17v),1.1)，用两个 8 位通道打包存入纹理。第二遍按行高切成列宽 0.6 倍的等宽字符格：点号亮度 1.8×格中心光强；开场时从中心按距离 0.5+1.6×归一化距离+随机 .35 秒逐格翻动随机字形后落定为点号，流转时每 2 秒窗口约 1.5% 的格子重新翻动 0.35 秒；光强 >0.12 处按密度随格子漂移浮出漂浮短语或数字，亮度 1.5×光强；亮处叠加 0.06×光强² 薄雾。标志轮廓用 1024px 遮罩的精确欧氏距离场：轮廓外 3.5% 标志高度并取整到半格的边距内整格不画字符，标志面为近黑 0.035×0.3，轮廓有 0.9px 发丝描边，亮度 0.8×(.45+1.2×光强)；暗角 1-.5|q|²，细颗粒噪声 ±0.011。最终按灰度在背景色与字符色之间插值。' + describe(c) + '交互：鼠标移动记录最近 16 个轨迹点（相距小于 8px 时只刷新时间），120px 半径内的格子随 1.1 秒衰减的概率闪烁成随机字形并提亮；点击记录最多 8 个涟漪，以 900px/s 扩散、2.5 格宽、2.2 秒内衰减，波峰上的格子变为随机字形。触屏按下发出涟漪，按住滑动留下拖尾，允许纵向滚动；键盘聚焦后按 Enter／空格从中心发出涟漪。默认从开场结束（t=3.1 秒）的画面开始，光线流转按当前设置（默认开启）持续演化；open() 由用户点击触发开场，play(false) 停止流转，reset() 回到开场结束画面并清除交互但保留流转设置；未流转且交互余波结束、离开视口或页面隐藏时停止逐帧绘制。作为页面封面或缩略图时可传 animate:false，在指针移入时 play(true)，移出时 play(false) 并 reset()。prefers-reduced-motion 时不播放开场与流转、不发出涟漪，保留拖尾闪烁。使用专属类 library-glyph-corona 隔离样式，容器宽高由布局决定，可放置多个实例；提供 update/play/open/reset/getConfig/destroy，销毁时清理事件、ResizeObserver、IntersectionObserver、RAF 与 WebGL 纹理、帧缓冲、程序和着色器，支持上下文丢失后恢复，不支持 WebGL 时明确提示。不添加自动演示、虚拟光标或模拟输入。将效果适配目标技术栈并实际挂载，在正常动态设置下验证开场、流转、拖尾、涟漪与复位，再测减少动态效果。';
    }
  });
  sync();
})();
