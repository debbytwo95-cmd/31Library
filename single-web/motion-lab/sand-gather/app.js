(() => {
  const $ = id => document.getElementById(id), cover = document.documentElement.hasAttribute('data-cover');
  const names = { logo: '标志', wordmark: '字标', trio: '三形', orb: '球体', rings: '环纹', photo: '花影照片' };
  const assets = { logo: new URL('../../../assets/icons/site-logo.png', location.href).href, photo: new URL('../../../assets/images/white-flower-motion-blur.jpg', location.href).href };
  const root = $('sand-gather');
  if (cover) root.dataset.cover = 'true';
  const effect = mountSandGather(root, { theme: 'dark', logo: assets.logo, photo: assets.photo });
  const ranges = { float: v => Math.round(v * 100) + '%', blow: v => Math.round(v * 100) + '%', line: v => (v > 0 ? '+' : '') + v.toFixed(2), angle: v => Math.round(v) + '°', kick: v => v.toFixed(2) + '×', gather: v => v.toFixed(2) + '×', depth: v => Math.round(v * 100) + '%', count: v => (v / 1000) + 'k', size: v => v.toFixed(2) + '×' };
  let delivery, status = { index: 0, total: 4, key: 'logo', moving: false }, logoName = '31Library';
  function sync() {
    const config = effect.getConfig();
    for (const [key, format] of Object.entries(ranges)) {
      const input = $(key); input.value = config[key];
      input.style.setProperty('--progress', (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100 + '%');
      $(key + '-value').value = format(config[key]);
    }
    config.pictures.forEach((key, i) => { $('picture-' + (i + 1)).value = key; });
    $('logo-text').value = config.text; $('invert').checked = config.invert; $('travel').value = config.travel;
    for (const key of ['tracking', 'links', 'scan', 'trails', 'marks']) $(key).checked = config[key];
    $('density').value = config.density;
    $('color').value = config.color; $('color-value').value = config.color.toUpperCase();
    $('logo-name').textContent = '当前标志：' + logoName;
    $('preview-panel').dataset.theme = config.theme;
    document.querySelectorAll('[data-stage-theme]').forEach(button => {
      const selected = button.dataset.stageTheme === config.theme; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected));
    });
    $('state').textContent = '第 ' + (status.index + 1) + ' / ' + status.total + ' 幅 · ' + (names[status.key] || '') + (status.moving ? ' · 聚合中' : '');
    delivery?.refresh();
  }
  root.addEventListener('gatherstate', event => { status = event.detail; sync(); });
  $('next').addEventListener('click', () => effect.next());
  for (const key of Object.keys(ranges)) $(key).addEventListener('input', event => { effect.update({ [key]: Number(event.target.value) }); sync(); });
  document.querySelectorAll('[data-slot]').forEach(select => select.addEventListener('change', () => {
    const pictures = effect.getConfig().pictures; pictures[Number(select.dataset.slot)] = select.value; effect.update({ pictures }); sync();
  }));
  $('logo-text').addEventListener('input', event => { effect.update({ text: event.target.value }); delivery?.refresh(); });
  $('logo-text').addEventListener('change', sync);
  for (const key of ['invert', 'tracking', 'links', 'scan', 'trails', 'marks']) $(key).addEventListener('change', event => { effect.update({ [key]: event.target.checked }); sync(); });
  for (const key of ['travel', 'density']) $(key).addEventListener('change', event => { effect.update({ [key]: event.target.value }); sync(); });
  $('color').addEventListener('input', event => { effect.update({ color: event.target.value }); sync(); });
  document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => { effect.update({ theme: button.dataset.stageTheme }); sync(); }));
  $('reset').addEventListener('click', () => { logoName = '31Library'; effect.reset(); sync(); });

  // Uploaded logos are scaled to 512px and kept as data URIs, so preview, code and download share one picture.
  $('upload').addEventListener('click', () => $('logo-file').click());
  $('logo-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || !/^image\//.test(file.type) || file.size > 8 * 1024 * 1024) { $('logo-name').textContent = '请选择 8 MB 以内的 PNG、JPG、WebP 或 SVG 图片'; return; }
    const source = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
    const image = new Image(); image.src = source;
    try { await image.decode(); } catch { $('logo-name').textContent = '无法读取这张图片'; return; }
    let logo = source;
    try {
      const scale = Math.min(1, 512 / Math.max(image.naturalWidth || 512, image.naturalHeight || 512)), canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((image.naturalWidth || 512) * scale)); canvas.height = Math.max(1, Math.round((image.naturalHeight || 512) * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); logo = canvas.toDataURL('image/png');
    } catch { /* Keep the original data URI when the browser refuses to rasterise it. */ }
    logoName = file.name.slice(0, 60);
    const config = effect.getConfig(), pictures = config.pictures.includes('logo') ? config.pictures : ['logo', ...config.pictures.slice(1)];
    effect.update({ logo, pictures }); effect.show(pictures.filter(key => key !== 'none').indexOf('logo')); sync();
  });

  async function inline(url) {
    if (!url || url.startsWith('data:')) return url;
    const bytes = new Uint8Array(await LibraryDelivery.read(url, true)); let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return 'data:' + (/\.png$/i.test(url) ? 'image/png' : /\.svg$/i.test(url) ? 'image/svg+xml' : 'image/jpeg') + ';base64,' + btoa(binary);
  }
  delivery = mountLabWorkbench({
    id: 'sand-gather', title: 'Sand Gather', clear: () => effect.clear(),
    async bundle() {
      const snapshot = effect.getConfig();
      [snapshot.logo, snapshot.photo] = await Promise.all([
        snapshot.pictures.includes('logo') ? inline(snapshot.logo) : '',
        snapshot.pictures.includes('photo') ? inline(snapshot.photo) : ''
      ]);
      const css = await LibraryDelivery.read(new URL('effect.css', location.href).href);
      return {
        html: '<div class="library-sand-gather" role="button" tabindex="0" aria-label="沙点成像，持续微浮动，鼠标划过推开沙粒，点击聚成下一幅，拖动旋转，滚轮缩放"><canvas class="gather-points" aria-hidden="true"></canvas><canvas class="gather-marks" aria-hidden="true"></canvas></div>',
        css: css + '\n.library-sand-gather{width:min(100%,1200px)}',
        js: '(() => {\nconst mount = ' + mountSandGather.toString() + ';\ndocument.querySelectorAll(".library-sand-gather").forEach(root => { root.libraryComponent?.destroy(); mount(root, ' + JSON.stringify(snapshot) + '); });\n})();'
      };
    },
    prompt() {
      const { logo, photo, ...config } = effect.getConfig();
      return '实现 Sand Gather · 聚沙成像。容器 5:3，两层 canvas：WebGL 点精灵绘制沙点，Canvas 2D 绘制追踪框。画面序列 ' + JSON.stringify(config.pictures) + '（logo 为上传或默认标志图片，wordmark 为字标文字，trio 为圆、三角、方形，orb 为带光照的球体，rings 为同心环纹，photo 为照片，none 跳过）。每幅画面绘入 256×256 画布：透明底标志按 alpha 成形，实底图片自动判断深浅主体，invert 可反相；按亮度概率采样 count 颗沙点，亮度经盒式模糊后作为高度，乘 depth 形成纵深。顶点着色器保存起点、终点和随机种子：切换时沿二次贝塞尔曲线经随机云团（swarm）或就近（melt，按 Morton 顺序对应）先在 0.55/kick 秒内爆散，再于 1.7/gather 秒内聚成下一幅。持续微浮动（强度 float）：以 5.6 秒为一次呼吸（42% 吸气、58% 呼气），xy 缩放 ±1.1%、纵深 ±10%；镜头偏航 ±0.16 rad（角频率 0.23）、俯仰 ±0.05 rad（0.17）缓慢摇摆；静止沙粒以低频正弦流场微搅。吹散线过点 (line, 0)，法线角为 angle 度，法线一侧沙粒按离线距离（加随时间摆动的参差边界）决定被吹走的比例：每颗沙粒周期 3.5–9 秒，停留后脱离，沿法线随风飘出（强度 blow）并加湍流、变稀淡出，再回到原位；正在吹散一侧的留守沙粒略微提亮以保持亮度。鼠标移动留下最多 6 个尾流点，在屏幕空间按高斯范围推开沙粒，约 0.75 秒衰减。拖动旋转点云，松开回弹；滚轮以中心平滑缩放 0.6–3 倍，到极限时放行页面滚动；点击、轻触或 Enter/空格切换下一幅。叠加层（Canvas 2D，可分别开关）：tracking 追踪框——稀疏 8 个固定框 + 3 个跟随被吹走沙粒的框，密集 24 + 6；切换画面时先在附近随机跳动并显示“寻找”，在飞行时长的 0.43–0.81 倍处依次锁定，锁定后 0.25 秒放大闪烁，框半宽 9–21px 随纵深变化，读出编号与 xyz（密集只读 z）；links 连接三维距离小于 1.05（密集 0.46）的锁定框，透明度随距离衰减；scan 每 8 秒一个深度平面在前 70% 时间内由前至后扫过，带内沙粒变亮放大；trails 每三颗沙粒取一颗，以当前与 0.26 秒前的位置画短线，只显示正在离开的沙粒；marks 在画面平面 ±1.1 处绘制 41 格刻度框与四角十字，标出序号/画面名、吹散力度、点数与扫描深度。当前参数：' + JSON.stringify(config) + '。浅色主题以深色墨点正常混合，深色主题以沙点颜色叠加混合。按用户要求，详情与独立页面在无指针时持续浮动和吹散，窗口失焦、页面隐藏或离开视口时暂停；封面初始静止，悬停时浮动，移出复位。不自动切换画面。减少动态效果时保持静止，直接切换画面。支持多实例与 update、next、reset、destroy，reset 保留主题；无 WebGL 时 Canvas 2D 绘制静态沙点。不含网站导航、参数面板、虚拟光标或自动切换。';
    }
  });
  sync();
})();
