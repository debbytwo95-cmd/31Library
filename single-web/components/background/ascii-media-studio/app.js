/* Studio controls only. The exported renderer is the same function used here. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('media');
  const cover = document.documentElement.hasAttribute('data-cover');
  const sample = new URL('../../../../assets/images/orange-lily-blur.jpg', location.href).href;
  const sampleLabel = '示例图片 · 橙色百合柔焦';
  // The detail page gathers the dots once on load; covers stay finished and still until a real pointer enters.
  const effect = mountAsciiMedia(root, cover ? { source: sample, play: false, intro: false } : { source: sample });
  const initial = effect.getConfig(); initial.source = sample;
  const pct = v => Math.round(v * 100) + ' %', signed = v => (v > 0 ? '+' : '') + Math.round(v * 100) + ' %';
  const ranges = { cell: v => v + ' px', bgRemoval: pct, gain: v => v.toFixed(2) + '×', zoom: v => v.toFixed(2) + '×', offsetX: signed, offsetY: signed, speed: v => v.toFixed(2) + '×', radius: v => v + ' px' };
  const motion = { idle: '静止', playing: '动效播放中', active: '交互中', destroyed: '已销毁' };
  let delivery, label = sampleLabel, objectUrl = '', uploads = 0, uploadNote = false;
  function note(message, error = false) { $('media-name').textContent = message; $('media-name').dataset.state = error ? 'error' : 'info'; uploadNote = error; }
  function state() { $('state').textContent = 'Canvas 2D · ' + (root.dataset.motion === 'playing' && effect.getConfig().video && effect.getState().stage === 'rest' ? '视频播放中' : motion[root.dataset.motion] || '静止'); }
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
    $('play').disabled = !c.video; $('intro').checked = c.intro; $('scan').checked = c.scan; $('loop').checked = c.loop; $('loop').disabled = !c.scan; $('radius').disabled = !c.interactive;
    $('ink').value = c.ink; $('glow').value = c.glow; $('background').value = c.background;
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
  for (const key of ['auto', 'interactive', 'intro', 'scan', 'loop']) $(key).addEventListener('change', event => { effect.update({ [key]: event.target.checked }); describeSource(); sync(); });
  for (const key of ['ink', 'glow', 'background']) $(key).addEventListener('input', event => { effect.update({ [key]: event.target.value }); sync(); });
  $('play').addEventListener('change', event => { effect.play(event.target.checked); sync(); });
  $('characters').addEventListener('input', event => { effect.update({ characters: event.target.value }); sync(); });
  $('characters').addEventListener('blur', sync);
  $('upload').addEventListener('click', () => $('media-file').click());
  $('media-file').addEventListener('change', event => { const file = event.target.files?.[0]; event.target.value = ''; upload(file); });
  $('restore').addEventListener('click', () => restore({}));
  $('replay').addEventListener('click', () => { if ($('preview-panel').hidden) $('preview-tab').click(); effect.replay(); sync(); });
  $('reset').addEventListener('click', () => { effect.reset(); restore(initial); sync(); });
  const stage = $('preview-panel');
  stage.addEventListener('dragover', event => { if (!cover) { event.preventDefault(); stage.classList.add('is-dropping'); } });
  stage.addEventListener('dragleave', () => stage.classList.remove('is-dropping'));
  stage.addEventListener('drop', event => { if (cover) return; event.preventDefault(); stage.classList.remove('is-dropping'); upload(event.dataTransfer?.files?.[0]); });
  new MutationObserver(state).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  const destroy = effect.destroy;
  let detach = () => {};
  if (cover) {
    // A real pointer plays the sequence once on a cover; leaving brings back the finished still picture.
    const wake = event => { if (event.pointerType !== 'touch') { effect.play(true); effect.replay(); } };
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
    const style = { dither: '抖动圆点（方形网格，列宽等于行高；所有圆点同样大小，半径为行高 38%，明暗只由疏密表达）', blocks: '点块（小点、上下双点与边长为行高 28%、40%、52% 的三档方块，共 5 档）', dots: '圆点（半径为行高 7.7%–29.3% 的 9 档实心圆）', ascii: '自定义字符 ' + JSON.stringify(c.characters) + '（按每个字形实际墨量由少到多排序，空格忽略）' }[c.style];
    const polarity = { auto: '自动（当前画面' + (s.masked ? '按透明轮廓成字' : s.separated ? '与背景不同的区域全部成字' : s.polarity === 'dark' ? '按明暗成像，暗部成字' : '按明暗成像，亮部成字') + '）', dark: '仅暗部', light: '仅亮部' }[c.polarity];
    return '当前参数：字符行高 ' + c.cell + ' px，字符样式 ' + style + '，自动分离背景 ' + (c.auto ? '开启' : '关闭') + '，成字区域 ' + polarity + '，背景去除 ' + c.bgRemoval + '，字符浓度 ' + c.gain + '×，显示方式 ' + { subject: '主体充满', contain: '完整显示', cover: '铺满裁切' }[c.fit] + '，缩放 ' + c.zoom + '×，水平位置 ' + c.offsetX + '、垂直位置 ' + c.offsetY + '（以容器半宽、半高为单位的偏移），字符色 ' + c.ink + '，背景色 ' + c.background + '，指针交互 ' + (c.interactive ? '开启（拨散半径 ' + c.radius + ' px）' : '关闭') + '，' + (c.video ? '素材为视频，' + (c.play ? '静音循环播放' : '暂停在当前帧') + '。' : '素材为图片。') + '载入动效 ' + (c.intro ? '开启' : '关闭') + '，扫描与亮波 ' + (c.scan ? '开启' : '关闭') + '，循环扫描 ' + (c.loop ? '开启' : '关闭') + '，动效速度 ' + c.speed + '×，高亮色 ' + c.glow + '。';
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
        css: css.replace('background:#18181c', 'background:' + (snapshot.background || 'transparent')),
        js: '(() => {\nconst mountAsciiMedia = ' + mountAsciiMedia.toString() + ';\n' + hint + 'document.querySelectorAll(".library-ascii-media").forEach(root => mountAsciiMedia(root, ' + JSON.stringify(snapshot) + '));\n})();',
        background: snapshot.background
      };
    },
    prompt() {
      const c = effect.getConfig();
      return '实现 ASCII Media · 字符影像背景：把一张图片或一段视频实时印成等宽字符格，换任意素材都保持主体轮廓清晰。使用原生 Canvas 2D，无第三方依赖。容器按字符行高切成字符格：抖动圆点为正方形格，其余样式列宽为行高 0.6 倍（列宽乘以像素比后取整到整数设备像素，列数、行数向上取整）。取景：完整显示为整幅素材等比放入容器，铺满裁切为等比铺满；主体充满（默认）只用于图片：在下述 64×64 分析中标出离背景距离大于 切点 + 0.08×max(0.05, 主体跨度 − 切点) 的像素（切点 = 背景散布 + 0.016；透明图片取不透明像素），从四边剔除像素数少于 max(2, 最满一行或一列的八分之一) 的行列（细花茎与零星噪点不参与取景），得到主体范围，使其等比放大到容器宽高的 94% 以内并居中，倍率限制在完整显示的 1–3 倍；找不到主体、关闭自动分离或素材为视频时按完整显示。缩放与偏移叠加其上。取样：把素材按显示方式、缩放和偏移画进每格 3×3 像素（格子总数超过 30000 时 2×2）的离屏缓冲，逐格按透明度加权求平均颜色与平均不透明度；图片载入时最长边缩至 1024px 并逐级减半生成缩小副本，取样时选用不小于缓冲所需宽度的最小一份，避免直接缩小产生锯齿。颜色统一换算到 OKLab，a、b 两个色度分量乘以 1.5，使色相差异与明度差异同样有效。分析：把整幅素材画到 64×64 缩略图，统计不透明像素（透明度 ≥ 50%）明度的第 2 与第 98 百分位；取最外圈 3 像素作为背景样本（底边中段权重 0.35，因为主体常立在底边），用最远点初始化的 k-means 分成 4 组并迭代 6 次，占比不足 15% 的组视为被边缘裁切的主体而剔除，但若它到任意两个大组连线的距离小于 0.05 则判为渐变的中间色而保留；保留下来的样本按 0.045 的步长量化成色板（剔除权重不足 0.4% 的格，最多 48 色）。任一颜色到色板最近一色的距离即“离背景多远”：背景样本自身该距离的第 90 百分位为背景散布，全图该距离的第 99 百分位为主体跨度。色调：t = clamp((距离 − 背景散布 − 背景去除×0.16) / max(0.05, 主体跨度 − 背景散布 − 背景去除×0.16))，最终值 = 不透明度 × clamp(t × 字符浓度)，抖动圆点把最终值与 8×8 Bayer 有序抖动阈值 ((v + 0.5) / 64) 比较，大于阈值的格子放一颗圆点，最终值低于 0.3、0.6 的圆点以 70%、85% 不透明度变暗，其余为 100%；其他样式四舍五入到字符档位，0 档留白；成字区域设为仅暗部（或仅亮部）时，比最近背景色更亮（更暗）的格子不成字。图片缩略图中距离达到 背景散布 + 0.08 + 0.3×max(0.05, 主体跨度 − 背景散布 − 0.08) 的像素不足 1.5% 时（主体贴边铺满、没有可去除的背景）改为按明度成像；关闭自动分离时同样按明度成像：背景偏亮则暗部成字，否则亮部成字，raw = 距最亮（最暗）处的明度差 / max(0.08, 明暗范围)，t = clamp((raw − 背景去除×0.4) / (1 − 背景去除×0.4))。透明像素超过 5% 的图片以透明度为轮廓：不做背景去除，值 = 不透明度 × clamp((0.4 + 0.6×t) × 字符浓度)，明暗范围小于 0.1 时整个轮廓取最密一档。视频只在当前时间变化时重新取样，色板逐帧重算，明暗范围、背景散布与主体跨度每帧以 0.12 的比例缓动，画面中没有主体时保持留白而不退回按明度成像。动效时间线（秒，按动效速度缩放）：载入新素材或调用 replay() 时从 0 开始；0–0.55 所有有字的格子各自停在整个容器内的固定随机位置（由格子行列号散列得到，前 0.12 秒淡入）；0.55–2.05 每颗点沿直线飞回自己的格子，各自延迟 0–0.35 秒、用时 1.15 秒，三次方缓入缓出，拼出完整图像；2.6–4.2 一条 1.5px 的高亮光线横贯主体范围（两端按正弦渐隐，带约 24px 柔光），以三次方缓入缓出在 1.35 秒内从主体顶部扫到底部并短暂停留，光线上下 14px 内的点被点亮；4.2 起全部点同时向高亮色点亮 80%，保持 0.12 秒后以 0.16 秒时间常数回落；5.15–5.95 从主体内（水平 38%、垂直 55%）扩散出一圈亮波（最亮 85%），带宽约为最远距离的 13%；5.95 后完全静止并停止逐帧绘制。循环扫描开启时每 6.05 秒从光线扫描处重复；扫描关闭时在拼合完成后结束。点亮通过把字符色向高亮色叠加实现，共 6 档。reset() 让进行中的汇聚以 2.5 倍速完成、光效以 0.12 秒时间常数淡出，停在完整静止画面。字形按 3 档深浅与 6 档高亮预先画进图集，逐格贴图，静止时取整到设备像素。' + describe(c, effect.getState()) + '交互：指针移动沿轨迹向半径内的格子写入强度 0.95×(1 − d²) 的扰动缓冲（d 为到指针的归一化距离），以 0.45 秒时间常数衰减；抖动圆点在扰动下沿各自固定的随机方向被推离格子，距离为扰动² × 随机数 × 半径 × 0.45，随衰减回到原位；其他样式受扰动的格子每 70 毫秒重新掷一次随机数，有字符的格子按扰动概率降到随机的更低档位，空格以扰动×0.18 的概率落下最小一档的散点，衰减后恢复原画面。触屏按住横向滑动同样生效，容器使用 touch-action: pan-y 保留纵向滚动；效果依赖指针位置，不提供键盘或自动触发。视频使用静音、循环、playsinline 的 video 元素，以 1px 不可见方式留在容器内保证持续解码；载入第一帧后按 play 设置播放，play(false) 暂停在当前帧，reset() 清除扰动，视频回到开头。动效结束、没有视频播放且扰动衰减完毕、离开视口或页面隐藏时停止逐帧绘制并暂停视频。作为封面或缩略图时可传 play:false 与 intro:false 直接显示完整静止画面，在指针移入时 play(true) 并 replay()，移出时 play(false) 并 reset()。prefers-reduced-motion 时不播放视频，也不播放汇聚与扫描，直接显示完整画面，扰动不再逐帧闪动并以 0.15 秒时间常数复原。跨域图片与视频设置 crossOrigin="anonymous" 并要求服务器允许 CORS，读取像素失败时在容器上标记错误而不是抛出。使用专属类 library-ascii-media 隔离样式，容器尺寸由布局决定并由 ResizeObserver 跟随，可放置多个独立实例；提供 update（更换 source 或 video 时返回 Promise，失败保留原素材）、play、replay、reset、poster（当前帧的 JPEG data URI）、getConfig、getState、destroy，初始素材由 ready 等待；销毁时清理事件、ResizeObserver、IntersectionObserver、动画帧与 video 元素。图片以 data URI 内嵌或随包提供；视频不内嵌，需另附同一视频文件并填写 video 地址。除上述载入动效外，不添加自动演示、虚拟光标或模拟输入。将效果适配目标技术栈并实际挂载，在正常动态设置下分别用一张图片和一段视频验证取样、散点汇聚、扫描与亮波、指针拨散与复原、播放与暂停，再测减少动态效果。';
    }
  });
  effect.ready.then(() => { describeSource(); sync(); });
  sync();
})();
