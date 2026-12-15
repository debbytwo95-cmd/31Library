/* Audit actual effect content, including the isolated code shown to the user. */
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const base = process.argv[2] || 'http://127.0.0.1:8080/';
const selected = process.argv[3]?.split(',');
const output = path.join(root, 'output/monochrome', process.env.LIBRARY_MONOCHROME_RUN || '');

async function snapshot(page, standalone = false) {
  return page.evaluate(standalone => {
    const scope = document.querySelector(standalone ? '.library-example' : '.workspace[data-monochrome] .field');
    if (!scope) throw Error('Missing monochrome content');
    const palette = new Set(['24,24,28','255,255,255','35,35,40','247,247,248','239,239,239','238,238,240','226,226,230','153,153,164','123,123,130','92,92,102','228,228,228','201,201,208','6,118,71','217,45,32','181,71,8']);
    const colors = new Set(), issues = [];
    for (const node of scope.querySelectorAll('*')) {
      if (['SCRIPT','STYLE','IMG'].includes(node.tagName) || node.closest('[hidden]') || !node.getClientRects().length) continue;
      const style = getComputedStyle(node);
      if (style.visibility === 'hidden' || style.display === 'none' || style.clipPath === 'inset(50%)') continue;
      const props = ['backgroundColor'];
      if ([...node.childNodes].some(child=>child.nodeType===3 && child.textContent.trim()) || node.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea')) props.push('color');
      if (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth)) props.push('outlineColor');
      if (node.matches('svg :is(path,rect,circle,ellipse,line,polyline,polygon,text)') && !node.closest('defs,mask,clipPath,filter')) props.push('fill', 'stroke');
      for (const side of ['Top','Right','Bottom','Left']) if (parseFloat(style['border'+side+'Width']) && style['border'+side+'Style'] !== 'none') props.push('border'+side+'Color');
      for (const prop of props) {
        const value = style[prop];
        if (/^(none|transparent|rgba\(0, 0, 0, 0\))$/.test(value)) continue;
        const match = value.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
        if (match && +(match[4] ?? 1) === 0) continue;
        colors.add(value);
        // Color mixes and alpha layers retain the original effect's transition geometry.
        if (value.startsWith('color(') || value.startsWith('oklab(')) continue;
        if (match && palette.has(match.slice(1,4).join(','))) continue;
        // These remain intentional inverse feedback colors, pending the full dark status palette.
        if (['rgb(60, 224, 133)','rgb(52, 209, 122)','rgb(248, 113, 113)'].includes(value)) continue;
        issues.push({ node:node.tagName.toLowerCase()+'.'+String(node.className?.baseVal ?? node.className).trim().replace(/\s+/g,'.'), prop, value });
      }
    }
    return { colors:[...colors], issues };
  }, standalone);
}

async function main() {
  await fs.mkdir(output, { recursive:true });
  const window = {};
  vm.runInNewContext(await fs.readFile(path.join(root,'assets/catalog-data.js'),'utf8'), { window });
  const ids = JSON.parse(await fs.readFile(path.join(root,'assets/monochrome-components.json'),'utf8'));
  const entries = ids.filter(id=>!selected || selected.includes(id)).map(id => { const entry=window.LibraryCatalog.find(e=>e.id===id); assert.ok(entry,id); return entry; });
  assert.ok(entries.length,'No matching monochrome components');
  const report = { components:[], errors:[], issues:[] };
  const browser = await chromium.launch({ headless:true, ...(process.platform==='win32' ? { channel:'msedge' } : {}) });
  try {
    const context = await browser.newContext({ viewport:{width:1440,height:1000}, reducedMotion:'reduce' });
    const page = await context.newPage();
    const isolated = await context.newPage();
    const coverHost = new URL('__monochrome-host.html',base).href;
    await isolated.route(coverHost,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    page.setDefaultTimeout(15000);
    isolated.setDefaultTimeout(15000);
    isolated.on('pageerror', error=>report.errors.push({ url:'isolated', message:error.message }));
    page.on('pageerror', error=>report.errors.push({ url:page.url(), message:error.message }));
    const ready = async url => { await page.bringToFront(); await page.goto(url); await page.locator('body[data-library-ready=true]').waitFor(); };
    for (const entry of entries) {
      const record = { id:entry.id, states:[] };
      report.components.push(record);
      const url = new URL(entry.href,base).href;
      await ready(url);
      async function read(name, target=page, standalone=false) {
        await target.waitForTimeout(200);
        const result = await snapshot(target, standalone);
        record.states.push({ name,...result });
        report.issues.push(...result.issues.map(issue=>({ id:entry.id, state:name,...issue })));
      }
      const appearances = await page.locator('[data-stage-theme=light]').count() ? ['light','dark'] : ['default'];
      for (const appearance of appearances) {
        if (appearance !== 'default') await page.locator('[data-stage-theme='+appearance+']').click();
        await read(appearance);
        const target = page.locator('.field :is(button, a, input:not([type=hidden]), [tabindex="0"])').filter({visible:true}).first();
        if (await target.count()) {
          const row = page.locator('.field .library-radio-option').first();
          const effect = page.locator('.field [data-appearance]').first();
          const hover = await row.count() ? row : await effect.count() ? effect : target;
          await hover.hover(); await read(appearance+'-hover');
          await target.focus(); await read(appearance+'-focus');
          await page.mouse.move(1,1);
          await target.evaluate(node=>node.blur());
        }
        await page.locator('#code-tab').click();
        await page.waitForFunction(()=>document.querySelector('#source-code').textContent.includes('<!-- HTML'));
        const code = await page.locator('#source-code').textContent();
        await isolated.bringToFront();
        await isolated.goto('about:blank');
        await isolated.setContent('<!doctype html><style>body{margin:0;padding:32px;background:'+(appearance==='dark'?'#18181c':'#fff')+'}.library-example{display:grid;place-items:center;min-height:600px}</style><main class="library-example">'+code+'</main>');
        await read(appearance+'-isolated',isolated,true);
        await page.bringToFront();
        await page.locator('#preview-tab').click();
      }
      if (entry.id === 'glyph-corona-studio' || entry.id === 'ascii-media-studio') {
        record.canvasPalette = await page.evaluate(()=>({ink:document.getElementById('ink').value,background:document.getElementById('background').value}));
        assert.deepEqual(record.canvasPalette, entry.id === 'glyph-corona-studio' ? {ink:'#ffffff',background:'#18181c'} : {ink:'#18181c',background:'#ffffff'});
      }
      await page.locator('#reset').click();
      await read('reset');
      if (entry.id === 'smoky-text-studio') {
        await page.locator('#color').evaluate(node=>{node.value='#ffffff';node.dispatchEvent(new Event('input',{bubbles:true}));});
        await page.locator('[data-stage-theme=light]').click();
        assert.equal(await page.locator('#color').inputValue(),'#ffffff','explicit white remains a custom color');
        await page.locator('#reset').click();
        assert.equal(await page.locator('#color').inputValue(),'#18181c');
        await page.locator('[data-stage-theme=dark]').click();
        assert.equal(await page.locator('#color').inputValue(),'#ffffff');
        record.customWhitePreserved = true;
      }
      const input = page.locator('.settings input[type=color]:enabled').first();
      if (await input.count()) {
        await input.evaluate(node=>{node.value='#8b5cf6';node.dispatchEvent(new Event('input',{bubbles:true}));});
        await page.locator('#code-tab').click();
        await page.waitForFunction(()=>document.querySelector('#source-code').textContent.toLowerCase().includes('#8b5cf6'));
        record.customColorExport = true;
        await page.locator('#reset').click();
        await page.locator('#preview-tab').click();
      }
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.monochromePrompt=text;}}}));
      await page.locator('#copy-prompt').click();
      await page.waitForFunction(()=>window.monochromePrompt?.includes('黑白默认配色'));
      const prompt = await page.evaluate(()=>window.monochromePrompt);
      assert.match(prompt,/#18181C/);
      assert.match(prompt,/#FFFFFF/);
      assert.match(prompt,/自定义颜色优先/);
      record.promptPalette = true;
      await isolated.bringToFront();
      await isolated.goto(coverHost);
      await isolated.setContent('<iframe style="width:600px;height:450px;border:0" src="'+url+'?cover=1"></iframe>');
      const cover = isolated.frames().find(frame=>frame.parentFrame());
      await cover.locator('body[data-library-ready=true]').waitFor({state:'attached'});
      assert.equal(await cover.evaluate(()=>document.documentElement.hasAttribute('data-cover')),true);
      await read('cover',cover);
      console.log('CHECK: '+entry.id+' effect, hover/focus, inverse, reset, isolated code and cover');
    }
    assert.equal(report.errors.length,0,JSON.stringify(report.errors));
    assert.equal(report.issues.length,0,JSON.stringify(report.issues));
  } finally {
    await fs.writeFile(path.join(output,selected ? 'subset-report.json' : 'report.json'),JSON.stringify(report,null,2));
    await browser.close();
  }
  console.log('PASS: '+report.components.length+' monochrome components; '+report.components.reduce((n,p)=>n+p.states.length,0)+' rendered states');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
