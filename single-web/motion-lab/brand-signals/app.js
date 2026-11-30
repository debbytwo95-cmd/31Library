/* One renderer powers the preview, the index cover and every exported instance. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('brand-signals');
  const effect = mountBrandSignals(root);
  const sliders = { duration: v => v.toFixed(2) + ' s', intensity: v => Math.round(v * 100) + '%', zoom: v => v.toFixed(2) + '×', boxes: v => v + ' 个' };
  const names = [...root.querySelectorAll('.brand-signal')].map(card => [card.dataset.brand, card.querySelector('.brand-signal-caption strong')?.textContent || card.dataset.brand, card.dataset.scheme || 'light']);
  const schemes = { light: '浅灰底、深灰竖线、蓝色检测框', blue: '深靛蓝至蓝紫渐变底、浅蓝竖线、洋红检测框', dark: '#171717 近黑底、红色竖线、白色检测框' };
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
    const logos = {};
    await Promise.all([...root.querySelectorAll('.brand-signal[data-logo]')].map(async card => {
      const url = card.dataset.logo, bytes = new Uint8Array(await LibraryDelivery.read(url, true));
      let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
      logos[card.dataset.brand] = 'data:' + (/\.png(?:$|\?)/i.test(url) ? 'image/png' : 'image/svg+xml') + ';base64,' + btoa(binary);
    }));
    return logos;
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
      const c = effect.getConfig();
      return [
        '实现 Brand Signals · 品牌信号（原生 Canvas 2D，无第三方依赖）。',
        '结构：三张 3:4 直角竖版卡片横向居中，间距 12px，容器窄于 560px 时改为单列。卡片依次为 ' + names.map(([, name, scheme]) => name + '（' + schemes[scheme] + '）').join('、') + '；品牌名用 HTML 排在卡片底部。',
        '竖线：品牌图形（SVG/PNG 文件）载入时栅格化一次为 56 × 112 亮度表，约占卡片中上部 86% 宽、48% 高，向下渐暗。每格一段半透明竖线，线宽为列间距的 0.055 / 0.13 / 0.25 / 0.43 倍：每列一条连续细底线，两档粗线叠加为圆头竖条，少量亮点与稀疏淡线作背景；按线宽和亮度分组批量描边。',
        '交互：每次指针进入（触屏为按下）播放一次 ' + c.duration + ' 秒扫描：扫描线约 0.45 秒自上而下点亮整张卡片的全部列，随后淡出；连续噪声同时向下流动，只改变线宽、亮度和透明度。指针靠近图形时显示最多 ' + c.boxes + ' 个基本不重叠的检测框，候选区域取自原始亮度表的固定网格，指针量化后才更新；框从左上角 0.22 秒展开，左上角内贴“x, y”坐标标签，四角小方点，' + (c.links ? '前一框中心连线至下一框左上角，' : '') + '框内在同一列网格上以 ' + c.zoom + ' 倍重采样当前帧并加粗提亮，严格裁切。移出后框收回左上角并淡出。',
        '当前参数：' + JSON.stringify(c) + '（duration 秒，intensity 噪声强度倍率，zoom 放大倍率）。精确效果以代码为准。'
      ].join('\n');
    }
  });
  sync();
})();
