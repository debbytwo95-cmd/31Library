/* One renderer powers the preview, the index cover and every exported instance. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('brand-signals');
  const effect = mountBrandSignals(root);
  const sliders = { duration: v => v.toFixed(2) + ' s', intensity: v => Math.round(v * 100) + '%', zoom: v => v.toFixed(2) + '×', boxes: v => v + ' 个' };
  const names = [...root.querySelectorAll('.brand-signal')].map(card => [card.dataset.brand, card.querySelector('.brand-signal-caption strong')?.textContent || card.dataset.brand, card.dataset.scheme || 'light']);
  const schemes = { light: '#f6f6f8→#d6d6db 浅灰渐变、深灰半透明竖线、蓝色 #1f6fff 检测框', blue: '#170f59→#312fa8→#4b4cf7 深靛蓝至蓝紫渐变、浅蓝半透明竖线、洋红 #e900f0 检测框', dark: '#171717 近黑、红色半透明竖线、白色检测框（标签文字 #171717）' };
  const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let delivery;
  function status() {
    const states = effect.inspect(), file = brand => 'brand-' + brand + '.svg';
    const missing = states.filter(item => item.state === 'missing').map(item => file(item.brand));
    const failed = states.filter(item => item.state === 'error').map(item => file(item.brand));
    const node = $('logo-status');
    if (!node) return;
    let text, state = 'ready';
    if (states.some(item => item.state === 'loading')) { text = '正在采样品牌图形…'; state = 'loading'; }
    else if (missing.length || failed.length) {
      state = failed.length ? 'error' : 'missing';
      text = [missing.length ? '缺少品牌图形：' + missing.join('、') + '。请放入 assets/icons/ 后刷新，对应卡片保留空白图形区域。' : '', failed.length ? '读取失败：' + failed.join('、') + '，请检查文件内容。' : ''].join(' ').trim();
    } else text = '已采样 ' + states.length + ' 个品牌图形 · 56 × 112 竖线网格 · 指针进入卡片触发信号流';
    node.textContent = text; node.dataset.state = state;
  }
  function sync() {
    const config = effect.getConfig();
    for (const [key, format] of Object.entries(sliders)) {
      const input = $(key);
      input.value = config[key];
      input.style.setProperty('--progress', (config[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100 + '%');
      $(key + '-value').value = format(config[key]);
    }
    $('links').checked = config.links;
    status();
    delivery?.refresh();
  }
  root.addEventListener('brandsignalsstate', sync);
  for (const key of Object.keys(sliders)) $(key).addEventListener('input', event => { effect.update({ [key]: Number(event.target.value) }); sync(); });
  $('links').addEventListener('change', event => { effect.update({ links: event.target.checked }); sync(); });
  document.querySelectorAll('[data-stage-theme]').forEach(button => button.addEventListener('click', () => {
    const theme = button.dataset.stageTheme;
    $('preview-panel').dataset.theme = theme;
    document.querySelectorAll('[data-stage-theme]').forEach(item => { const selected = item === button; item.classList.toggle('selected', selected); item.setAttribute('aria-pressed', String(selected)); });
  }));
  $('reset').addEventListener('click', () => { effect.reset(); sync(); });
  // Embed only graphics that exist, so exported code never points at a missing file.
  async function embeddedLogos() {
    const logos = await Promise.all([...root.querySelectorAll('.brand-signal[data-logo]')].map(async card => {
      const url = card.dataset.logo, bytes = new Uint8Array(await LibraryDelivery.read(url, true));
      let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
      return [card.dataset.brand, 'data:' + (/\.png(?:$|\?)/i.test(url) ? 'image/png' : 'image/svg+xml') + ';base64,' + btoa(binary)];
    }));
    return Object.fromEntries(logos);
  }
  delivery = mountLabWorkbench({
    id: 'brand-signals', title: 'Brand Signals · 品牌信号', clear: () => effect.clear(),
    async bundle() {
      const snapshot = effect.getConfig();
      const [css, font, logos] = await Promise.all([LibraryDelivery.read(new URL('effect.css', location.href).href), LibraryDelivery.fontCSS(), embeddedLogos()]);
      const cards = names.map(([brand, name, scheme], i) => '    <figure class="brand-signal" data-brand="' + escape(brand) + '" data-scheme="' + escape(scheme) + '"><canvas class="brand-signal-canvas" aria-hidden="true"></canvas><p class="brand-signal-note">图形待补充</p><figcaption class="brand-signal-caption"><strong>' + escape(name) + '</strong><span>' + String(i + 1).padStart(2, '0') + '</span></figcaption></figure>').join('\n');
      return {
        background: '#ffffff',
        html: '<div class="library-brand-signals" role="group" aria-label="品牌信号：竖线品牌图形，指针进入触发信号流与局部检测">\n  <div class="brand-signals-row">\n' + cards + '\n  </div>\n</div>',
        css: font.replaceAll('LibraryButtonInter', 'LibraryBrandSignalsInter') + '\n' + css,
        js: '(() => {\nconst mount = ' + mountBrandSignals.toString() + ';\n// Brand graphics present when exported are embedded below; supply others with logos: { brand: url }.\nconst config = ' + JSON.stringify({ ...snapshot, logos }) + ';\ndocument.querySelectorAll(".library-brand-signals").forEach(root => { root.libraryComponent?.destroy(); mount(root, config); });\n})();'
      };
    },
    prompt() {
      const c = effect.getConfig(), states = effect.inspect();
      const missing = states.filter(item => item.state !== 'ready').map(item => item.brand);
      return '实现 Brand Signals · 品牌信号：白色留白页面中，三张 3:4 直角竖版卡片横向居中排列，间距 12px；组件宽度不足 560px 时改为单列（单卡最宽 420px）。卡片依次为 ' + names.map(([, name, scheme]) => name + '（' + schemes[scheme] + '）').join('、') + '；data-scheme 选择 light / blue / dark 配色，data-brand 对应图形文件 brand-<id>.svg。品牌名与编号用 HTML 排版在卡片底部。' +
        '品牌图形只使用现有资源文件（SVG/PNG），载入时栅格化一次：按墨迹裁去留白，保持原比例放入卡片中上部（中心在 50% / 40%，最大 86% 宽、48% 高），按 504×672 保留细分覆盖图，并以 9×6 子采样测出 56 列 × 112 行网格每个单元的覆盖率与纵向覆盖范围，保存为亮度表；缺少资源时保留空白图形区并显示“图形待补充”，不绘制替代图形。' +
        '每个单元画一段半透明短竖线，x 固定在列中心；线宽严格四档，为列间距的 0.055、0.13、0.25、0.43 倍。每列先画一条连续细底线（前两档、平头），后两档沿列合并为圆头竖条叠加其上，形成局部节点；约 5% 的单元加一个亮点，图形外有稀疏的短淡线。静态档位由覆盖率乘以固定种子的平滑噪声决定，按分位数约 30% / 42% / 18% / 10% 分配；亮度分 4 级，边缘覆盖低则更淡，图形自上而下渐暗到约 58%。按“线宽档 × 亮度级”合并 Path2D 批量描边，静止时不运行动画循环。' +
        '每次真实指针进入卡片（触屏为按下）时随机新的噪声种子，播放一次 ' + c.duration + ' 秒扫描：前 42% 的时间里扫描线自上而下扫过整张卡片，点亮所经过的全部 56 列（前沿稍亮），随后淡出；同时带状包络（前沿陡、尾部长）与连续二维 Perlin 噪声一起向下移动，强度 ' + c.intensity + '，只提升线宽档位、亮度与透明度，网格坐标不动；重复进入时旧扫描 0.18 秒交叉淡出。' +
        '指针靠近图形时显示最多 ' + c.boxes + ' 个检测框：载入时在每 2 列、3 行的固定网格上为 22×40、18×20、14×22、10×15 单元四种尺寸生成候选区域（平均覆盖率分别 ≥ 0.22 / 0.26 / 0.30 / 0.32）；指针先量化到 2×3 单元区块，区块变化才评分（平均覆盖率^1.5 × 尺寸权重 1.45 / 1.2 / 1.1 / 1 × 与指针距离的高斯权重），主框需在指针 12 行内、其余在 30 行内，框间重叠不超过较小框面积的 8%；已有框按最短路径复用并平滑变形。新框先出现左上角标签，再 0.22 秒向右下展开，移除时 0.16 秒收回左上角。框为 1 CSS px 细边框加四角 3px 方点，左上角内贴等宽“x, y”坐标标签（卡片内 CSS 像素）' + (c.links ? '，前一框中心以细线连到下一框左上角' : '，不画连线') + '。框内先用卡片渐变覆盖，再在同一列网格上以框中心为基准按 ' + c.zoom + ' 倍重采样细分覆盖图与当前帧状态，线宽档位与亮度各提高一级、线宽 ×1.1，严格裁切在框内。' +
        '移出、松手或取消后框收回左上角并淡出，扫描自然结束后静止；窗口失焦、页面隐藏时立即复位。三张卡片状态独立。支持 devicePixelRatio（上限 3）、ResizeObserver、触屏 touch-action: pan-y 与 prefers-reduced-motion（不播放扫描，检测框直接出现）。当前参数：' + JSON.stringify(c) + '。' +
        (missing.length ? '当前缺少 ' + missing.map(brand => 'brand-' + brand + '.svg').join('、') + '，这些卡片应保持空白图形区。' : '') + '提供 update、reset、clear、destroy 与多实例隔离，不含网站导航、参数面板、自动演示或虚拟光标。精确效果以代码为准。';
    }
  });
  sync();
})();
