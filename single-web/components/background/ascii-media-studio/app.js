/* Studio controls only. The exported renderer is the same function used here. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('media');
  const cover = document.documentElement.hasAttribute('data-cover');
  const sample = new URL('../../../../assets/images/doves-orange-silhouette.jpg', location.href).href;
  const sampleLabel = '示例图片 · 橙色人影与白鸽';
  // Covers stay on the still picture until a real pointer enters.
  const effect = mountAsciiMedia(root, cover ? { source: sample, play: false } : { source: sample });
  const initial = effect.getConfig(); initial.source = sample;
  const pct = v => Math.round(v * 100) + ' %', signed = v => (v > 0 ? '+' : '') + Math.round(v * 100) + ' %';
  const ranges = { cell: v => v + ' px', bgRemoval: pct, gain: v => v.toFixed(2) + '×', zoom: v => v.toFixed(2) + '×', offsetX: signed, offsetY: signed, radius: v => v + ' px' };
  const motion = { idle: '静止', playing: '视频播放中', active: '交互中', destroyed: '已销毁' };
  let delivery, label = sampleLabel, objectUrl = '', uploads = 0, uploadNote = false;
  function note(message, error = false) { $('media-name').textContent = message; $('media-name').dataset.state = error ? 'error' : 'info'; uploadNote = error; }
  function state() { $('state').textContent = 'Canvas 2D · ' + (motion[root.dataset.motion] || '静止'); }
  function sync() {
    const c = effect.getConfig();
    for (const [key, format] of Object.entries(ranges)) {
      const input = $(key); input.value = c[key];
      input.style.setProperty('--progress', 100 * (c[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
      $(key + '-value').value = format(c[key]);
    }
    $('style').value = c.style; $('fit').value = c.fit; $('polarity').value = c.polarity;
    $('auto').checked = c.auto; $('play').checked = c.play; $('interactive').checked = c.interactive;
    if (document.activeElement !== $('characters')) $('characters').value = c.characters;
    $('characters').disabled = c.style !== 'ascii';
    $('play').disabled = !c.video; $('radius').disabled = !c.interactive;
    $('ink').value = c.ink; $('background').value = c.background;
    $('restore').disabled = c.source === sample && !c.video;
    state(); delivery?.refresh();
  }
  function release(url) { if (url) URL.revokeObjectURL(url); }
  function describeSource() {
    const s = effect.getState();
    note('素材：' + label + (s.media === 'none' ? '' : ' · ' + (s.masked ? '按透明轮廓成字' : s.separated ? '已分离背景' : s.polarity === 'dark' ? '按明暗成像，暗部成字' : '按明暗成像，亮部成字')));
  }
  async function readImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image(); image.src = url; await image.decode();
      const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
      const board = document.createElement('canvas');
      board.width = Math.max(1, Math.round(image.naturalWidth * scale)); board.height = Math.max(1, Math.round(image.naturalHeight * scale));
      board.getContext('2d').drawImage(image, 0, 0, board.width, board.height);
      // JPEG photographs stay JPEG; formats that may carry transparency keep it.
      return file.type === 'image/jpeg' ? board.toDataURL('image/jpeg', .88) : board.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }
  async function upload(file) {
    if (!file) return;
    const isVideo = /^video\/(mp4|webm|quicktime|ogg)$/i.test(file.type), isImage = /^image\/(png|jpeg|webp)$/i.test(file.type);
    if (!isVideo && !isImage) { note('请选择 PNG、JPG、WebP 图片，或 MP4、WebM 视频', true); return; }
    const turn = ++uploads;
    note(isVideo ? '正在读取视频…' : '正在读取图片…');
    let url = '';
    try {
      if (isVideo) {
        url = URL.createObjectURL(file);
        const applied = await effect.update({ video: url });
        if (!applied || turn !== uploads) { release(url); return; }
        release(objectUrl); objectUrl = url;
      } else {
        const data = await readImage(file);
        if (turn !== uploads) return;
        const applied = await effect.update({ source: data, video: '' });
        if (!applied || turn !== uploads) return;
        release(objectUrl); objectUrl = '';
      }
      label = file.name.slice(0, 60); describeSource(); sync();
    } catch {
      release(url);
      if (turn === uploads) note(isVideo ? '无法播放这个视频，请换一个 MP4 或 WebM 文件' : '无法读取这张图片，请换一张 PNG、JPG 或 WebP 图片', true);
    }
  }
  async function restore(parameters) {
    const turn = ++uploads;
    try { await effect.update({ ...parameters, source: sample, video: '' }); } catch { if (turn === uploads) note('示例图片读取失败，请刷新页面', true); return; }
    if (turn !== uploads) return;
    release(objectUrl); objectUrl = ''; label = sampleLabel; describeSource(); sync();
  }
  for (const key of Object.keys(ranges)) $(key).addEventListener('input', event => { effect.update({ [key]: Number(event.target.value) }); if (!uploadNote) describeSource(); sync(); });
  for (const key of ['style', 'fit', 'polarity']) $(key).addEventListener('change', event => { effect.update({ [key]: event.target.value }); describeSource(); sync(); });
  for (const key of ['auto', 'interactive']) $(key).addEventListener('change', event => { effect.update({ [key]: event.target.checked }); describeSource(); sync(); });
  for (const key of ['ink', 'background']) $(key).addEventListener('input', event => { effect.update({ [key]: event.target.value }); sync(); });
  $('play').addEventListener('change', event => { effect.play(event.target.checked); sync(); });
  $('characters').addEventListener('input', event => { effect.update({ characters: event.target.value }); sync(); });
  $('characters').addEventListener('blur', sync);
  $('upload').addEventListener('click', () => $('media-file').click());
  $('media-file').addEventListener('change', event => { const file = event.target.files?.[0]; event.target.value = ''; upload(file); });
  $('restore').addEventListener('click', () => restore({}));
  $('reset').addEventListener('click', () => { effect.reset(); restore(initial); sync(); });
  const stage = $('preview-panel');
  stage.addEventListener('dragover', event => { if (!cover) { event.preventDefault(); stage.classList.add('is-dropping'); } });
  stage.addEventListener('dragleave', () => stage.classList.remove('is-dropping'));
  stage.addEventListener('drop', event => { if (cover) return; event.preventDefault(); stage.classList.remove('is-dropping'); upload(event.dataTransfer?.files?.[0]); });
  new MutationObserver(state).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  const destroy = effect.destroy;
  let detach = () => {};
  if (cover) {
    // A cover showing a video plays while a real pointer is over it and returns to the first frame on leave.
    const wake = event => { if (event.pointerType !== 'touch') effect.play(true); };
    const rest = () => { effect.play(false); effect.reset(); };
    root.addEventListener('pointerenter', wake); root.addEventListener('pointerleave', rest); window.addEventListener('blur', rest);
    detach = () => { root.removeEventListener('pointerenter', wake); root.removeEventListener('pointerleave', rest); window.removeEventListener('blur', rest); };
  }
  effect.destroy = () => { uploads++; detach(); release(objectUrl); objectUrl = ''; destroy(); };
  async function dataUri(url) {
    if (!url || url.startsWith('data:')) return url;
    const bytes = new Uint8Array(await LibraryDelivery.read(url, true));
    let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return 'data:image/' + (/\.png(?:$|\?)/i.test(url) ? 'png' : /\.webp(?:$|\?)/i.test(url) ? 'webp' : 'jpeg') + ';base64,' + btoa(binary);
  }
  function describe(c, s) {
    const style = { blocks: '点块（小点、上下双点与边长为行高 28%、40%、52% 的三档方块，共 5 档）', dots: '圆点（半径为行高 7.7%–29.3% 的 9 档实心圆）', ascii: '自定义字符 ' + JSON.stringify(c.characters) + '（按每个字形实际墨量由少到多排序，空格忽略）' }[c.style];
    const polarity = { auto: '自动（当前画面' + (s.masked ? '按透明轮廓成字' : s.separated ? '与背景不同的区域全部成字' : s.polarity === 'dark' ? '按明暗成像，暗部成字' : '按明暗成像，亮部成字') + '）', dark: '仅暗部', light: '仅亮部' }[c.polarity];
    return '当前参数：字符行高 ' + c.cell + ' px（列宽为行高 0.6 倍），字符样式 ' + style + '，自动分离背景 ' + (c.auto ? '开启' : '关闭') + '，成字区域 ' + polarity + '，背景去除 ' + c.bgRemoval + '，字符浓度 ' + c.gain + '×，显示方式 ' + (c.fit === 'cover' ? '铺满裁切' : '完整显示') + '，缩放 ' + c.zoom + '×，水平位置 ' + c.offsetX + '、垂直位置 ' + c.offsetY + '（以容器半宽、半高为单位的偏移），字符色 ' + c.ink + '，背景色 ' + c.background + '，指针交互 ' + (c.interactive ? '开启（拨散半径 ' + c.radius + ' px）' : '关闭') + '，' + (c.video ? '素材为视频，' + (c.play ? '静音循环播放' : '暂停在当前帧') + '。' : '素材为图片。');
  }
  delivery = mountLabWorkbench({
    id: 'ascii-media', title: 'ASCII Media · 字符影像', clear: () => { effect.reset(); state(); },
    async bundle() {
      const snapshot = effect.getConfig(), filmed = Boolean(snapshot.video);
      const frame = filmed ? effect.poster() : '';
      const css = await LibraryDelivery.read(new URL('component.css', location.href).href);
      snapshot.source = filmed ? frame : await dataUri(snapshot.source); snapshot.video = '';
      const hint = filmed
        ? '// 视频不随代码内嵌：把 video 改为你的视频地址（同源，或服务器允许 CORS），留空时显示下面内嵌的当前帧。\n'
        : '// 更换素材：把 source 改为图片地址或 data URI；填写 video（视频地址）后优先显示视频。\n';
      return {
        html: '<div class="library-ascii-media" role="img" aria-label="字符影像"><canvas aria-hidden="true"></canvas></div>',
        css: css.replace('background:#fff', 'background:' + (snapshot.background || 'transparent')),
        js: '(() => {\nconst mountAsciiMedia = ' + mountAsciiMedia.toString() + ';\n' + hint + 'document.querySelectorAll(".library-ascii-media").forEach(root => mountAsciiMedia(root, ' + JSON.stringify(snapshot) + '));\n})();',
        background: snapshot.background
      };
    },
    prompt() {
      const c = effect.getConfig();
      return '实现 ASCII Media · 字符影像背景：把一张图片或一段视频实时印成等宽字符格，换任意素材都保持主体轮廓清晰。使用原生 Canvas 2D，无第三方依赖。容器按字符行高切成列宽 0.6 倍的字符格（列数、行数向上取整）。取样：把素材按显示方式、缩放和偏移画进每格 3×3 像素（格子总数超过 30000 时 2×2）的离屏缓冲，逐格按透明度加权求平均颜色与平均不透明度；图片载入时最长边缩至 1024px 并逐级减半生成缩小副本，取样时选用不小于缓冲所需宽度的最小一份，避免直接缩小产生锯齿。颜色统一换算到 OKLab，a、b 两个色度分量乘以 1.5，使色相差异与明度差异同样有效。分析：把整幅素材画到 64×64 缩略图，统计不透明像素（透明度 ≥ 50%）明度的第 2 与第 98 百分位；取最外圈 3 像素作为背景样本（底边中段权重 0.35，因为主体常立在底边），用最远点初始化的 k-means 分成 4 组并迭代 6 次，占比不足 15% 的组视为被边缘裁切的主体而剔除，但若它到任意两个大组连线的距离小于 0.05 则判为渐变的中间色而保留；保留下来的样本按 0.045 的步长量化成色板（剔除权重不足 0.4% 的格，最多 48 色）。任一颜色到色板最近一色的距离即“离背景多远”：背景样本自身该距离的第 90 百分位为背景散布，全图该距离的第 99 百分位为主体跨度。色调：t = clamp((距离 − 背景散布 − 背景去除×0.16) / max(0.05, 主体跨度 − 背景散布 − 背景去除×0.16))，最终值 = 不透明度 × clamp(t × 字符浓度)，四舍五入到字符档位，0 档留白；成字区域设为仅暗部（或仅亮部）时，比最近背景色更亮（更暗）的格子不成字。图片中 t ≥ 0.3 的格子不足 1.5% 时（主体贴边铺满、没有可去除的背景）改为按明度成像；关闭自动分离时同样按明度成像：背景偏亮则暗部成字，否则亮部成字，raw = 距最亮（最暗）处的明度差 / max(0.08, 明暗范围)，t = clamp((raw − 背景去除×0.4) / (1 − 背景去除×0.4))。透明像素超过 5% 的图片以透明度为轮廓：不做背景去除，值 = 不透明度 × clamp((0.4 + 0.6×t) × 字符浓度)，明暗范围小于 0.1 时整个轮廓取最密一档。视频只在当前时间变化时重新取样，色板逐帧重算，明暗范围、背景散布与主体跨度每帧以 0.12 的比例缓动，画面中没有主体时保持留白而不退回按明度成像。字形预先画进图集，逐格按设备像素取整贴图，不使用透明度表达浓淡。' + describe(c, effect.getState()) + '交互：指针移动沿轨迹向半径内的格子写入强度 0.95×(1 − d²) 的扰动缓冲（d 为到指针的归一化距离），以 0.45 秒时间常数衰减；受扰动的格子每 70 毫秒重新掷一次随机数，有字符的格子按扰动概率降到随机的更低档位，空格以扰动×0.18 的概率落下最小一档的散点，衰减后恢复原画面。触屏按住横向滑动同样生效，容器使用 touch-action: pan-y 保留纵向滚动；效果依赖指针位置，不提供键盘或自动触发。视频使用静音、循环、playsinline 的 video 元素，以 1px 不可见方式留在容器内保证持续解码；载入第一帧后按 play 设置播放，play(false) 暂停在当前帧，reset() 清除扰动并回到视频开头。没有视频播放且扰动衰减完毕、离开视口或页面隐藏时停止逐帧绘制并暂停视频。作为封面或缩略图时可传 play:false，在指针移入时 play(true)，移出时 play(false) 并 reset()。prefers-reduced-motion 时不播放视频，扰动不再逐帧闪动并以 0.15 秒时间常数复原。跨域图片与视频设置 crossOrigin="anonymous" 并要求服务器允许 CORS，读取像素失败时在容器上标记错误而不是抛出。使用专属类 library-ascii-media 隔离样式，容器尺寸由布局决定并由 ResizeObserver 跟随，可放置多个独立实例；提供 update（更换 source 或 video 时返回 Promise，失败保留原素材）、play、reset、poster（当前帧的 JPEG data URI）、getConfig、getState、destroy，初始素材由 ready 等待；销毁时清理事件、ResizeObserver、IntersectionObserver、动画帧与 video 元素。图片以 data URI 内嵌或随包提供；视频不内嵌，需另附同一视频文件并填写 video 地址。不添加自动演示、虚拟光标或模拟输入。将效果适配目标技术栈并实际挂载，在正常动态设置下分别用一张图片和一段视频验证取样、指针拨散与复原、播放与暂停，再测减少动态效果。';
    }
  });
  effect.ready.then(() => { describeSource(); sync(); });
  sync();
})();
