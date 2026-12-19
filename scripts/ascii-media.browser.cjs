const { writeExample } = require('./code-document-example.cjs');
const readCodeDocument = require('./read-code-document.cjs');
/* Run npm run build first: node scripts/ascii-media.browser.cjs [base URL]. Without a URL it serves the real build files under /31Library/. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
let base = process.argv[2];
const root = path.resolve(__dirname, '..'), output = path.join(root, 'output/ascii-media');
const report = { checks: [], errors: [], badResponses: [] };
const pass = message => { report.checks.push(message); console.log('PASS:', message); };
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
let browser, server;
async function main() {
  await fs.mkdir(output, { recursive: true });
  if (!base) {
    // No SPA fallback and no local clipboard bridge: only files that exist in the build are served.
    const dist = path.join(root, 'dist'), prefix = '/31Library/';
    server = http.createServer(async (request, response) => {
      try {
        const url = new URL(request.url, 'http://localhost');
        if (!url.pathname.startsWith(prefix)) throw new Error('Unknown prefix');
        const file = path.resolve(dist, decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html');
        if (!file.startsWith(dist + path.sep)) throw new Error('Outside build');
        const data = await fs.readFile(file);
        response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        response.end(data);
      } catch { response.writeHead(404); response.end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    base = 'http://127.0.0.1:' + server.address().port + prefix;
  }
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
  const page = await context.newPage();
  function observe(target) {
    target.on('pageerror', error => report.errors.push(error.message));
    target.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    target.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
  }
  observe(page);
  const ready = async url => { await page.goto(url); await page.locator('body[data-library-ready="true"]').waitFor(); };
  const state = locator => locator.evaluate(node => node.libraryComponent.getState());
  const still = async (locator, ms = 300) => { const a = (await state(locator)).frames; await page.waitForTimeout(ms); assert.equal((await state(locator)).frames, a, 'no draw loop while idle'); };
  // Share of printed pixels (bluer than the #18181c ground) inside a region of the canvas, given as fractions of its size.
  const ink = (locator, x0, y0, x1, y1) => locator.evaluate((node, r) => {
    const canvas = node.querySelector('canvas'), g = canvas.getContext('2d');
    const x = Math.round(canvas.width * r[0]), y = Math.round(canvas.height * r[1]), w = Math.round(canvas.width * (r[2] - r[0])), h = Math.round(canvas.height * (r[3] - r[1]));
    const d = g.getImageData(x, y, w, h).data; let printed = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 60) printed++;
    return printed / (w * h);
  }, [x0, y0, x1, y1]);
  // Height and width of the printed area as fractions of the canvas.
  const extent = locator => locator.evaluate(node => {
    const canvas = node.querySelector('canvas'), d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let x0 = canvas.width, x1 = 0, y0 = canvas.height, y1 = 0;
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) if (d[(y * canvas.width + x) * 4 + 2] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [(x1 - x0) / canvas.width, (y1 - y0) / canvas.height];
  });
  const settled = locator => locator.evaluate(async node => { while (node.libraryComponent.getState().stage !== 'rest' || node.dataset.motion !== 'idle') await new Promise(resolve => setTimeout(resolve, 40)); });
  const media = async (name, wait = 'image') => {
    await page.waitForFunction(([file, kind]) => { const node = document.getElementById('media'), note = document.getElementById('media-name'); return note.textContent.includes(file) && node.libraryComponent.getState().media === kind; }, [name, wait]);
  };

  for (const entry of ['index.html', 'single-web/components/index.html']) {
    await ready(new URL(entry, base).href);
    await page.locator('[data-category="background"]').click();
    await page.locator('#search').fill('ASCII Media');
    await page.locator('[data-filter="hover"]').click();
    assert.equal(await page.locator('.card').count(), 1);
    const card = page.locator('[data-project="ascii-media-studio"]');
    const frame = page.frameLocator('[data-project="ascii-media-studio"] iframe');
    await frame.locator('body[data-library-ready="true"]').waitFor();
    const cover = frame.locator('#media');
    await page.waitForFunction(() => document.querySelector('[data-project="ascii-media-studio"] iframe').contentDocument.getElementById('media')?.libraryComponent?.getState().inked > 50);
    assert.equal(await cover.getAttribute('data-motion'), 'idle');
    assert.equal(await frame.locator('.settings').isVisible(), false);
    await still(cover);
    const pixels = () => cover.evaluate(node => node.querySelector('canvas').toDataURL()), resting = await pixels();
    const box = await cover.boundingBox();
    for (let i = 0; i <= 6; i++) { await page.mouse.move(box.x + box.width * (.3 + i * .06), box.y + box.height * .5); await page.waitForTimeout(25); }
    assert.equal(await cover.getAttribute('data-motion'), 'active', 'cover answers a real pointer');
    await card.screenshot({ path: path.join(output, 'cover-scatter.png') });
    assert.equal((await state(cover)).stage, 'scatter', 'entering the cover starts from scattered dots');
    await page.waitForTimeout(900);
    assert.notEqual(await cover.getAttribute('data-motion'), 'idle'); assert.equal((await state(cover)).stage, 'gather');
    await settled(cover);
    assert.equal(await pixels(), resting, 'the sequence plays once and ends on the resting picture');
    await still(cover);
    // Leaving halfway brings the dots home quickly.
    await page.mouse.move(5, 5); await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5, { steps: 3 }); await page.waitForTimeout(700);
    assert.notEqual((await state(cover)).stage, 'rest');
    await page.mouse.move(5, 5); await page.waitForTimeout(1900);
    assert.equal(await cover.getAttribute('data-motion'), 'idle');
    await still(cover);
    assert.equal(await pixels(), resting, 'the cover returns to its resting picture');
    await card.locator('.card-info').click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.match(page.url(), /background\/ascii-media-studio\/index.html/);
    await page.locator('.breadcrumbs a').first().click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await page.locator('#search').inputValue(), 'ASCII Media');
    assert.equal(await page.locator('.card').count(), 1);
    await page.locator('[data-project="ascii-media-studio"] .card-info').click();
    await page.locator('body[data-library-ready="true"]').waitFor();
    await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
    pass(entry + ': category/search/filter, still cover plays the sequence once under a real pointer and returns to the identical still, title navigation, return and refresh');
  }

  const stage = page.locator('#media');
  await page.waitForFunction(() => document.getElementById('media').libraryComponent.getState().inked > 200);
  await stage.scrollIntoViewIfNeeded(); await page.mouse.move(5, 5); await page.waitForTimeout(700);
  await settled(stage);
  const first = await state(stage);
  assert.equal(first.media, 'image'); assert.equal(first.separated, true); assert.equal(first.motion, 'idle');
  assert.match(await page.locator('#state').textContent(), /静止/);
  await still(stage, 1200);
  assert.deepEqual(await page.evaluate(() => ['intro', 'scan', 'loop'].map(id => document.getElementById(id).checked)), [true, true, false]);
  const opening = await stage.evaluate(node => node.libraryComponent.getConfig());
  assert.deepEqual([opening.cell, opening.ink, opening.background], [6, '#4c4d76', '#18181c']);
  assert.deepEqual(await page.evaluate(() => ['cell', 'ink', 'background'].map(id => document.getElementById(id).value)), ['6', '#4c4d76', '#18181c']);
  assert.deepEqual(await stage.evaluate(node => [...node.querySelector('canvas').getContext('2d').getImageData(2, 2, 1, 1).data]), [24, 24, 28, 255], 'the ground is dark');
  // The whole sequence, sampled by stage: scattered dots, gathering, light line, flash, ripple, rest.
  const canvasData = () => stage.evaluate(node => node.querySelector('canvas').toDataURL()), unmoved = await canvasData();
  // Reading pixels back moves the canvas from GPU to CPU drawing, which may round a channel by one step.
  const drift = () => stage.evaluate(async (node, url) => { const image = new Image(); image.src = url; await image.decode(); const c = node.querySelector('canvas'), b = document.createElement('canvas'); b.width = c.width; b.height = c.height; const g = b.getContext('2d'); g.drawImage(image, 0, 0); const p = g.getImageData(0, 0, b.width, b.height).data, q = c.getContext('2d').getImageData(0, 0, b.width, b.height).data; let most = 0; for (let i = 0; i < p.length; i++) most = Math.max(most, Math.abs(p[i] - q[i])); return most; }, unmoved);
  const bright = () => stage.evaluate(node => { const c = node.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n; });
  const reach = async name => { await page.waitForFunction(stageName => document.getElementById('media').libraryComponent.getState().stage === stageName, name, { polling: 'raf' }); };
  assert.equal(await bright(), 0, 'nothing glows at rest');
  await page.locator('#replay').click(); await reach('scatter'); await page.waitForTimeout(200);
  assert.match(await page.locator('#state').textContent(), /动效播放中/);
  const scattered = await extent(stage);
  assert.ok(scattered[0] > .97 && scattered[1] > .97, 'scattered dots cover the whole stage: ' + scattered);
  assert.ok(await ink(stage, 0, 0, .12, .3) > .01, 'dots lie where the finished picture is blank');
  await stage.screenshot({ path: path.join(output, 'motion-0-scatter.png') });
  await reach('gather'); await page.waitForTimeout(850);
  const loose = await canvasData(); await stage.screenshot({ path: path.join(output, 'motion-1-gather.png') });
  assert.notEqual(loose, unmoved); assert.equal(await bright(), 0);
  await reach('scan'); await page.waitForTimeout(500);
  const lineAt = () => stage.evaluate(node => { const c = node.querySelector('canvas'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let sum = 0, n = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4] > 150) { sum += y; n++; } return sum / n / c.height; });
  const high = await lineAt(); await page.waitForTimeout(350); const low = await lineAt();
  await stage.screenshot({ path: path.join(output, 'motion-2-scan.png') });
  assert.ok(low > high + .1, 'the light line travels down: ' + high.toFixed(2) + ' to ' + low.toFixed(2));
  const lineGlow = await bright();
  await reach('flash'); await page.waitForTimeout(30);
  const flashGlow = await bright(); await stage.screenshot({ path: path.join(output, 'motion-3-flash.png') });
  assert.ok(flashGlow > lineGlow * 2, 'every dot flashes: ' + flashGlow + ' / ' + lineGlow);
  await reach('ripple'); await page.waitForTimeout(220);
  const ringGlow = await bright(); await stage.screenshot({ path: path.join(output, 'motion-4-ripple.png') });
  assert.ok(ringGlow > 0 && ringGlow < flashGlow, 'only a ring is lit');
  await settled(stage); await still(stage);
  assert.ok(await drift() <= 2, 'the sequence ends on the identical still picture');
  // Scan off ends after gathering; loop repeats the scan until it is switched off; reset stops at once.
  await page.locator('#speed').fill('2');
  await page.locator('#scan').uncheck(); assert.equal(await page.locator('#loop').isDisabled(), true);
  await page.locator('#replay').click(); await page.waitForTimeout(1300);
  assert.equal((await state(stage)).stage, 'rest');
  await page.locator('#scan').check(); await page.locator('#loop').check();
  for (let i = 0; i < 2; i++) { await reach('scan'); await reach('ripple'); }
  await page.locator('#loop').uncheck(); await settled(stage);
  await page.locator('#speed').fill('1');
  // Later uploads show the finished picture straight away.
  await page.locator('#intro').uncheck();
  pass('default sequence on the dark ground (#4c4d76 on #18181c, 6px dots): scatter over the whole stage, gather, light line downward, flash, ripple, then the identical still with no draw loop; replay, loop and scan switches work');
  // The sample figure stands in the middle; the top corners hold only background.
  const figure = await ink(stage, .42, .3, .58, .9), corner = await ink(stage, 0, 0, .12, .3);
  assert.ok(figure > .08 && corner < figure / 20, 'subject is dense while its background stays empty: ' + figure.toFixed(3) + ' / ' + corner.toFixed(4));
  await stage.screenshot({ path: path.join(output, 'default-image.png') });
  const filled = await extent(stage);
  assert.ok(filled[1] > .9, 'the subject reaches across the stage height: ' + filled);
  await page.locator('#fit').selectOption('contain');
  const whole = await extent(stage);
  assert.ok(whole[0] < filled[0] * .92, 'the whole-picture option is smaller: ' + whole);
  await page.locator('#fit').selectOption('subject');
  pass('default framing: the subject fills ' + Math.round(filled[1] * 100) + '% of the stage height and ' + Math.round(filled[0] * 100) + '% of its width, the whole picture stays available');
  pass('default picture: the figure is printed densely (' + (figure * 100).toFixed(1) + '% ink) and the background stays blank (' + (corner * 100).toFixed(2) + '%), with no draw loop');

  // A light subject on a dark gradient must come out without touching any control.
  await page.locator('#media-file').setInputFiles(path.join(root, 'assets/images/white-butterfly-blue.jpg'));
  await media('white-butterfly-blue.jpg');
  const butterfly = await state(stage);
  assert.equal(butterfly.separated, true);
  const wing = await ink(stage, .44, .34, .56, .62), sky = await ink(stage, 0, 0, .35, .3);
  assert.ok(wing > .05 && sky < wing / 20, 'light subject on a dark gradient: ' + wing.toFixed(3) + ' / ' + sky.toFixed(4));
  assert.ok((await extent(stage))[1] > .75, 'a small subject is enlarged to the stage');
  await stage.screenshot({ path: path.join(output, 'light-subject-dark-gradient.png') });
  await page.locator('#media-file').setInputFiles(path.join(root, 'assets/images/yellow-lily-sky.jpg'));
  await media('yellow-lily-sky.jpg');
  assert.ok((await state(stage)).inked > 150, 'a subject as light as its sky still prints');
  await stage.screenshot({ path: path.join(output, 'same-lightness-subject.png') });
  await page.locator('#media-file').setInputFiles(path.join(root, 'assets/images/pink-petals-motion-blur.jpg'));
  await media('pink-petals-motion-blur.jpg');
  const bleed = await state(stage);
  assert.equal(bleed.separated, false, 'a full-bleed picture falls back to lightness');
  assert.ok(bleed.inked > 300);
  assert.match(await page.locator('#media-name').textContent(), /按明暗成像/);
  await stage.screenshot({ path: path.join(output, 'full-bleed-fallback.png') });
  pass('swapped pictures: light subject on a dark gradient, a subject as light as its background, and a full-bleed picture all print without adjusting parameters');

  // Transparent artwork uses its own outline.
  const cutout = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(200, 150, 110, 0, 7); g.fill(); return c.toDataURL('image/png').split(',')[1]; });
  await page.locator('#media-file').setInputFiles({ name: 'cutout.png', mimeType: 'image/png', buffer: Buffer.from(cutout, 'base64') });
  await media('cutout.png');
  assert.equal((await state(stage)).masked, true);
  assert.ok(await ink(stage, .45, .4, .55, .6) > .1 && await ink(stage, 0, 0, .1, .1) === 0);
  await stage.screenshot({ path: path.join(output, 'transparent-cutout.png') });
  // A broken file keeps the picture already on screen.
  const beforeBroken = await stage.screenshot();
  await page.locator('#media-file').setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not an image') });
  await page.waitForFunction(() => document.getElementById('media-name').dataset.state === 'error');
  assert.ok(beforeBroken.equals(await stage.screenshot()), 'broken upload leaves the picture untouched');
  await page.locator('#media-file').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  assert.match(await page.locator('#media-name').textContent(), /请选择/);
  pass('transparent PNG prints by its outline; broken and unsupported files report an error and keep the current picture');

  // A real clip: a dark shape and an orange dot crossing a pale gradient.
  const clip = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; document.body.append(c); c.style.cssText = 'position:fixed;left:0;top:0;width:64px;height:36px;opacity:.01;pointer-events:none';
    const g = c.getContext('2d'), recorder = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm' }), chunks = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    const stopped = new Promise(resolve => { recorder.onstop = resolve; });
    recorder.start();
    const started = performance.now();
    await new Promise(resolve => {
      const timer = setInterval(() => {
        const t = (performance.now() - started) / 2400;
        const sky = g.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, '#dfe9f5'); sky.addColorStop(1, '#f4efe6');
        g.fillStyle = sky; g.fillRect(0, 0, 640, 360);
        const x = 90 + 460 * Math.min(1, t), y = 180 + 70 * Math.sin(t * 6.28);
        g.fillStyle = '#1d2b53'; g.beginPath(); g.ellipse(x, y, 74, 48, t * 3, 0, 7); g.fill();
        g.fillStyle = '#e4572e'; g.beginPath(); g.arc(x + 62, y - 34, 26, 0, 7); g.fill();
        if (t >= 1) { clearInterval(timer); resolve(); }
      }, 33);
    });
    recorder.stop(); await stopped; c.remove();
    const bytes = new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer());
    let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary);
  });
  const clipFile = path.join(output, 'moving-shape.webm');
  await fs.writeFile(clipFile, Buffer.from(clip, 'base64'));
  await page.locator('#media-file').setInputFiles(clipFile);
  await media('moving-shape.webm', 'video');
  await page.waitForFunction(() => document.getElementById('media').dataset.motion === 'playing');
  assert.equal(await page.locator('#play').isDisabled(), false);
  assert.match(await page.locator('#state').textContent(), /视频播放中/);
  const playing = await state(stage);
  assert.equal(playing.separated, true);
  const v1 = await stage.screenshot({ path: path.join(output, 'video-a.png') }); await page.waitForTimeout(700);
  const v2 = await stage.screenshot({ path: path.join(output, 'video-b.png') });
  assert.ok(!v1.equals(v2), 'the printed picture follows the video');
  assert.ok((await state(stage)).frames > playing.frames + 10, 'frames keep drawing while the video plays');
  assert.ok((await state(stage)).inked > 100, 'the moving shape is printed');
  await page.locator('#play').uncheck(); await page.waitForTimeout(250);
  assert.equal(await stage.getAttribute('data-motion'), 'idle');
  await still(stage);
  pass('real WebM upload: glyphs follow the moving shape frame by frame, and pausing stops on the current frame with no draw loop');

  // Pointer scatter on the paused frame, then full recovery.
  const rest = await stage.screenshot({ path: path.join(output, 'video-paused.png') });
  const centre = await stage.evaluate(node => {
    const canvas = node.querySelector('canvas'), g = canvas.getContext('2d'), d = g.getImageData(0, 0, canvas.width, canvas.height).data;
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < canvas.height; y += 3) for (let x = 0; x < canvas.width; x += 3) if (d[(y * canvas.width + x) * 4 + 2] > 60) { sx += x; sy += y; n++; }
    return [sx / n / canvas.width, sy / n / canvas.height];
  });
  const sb = await stage.boundingBox();
  for (let i = -4; i <= 4; i++) { await page.mouse.move(sb.x + sb.width * centre[0] + i * 14, sb.y + sb.height * centre[1] + i * 4); await page.waitForTimeout(25); }
  assert.equal(await stage.getAttribute('data-motion'), 'active');
  assert.match(await page.locator('#state').textContent(), /交互中/);
  assert.ok(!rest.equals(await stage.screenshot({ path: path.join(output, 'scatter.png') })), 'glyphs scatter under the pointer');
  await page.mouse.move(5, 5); await page.waitForTimeout(2000);
  assert.equal(await stage.getAttribute('data-motion'), 'idle');
  await still(stage);
  assert.ok(rest.equals(await stage.screenshot()), 'the picture returns exactly to rest');
  await page.locator('#interactive').uncheck();
  for (let i = -3; i <= 3; i++) await page.mouse.move(sb.x + sb.width * centre[0] + i * 14, sb.y + sb.height * centre[1]);
  await page.waitForTimeout(80);
  assert.equal(await stage.getAttribute('data-motion'), 'idle', 'pointer does nothing when interaction is off');
  await page.mouse.move(5, 5); await page.locator('#interactive').check();
  pass('pointer scatter: glyphs break up along the path, settle within two seconds back to the identical frame, and stay still when the option is off');

  // Edited parameters reach every delivery.
  await page.locator('#cell').fill('19'); await page.locator('#gain').fill('2.2'); await page.locator('#zoom').fill('1.4');
  await page.locator('#style').selectOption('ascii'); await page.locator('#characters').fill('@ .#o');
  await page.locator('#ink').fill('#12355b');
  const edited = await stage.evaluate(node => node.libraryComponent.getConfig());
  assert.equal(edited.cell, 19); assert.equal(edited.style, 'ascii'); assert.equal(edited.characters, '@ .#o');
  assert.equal((await state(stage)).levels, 5, 'four printable glyphs ordered by ink plus blank');
  await stage.screenshot({ path: path.join(output, 'edited.png') });
  await page.locator('#code-tab').click();
  await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"cell":19'));
  const codeDocument = await readCodeDocument(page), snippet = codeDocument.code;
  for (const part of ['"cell":19', '"gain":2.2', '"zoom":1.4', '"style":"ascii"', '"ink":"#12355b"', '"video":""', '"source":"data:image/jpeg;base64,', '视频不随代码内嵌']) assert.ok(snippet.includes(part), 'snippet has ' + part);
  assert.ok(!snippet.includes('blob:') && !snippet.includes('class="main-shell"') && !snippet.includes('assets/images'));
  await page.locator('#copy-prompt').click();
  await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(prompt.includes('字符行高 19 px') && prompt.includes('字符浓度 2.2×') && prompt.includes('#12355b') && prompt.includes('素材为视频'));
  const example = path.join(output, 'ascii-media.html'); await writeExample(example, snippet);
  pass('edited parameters reach the code panel, the code document (current video frame embedded, video left for the user to supply) and the prompt');

  await page.locator('#reset').click();
  assert.equal(await page.locator('#code-panel').isVisible(), true, 'reset keeps the code tab');
  await page.waitForFunction(() => { const node = document.getElementById('media'); return node.libraryComponent.getState().media === 'image' && document.getElementById('media-name').textContent.includes('示例图片'); });
  const restored = await stage.evaluate(node => node.libraryComponent.getConfig());
  assert.equal(restored.cell, 6); assert.equal(restored.style, 'dither'); assert.equal(restored.video, ''); assert.equal(restored.ink, '#4c4d76'); assert.equal(restored.gain, 1.5);
  assert.equal(restored.background, '#18181c'); assert.equal(restored.play, true); assert.deepEqual([restored.intro, restored.scan, restored.loop, restored.speed, restored.glow], [true, true, false, 1, '#ffffff']); assert.equal(restored.fit, 'subject'); assert.equal(restored.bgRemoval, .1);
  await page.locator('#preview-tab').click(); await settled(stage);
  await page.waitForFunction(() => document.getElementById('source-code') && true);
  await page.locator('#code-tab').click();
  await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"cell":6,'));
  const defaults = (await readCodeDocument(page)).code;
  assert.ok(defaults.includes('"source":"data:image/jpeg;base64,') && defaults.includes('更换素材') && defaults.includes('"ink":"#4c4d76"') && defaults.includes('"background":"#18181c"') && defaults.includes('background:#18181c') && defaults.includes('"intro":true'));
  // The default document runs on its own, without the website: it plays once and stays still.
  const defaultFile = path.join(output, 'ascii-media-default.html'); await writeExample(defaultFile, defaults);
  const alone = await context.newPage(); observe(alone);
  await alone.goto(pathToFileURL(defaultFile).href);
  await alone.waitForFunction(() => document.querySelector('.library-ascii-media').libraryComponent?.getState().inked > 200);
  assert.equal(await alone.locator('.library-ascii-media').getAttribute('data-motion'), 'playing');
  await settled(alone.locator('.library-ascii-media')); await alone.mouse.move(0, 0);
  const a1 = await alone.locator('.library-ascii-media').screenshot({ path: path.join(output, 'export-default.png') }); await alone.waitForTimeout(600);
  assert.ok(a1.equals(await alone.locator('.library-ascii-media').screenshot()), 'the exported default stays still');
  await alone.close(); await page.bringToFront();
  await page.locator('#preview-tab').click();
  pass('reset restores the sample picture and default parameters, removes the video and keeps the selected tab; the default export embeds the sample picture and plays once offline');

  // Offline example and reuse.
  const offline = await context.newPage(); observe(offline);
  await offline.goto(pathToFileURL(example).href);
  const exported = offline.locator('.library-ascii-media');
  await offline.waitForFunction(() => document.querySelector('.library-ascii-media').libraryComponent?.getState().inked > 20);
  const exportedConfig = await exported.evaluate(node => node.libraryComponent.getConfig());
  assert.equal(exportedConfig.cell, 19); assert.equal(exportedConfig.style, 'ascii'); assert.equal(exportedConfig.ink, '#12355b'); assert.equal(exportedConfig.play, false);
  assert.equal((await exported.evaluate(node => node.libraryComponent.getState())).media, 'image');
  const eb = await exported.boundingBox();
  for (let i = 0; i <= 6; i++) { await offline.mouse.move(eb.x + eb.width * (.3 + i * .06), eb.y + eb.height * .5); await offline.waitForTimeout(25); }
  assert.equal(await exported.getAttribute('data-motion'), 'active');
  await exported.screenshot({ path: path.join(output, 'export-scatter.png') });
  await offline.mouse.move(0, 0); await offline.waitForTimeout(2000);
  assert.equal(await exported.getAttribute('data-motion'), 'idle');
  // Supplying the video the document left out brings the exported instance to life.
  const played = await exported.evaluate(async (node, bytes) => {
    const blob = new Blob([Uint8Array.from(atob(bytes), ch => ch.charCodeAt(0))], { type: 'video/webm' });
    await node.libraryComponent.update({ video: URL.createObjectURL(blob) });
    const paused = node.libraryComponent.getState().motion;
    node.libraryComponent.play(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    if (paused !== 'idle') throw new Error('the exported pause setting was not kept');
    return node.libraryComponent.getState();
  }, clip);
  assert.equal(played.media, 'video'); assert.equal(played.motion, 'playing');
  await offline.close(); await page.bringToFront();
  pass('document code runs offline with the edited parameters and embedded frame, answers a real pointer, keeps the exported pause setting and plays a supplied video on play(true)');

  await page.evaluate(snippet => {
    const fragment = new DOMParser().parseFromString(snippet, 'text/html');
    const host = document.createElement('section'); host.id = 'media-integration'; host.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:1000px;margin:24px auto';
    const markup = fragment.querySelector('.library-ascii-media').outerHTML;
    host.innerHTML = markup + markup; document.querySelector('main').append(host);
    document.head.append(fragment.querySelector('style').cloneNode(true));
    (0, eval)(fragment.querySelector('script').textContent);
  }, snippet);
  const pair = page.locator('#media-integration .library-ascii-media');
  await pair.first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll('#media-integration .library-ascii-media')].every(node => node.libraryComponent?.getState().inked > 20));
  const pb = await pair.first().boundingBox();
  for (let i = 0; i <= 5; i++) { await page.mouse.move(pb.x + pb.width * (.3 + i * .07), pb.y + pb.height * .5); await page.waitForTimeout(25); }
  assert.equal(await pair.first().getAttribute('data-motion'), 'active');
  assert.equal(await pair.nth(1).getAttribute('data-motion'), 'idle');
  await pair.first().evaluate(node => { window.deadApi = node.libraryComponent; node.libraryComponent.destroy(); });
  assert.equal(await pair.first().getAttribute('data-motion'), 'destroyed');
  const dead = await page.evaluate(() => window.deadApi.getState().frames);
  for (let i = 0; i <= 5; i++) await page.mouse.move(pb.x + pb.width * (.7 - i * .07), pb.y + pb.height * .5);
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.deadApi.getState().frames), dead, 'a destroyed instance stops drawing');
  await page.evaluate(() => { document.querySelectorAll('#media-integration .library-ascii-media').forEach(node => node.libraryComponent?.destroy()); document.getElementById('media-integration').remove(); });
  pass('copied component integrates twice in an existing page; instances run independently and destroy stops drawing');

  // Reduced motion: no playback, calmer scatter.
  await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
  await page.waitForFunction(() => document.getElementById('media').libraryComponent.getState().inked > 200);
  assert.equal(await stage.getAttribute('data-motion'), 'idle', 'the sample picture rests when reduced');
  await still(stage);
  await page.locator('#media-file').setInputFiles(clipFile);
  await media('moving-shape.webm', 'video');
  await page.waitForTimeout(500);
  assert.equal(await stage.getAttribute('data-motion'), 'idle', 'no playback when reduced');
  assert.ok((await state(stage)).inked > 50, 'the first frame is still printed');
  await still(stage);
  const rb = await stage.boundingBox();
  for (let i = 0; i <= 6; i++) { await page.mouse.move(rb.x + rb.width * (.2 + i * .05), rb.y + rb.height * .5); await page.waitForTimeout(20); }
  assert.equal(await stage.getAttribute('data-motion'), 'active');
  await page.mouse.move(5, 5); await page.waitForTimeout(900);
  assert.equal(await stage.getAttribute('data-motion'), 'idle');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => document.getElementById('media').dataset.motion === 'playing');
  pass('reduced motion: the sample picture stays still, the video rests on its first frame and the scatter settles faster; playback resumes when the setting is lifted');

  // Narrow layout and touch.
  await page.reload(); await page.locator('body[data-library-ready="true"]').waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { scrollTo(0, 0); return document.fonts.ready; }); await page.waitForTimeout(600);
  await page.waitForFunction(() => document.getElementById('media').libraryComponent.getState().inked > 50);
  await settled(stage);
  await page.screenshot({ path: path.join(output, 'mobile.png'), fullPage: true });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await stage.scrollIntoViewIfNeeded();
  const mb = await stage.boundingBox();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: mb.x + mb.width * .3, y: mb.y + mb.height * .5 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: mb.x + mb.width * .6, y: mb.y + mb.height * .5 }] });
  await page.waitForTimeout(80); assert.equal(await stage.getAttribute('data-motion'), 'active');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(2000); assert.equal(await stage.getAttribute('data-motion'), 'idle');
  pass('390px layout has no horizontal overflow; a touch drag scatters glyphs and settles after release');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(output, 'studio.png'), fullPage: true });
  assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
  pass('no console errors or failed requests');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  await fs.mkdir(output, { recursive: true }); await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});
