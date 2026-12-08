/* Parameters and delivery for the shared ASCII field renderer. */
(() => {
  const $ = id => document.getElementById(id);
  const ranges = { cellSize: v => v + ' px', scale: v => v.toFixed(2) + '×', density: pct, fade: pct, glow: pct, twinkle: pct, speed: v => v.toFixed(1) + '×', seed: v => String(v), radius: v => v + ' px', magnify: pct, wake: pct, imageContrast: v => v.toFixed(2) + '×', imageMotion: pct };
  function pct(v) { return Math.round(v * 100) + '%'; }
  const root = $('ascii');
  const isCover = document.documentElement.hasAttribute('data-cover');
  const effect = mountAsciiField(root, isCover ? { animate: false } : {});
  const initial = effect.getConfig();
  let imageName = '', processing = false, uploadVersion = 0, reader = null;
  const destroy = effect.destroy;
  root.libraryComponent = effect;
  effect.destroy = () => { cancelUpload(); destroy(); };
  let delivery;
  function cancelUpload() { uploadVersion++; reader?.abort(); reader = null; processing = false; }
  function imageStatus(message, error = false) { $('image-status').textContent = message; $('image-status').dataset.state = error ? 'error' : 'info'; }
  function sync() {
    const config = effect.getConfig();
    for (const [key, format] of Object.entries(ranges)) {
      const input = $(key); input.value = config[key];
      input.style.setProperty('--progress', 100 * (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) + '%');
      $(key + '-value').value = format(config[key]);
    }
    if (document.activeElement !== $('characters')) $('characters').value = config.characters;
    $('pattern').value = config.pattern;
    $('source').value = config.source;
    $('image-mode').disabled = !config.image;
    $('imageFit').value = config.imageFit; $('imageInvert').checked = config.imageInvert;
    $('image-adjustments').hidden = config.source !== 'image' || !config.image;
    $('clear-image').disabled = !config.image && !processing;
    $('upload-image').setAttribute('aria-busy', String(processing));
    $('upload-image').textContent = processing ? '正在读取…' : config.image ? '更换图片' : '上传图片';
    $('image-name').textContent = imageName || '选择图片，或将图片拖到这里';
    $('image-thumbnail').hidden = !config.image;
    if (config.image && $('image-thumbnail').getAttribute('src') !== config.image) $('image-thumbnail').setAttribute('src', config.image);
    if (!config.image) $('image-thumbnail').removeAttribute('src');
    for (const id of ['pattern', 'scale', 'seed']) $(id).disabled = config.source === 'image';
    $('animate').checked = config.animate; $('interactive').checked = config.interactive; $('multicolor').checked = config.multicolor;
    $('palette').hidden = !config.multicolor; $('color-row').hidden = $('color').hidden = config.multicolor;
    $('color').value = config.color;
    $('custom-background').checked = Boolean(config.background);
    $('background').value = config.background || '#ffffff';
    $('background').hidden = $('background-row').hidden = !config.background;
    document.querySelectorAll('[data-palette]').forEach(input => { input.value = config.colors[input.dataset.palette]; });
    $('state').textContent = (config.animate && config.speed > 0 ? '漂移已开启' : '静止') + ' · Canvas 2D';
    delivery?.refresh();
  }
  for (const key of Object.keys(ranges)) $(key).addEventListener('input', event => { effect.update({ [key]: Number(event.target.value) }); sync(); });
  $('characters').addEventListener('input', event => { const characters = event.target.value; if (characters.length) { effect.update({ characters }); sync(); } });
  $('characters').addEventListener('blur', sync);
  $('color').addEventListener('input', event => { effect.update({ color: event.target.value }); sync(); });
  $('custom-background').addEventListener('change', event => { effect.update({ background: event.target.checked ? $('background').value : '' }); sync(); });
  $('background').addEventListener('input', event => { effect.update({ background: event.target.value }); sync(); });
  document.querySelectorAll('[data-palette]').forEach(input => input.addEventListener('input', () => {
    const colors = effect.getConfig().colors; colors[input.dataset.palette] = input.value; effect.update({ colors }); sync();
  }));
  $('pattern').addEventListener('change', event => { effect.update({ pattern: event.target.value }); sync(); });
  $('source').addEventListener('change', event => { effect.update({ source: event.target.value }); sync(); });
  $('imageFit').addEventListener('change', event => { effect.update({ imageFit: event.target.value }); sync(); });
  $('imageInvert').addEventListener('change', event => { effect.update({ imageInvert: event.target.checked }); sync(); });
  $('upload-image').addEventListener('click', () => $('image-file').click());
  async function upload(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 10 * 1024 * 1024) { imageStatus('请选择 10 MB 以内的 PNG、JPG 或 WebP 图片', true); return; }
    cancelUpload(); const version = uploadVersion;
    processing = true; imageStatus('正在将图片转换为字符画…'); sync();
    try {
      const source = await new Promise((resolve, reject) => {
        reader = new FileReader(); reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('图片读取失败，请重试')); reader.onabort = () => resolve(null);
        reader.readAsDataURL(file);
      });
      if (!source || version !== uploadVersion) return;
      reader = null;
      const image = new Image(); image.src = source; await image.decode();
      if (version !== uploadVersion) return;
      const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
      const buffer = document.createElement('canvas');
      buffer.width = Math.max(1, Math.round(image.naturalWidth * scale)); buffer.height = Math.max(1, Math.round(image.naturalHeight * scale));
      buffer.getContext('2d').drawImage(image, 0, 0, buffer.width, buffer.height);
      const applied = await effect.setImage(buffer.toDataURL('image/png'));
      if (!applied || version !== uploadVersion) return;
      imageName = file.name; effect.update({ source: 'image' });
      imageStatus('图片已应用 · ' + buffer.width + ' × ' + buffer.height + ' px');
    } catch { if (version === uploadVersion) imageStatus('无法读取这张图片，请换一张 PNG、JPG 或 WebP 图片', true); }
    finally { if (version === uploadVersion) { reader = null; processing = false; sync(); } }
  }
  $('image-file').addEventListener('change', event => { const file = event.target.files?.[0]; event.target.value = ''; upload(file); });
  $('clear-image').addEventListener('click', () => { cancelUpload(); effect.update({ image: '', source: 'field' }); imageName = ''; imageStatus('已清除图片，恢复生成光场'); sync(); });
  const drop = $('image-drop');
  drop.addEventListener('dragover', event => { event.preventDefault(); drop.classList.add('is-dragging'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-dragging'));
  drop.addEventListener('drop', event => { event.preventDefault(); drop.classList.remove('is-dragging'); upload(event.dataTransfer?.files?.[0]); });
  $('animate').addEventListener('change', event => { effect.play(event.target.checked); sync(); });
  $('interactive').addEventListener('change', event => { effect.update({ interactive: event.target.checked }); sync(); });
  $('multicolor').addEventListener('change', event => { effect.update({ multicolor: event.target.checked }); sync(); });
  $('reset').addEventListener('click', () => { cancelUpload(); imageName = ''; imageStatus(''); effect.reset(); effect.update({ ...initial, animate: false }); sync(); });
  if (isCover) {
    // Covers wake on a real pointer entering and return to the still frame on leave.
    const preview = $('preview-panel');
    preview.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') effect.play(true); });
    preview.addEventListener('pointerleave', () => effect.reset());
    window.addEventListener('blur', () => effect.reset());
  }
  delivery = mountLabWorkbench({
    id: 'ascii-field', title: 'ASCII Field',
    async bundle() {
      const snapshot = effect.getConfig();
      if (snapshot.source !== 'image') snapshot.image = '';
      return {
        html: '<div class="library-ascii-field"><canvas aria-hidden="true"></canvas></div>',
        css: '.library-ascii-field{position:relative;isolation:isolate;overflow:hidden;width:100%;min-height:240px;aspect-ratio:2/1;background:' + (snapshot.background || '#fff') + ';border-radius:20px;touch-action:pan-y}.library-ascii-field:focus-visible{outline:2px solid currentColor;outline-offset:4px}.library-ascii-field>canvas{position:absolute;inset:0;z-index:-1;width:100%;height:100%;display:block;pointer-events:none}',
        js: '(() => {\nconst mount = ' + mountAsciiField.toString() + ';\ndocument.querySelectorAll(".library-ascii-field").forEach(root => { root.libraryComponent?.destroy(); root.libraryComponent = mount(root, ' + JSON.stringify(snapshot) + '); });\n})();'
      };
    },
    prompt() {
      const c = effect.getConfig();
      const imageDescription = c.source === 'image' ? '当前为图片字符画，使用用户上传的同一张图片（代码文档与示例已内嵌 PNG 数据；改编时需另附原图）。按亮度 0.2126R + 0.7152G + 0.0722B 采样，透明度作为遮罩；' + (c.imageInvert ? '暗部字符加密' : '亮部字符加密') + '，图片对比度 ' + c.imageContrast + '×，显示方式 ' + (c.imageFit === 'cover' ? '铺满裁切' : '完整显示') + '，波动幅度 ' + c.imageMotion + '，保留主体构图，只对采样坐标作小幅正弦偏移，不生成视频动作。' : '';
      return imageDescription + '实现 ASCII Field · 字符光场背景，参考 uibrik ASCII Field 的公开预览。原生 Canvas 2D，无第三方依赖。容器按行高 ' + c.cellSize + ' px、列宽为行高 0.6 倍切成等宽字符网格。' + (c.source === 'image' ? '每格采样当前图片的亮度，形态、形状尺度与构图种子不参与图片渲染。' : '每格采样 0–1 光场值：' + { flow: '漂移 flow，两级域扭曲分形值噪声，拉成弯曲、不断变形的光带', waves: '交错 waves，两组交叉正弦涌浪叠加少量噪声', rings: '环形 rings，三个种子中心向外扩散的同心波' }[c.pattern] + '。形状尺度 ' + c.scale + '（越大越平缓），字符覆盖 ' + c.density + '（低于 1−覆盖 的区域留白），边缘椭圆渐隐 ' + c.fade + '，底部辉光 ' + c.glow + '（高值区域在低分辨率画布上模糊后作为底色），闪烁 ' + c.twinkle + '（少量随机格子偶尔点亮），速度 ' + c.speed + '×，构图种子 ' + c.seed + '。') + '字符由稀到密为 ' + JSON.stringify(c.characters) + '，第一个通常为空格；值越高字符越密、透明度越高。' + (c.multicolor ? '多色模式，色板由淡到密 ' + c.colors.join(' → ') + '。' : '单色 ' + c.color + '，以透明度形成浓淡。') + '背景' + (c.background || '跟随页面（示例为 #fff）') + '。' + (c.interactive ? '指针交互：半径 ' + c.radius + ' px 内采样坐标向指针收拢形成放大透镜（放大 ' + c.magnify + '），透镜内光场加密、字形放大，下方叠一层浅色径向底盘；移动写入逐渐衰减的拖尾缓冲（强度 ' + c.wake + '），拖尾内字符随机打散；点击从落点发出一圈约 450 px/s 向外扩散、由随机密集字符组成的散点圆环。触屏只在按住时生效，捕获当前触点，松手、取消或失焦后释放；键盘聚焦后按 Enter / 空格从中心发出涟漪，不模拟悬停。' : '关闭指针交互。') + (c.animate ? '初始化后即开始漂移。' : '初始静止，只绘制一帧；调用 play(true) 后才漂移。') + '字形预渲染到图集后逐格贴图；仅在漂移、透镜过渡、拖尾或涟漪存在时逐帧绘制；静止透镜收敛及交互余波结束后停止循环，离开视口或切到后台暂停。prefers-reduced-motion 时不漂移、不发出涟漪。容器尺寸由 ResizeObserver 跟随，可在容器内叠放内容。多实例独立，提供 update、setImage、play、reset、getConfig、destroy；setImage 返回 Promise，初始图片解码由 ready 等待。不添加自动演示、虚拟光标或模拟输入。';
    }
  });
  sync();
})();
