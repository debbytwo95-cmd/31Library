/* One renderer powers the preview, the index cover and every exported instance. */
(() => {
  const $ = id => document.getElementById(id);
  const root = $('brand-signals');
  const effect = mountBrandSignals(root);
  const sliders = { duration: v => v.toFixed(2) + ' s', intensity: v => Math.round(v * 100) + '%', zoom: v => v.toFixed(2) + '×', boxes: v => v + ' 个' };
  const names = [...root.querySelectorAll('.brand-signal')].map(card => [card.dataset.brand, card.querySelector('.brand-signal-caption strong')?.textContent || card.dataset.brand, card.dataset.scheme || 'light']);
  const schemes = { light: '浅灰底、深灰竖线、蓝色检测框', blue: '靛蓝至亮蓝底、浅蓝竖线、黄色检测框', dark: '近黑底、红色竖线、白色检测框' };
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
        '竖线：品牌图形（SVG/PNG 文件）载入时栅格化一次为 56 × 112 亮度表，放在卡片中上部。每格一段短竖线，线宽为列间距的 0.055 / 0.13 / 0.25 / 0.43 倍；细线平头、连成骨架，粗线圆头、形成节点；按线宽和亮度分组批量描边。',
        '交互：每次指针进入（触屏为按下）播放一次 ' + c.duration + ' 秒向下流动的噪声，只改变线宽、亮度和透明度。同时显示最多 ' + c.boxes + ' 个互不重叠的检测框：按量化后的指针位置在原始亮度表中选取高亮区域，0.22 秒展开，框内放大当前帧 ' + c.zoom + ' 倍并严格裁切，带等宽坐标标签' + (c.links ? '与连线' : '') + '。移出后淡出，回到静止。',
        '约束：默认静止，不加自动演示；静止时不运行动画循环；支持高 DPI、尺寸变化与 prefers-reduced-motion；缺少图形文件时留空并标注“图形待补充”；多实例独立，提供 update / reset / destroy。',
        '当前参数：' + JSON.stringify(c) + '（duration 秒，intensity 噪声强度倍率，zoom 放大倍率）。精确效果以代码为准。'
      ].join('\n');
    }
  });
  sync();
})();
