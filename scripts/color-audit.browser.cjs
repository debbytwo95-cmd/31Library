const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'output/color-audit');
const base = process.argv[2] || 'http://127.0.0.1:8080/';

async function main() {
  await fs.mkdir(output, { recursive: true });
  const window = {};
  vm.runInNewContext(await fs.readFile(path.join(root, 'assets/catalog-data.js'), 'utf8'), { window });
  const entries = ['index.html', 'single-web/components/index.html', ...window.LibraryCatalog.map(item => item.href.replace(/^\.\//, ''))];
  const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  const report = { base, pages: [], errors: [], failures: [] };
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => report.errors.push({ url: page.url(), error: error.message }));
    async function inspect() {
      return page.evaluate(() => {
        const allowed = new Set(['#ffffff','#f7f7f8','#efefef','#eeeef0','#e2e2e6','#9999a4','#7b7b82','#5c5c66','#18181c','#232328','#e4e4e4','#c9c9d0','#d92d20','#fef3f2','#067647','#ecfdf3','#b54708','#fffaeb']);
        const hex = value => {
          const m = value.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
          return m ? '#' + m.slice(1).map(v => (+v).toString(16).padStart(2, '0')).join('') : value;
        };
        const issues = [];
        let checked = 0;
        for (const el of document.querySelectorAll('body, .library-header *, .library-footer *, .main-shell *, .catalog-sidebar *, .catalog-content > :not(.catalog-grid), .catalog-content > :not(.catalog-grid) *, .library-property-picker *')) {
          if ((el.closest('.stage') && !el.closest('.stage-themes, .stage-fullscreen')) || el.closest('.card, [hidden], dialog:not([open]), .cp-area, .cp-slider, .cp-chip, .cp-sample, .cp-swatch, .cp-morph') || ['SCRIPT','STYLE','SVG','PATH','IMG','OPTION'].includes(el.tagName)) continue;
          const s = getComputedStyle(el);
          if (s.display === 'none' || s.visibility === 'hidden' || !el.getClientRects().length) continue;
          checked++;
          const props = ['backgroundColor'];
          if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || el.matches('input:not([type=range]):not([type=checkbox]),select,textarea')) props.push('color');
          for (const side of ['Top','Right','Bottom','Left']) if (parseFloat(s['border'+side+'Width']) > 0 && s['border'+side+'Style'] !== 'none') props.push('border'+side+'Color');
          for (const prop of props) {
            if (el.matches('.library-property-color-trigger, input[type=color], .swatch')) continue;
            const value = hex(s[prop]);
            if (value === 'rgba(0, 0, 0, 0)' || allowed.has(value)) continue;
            issues.push({ node: el.tagName.toLowerCase() + (el.id ? '#'+el.id : '') + (el.className ? '.' + String(el.className).trim().replace(/\s+/g,'.') : ''), prop, value, text: el.textContent.trim().slice(0,65) });
          }
        }
        const semanticFailures = [];
        function expect(selector, prop, token, pseudo) {
          for (const el of document.querySelectorAll(selector)) {
            if (!el.getClientRects().length || el.closest('[hidden]')) continue;
            const expected = document.createElement('span');
            expected.style.color = `var(${token})`;
            document.body.append(expected);
            const value = getComputedStyle(expected).color;
            expected.remove();
            const actual = getComputedStyle(el, pseudo)[prop];
            if (actual !== value) semanticFailures.push({ selector, prop, pseudo, actual, expected: value, token });
          }
        }
        expect('.library-header, .library-footer', 'backgroundColor', '--library-bg-page');
        expect('.demo-column, .settings', 'backgroundColor', '--library-bg-surface');
        expect('.code-panel', 'backgroundColor', '--library-bg-inverse');
        expect('.code-panel', 'color', '--library-text-on-inverse');
        expect('.stage-themes, .stage-fullscreen', 'backgroundColor', '--library-bg-subtle');
        expect('.stage-themes button.selected', 'backgroundColor', '--library-bg-page');
        expect('.stage-themes button.selected', 'color', '--library-text-primary');
        expect('.stage-themes button:not(.selected)', 'color', '--library-text-tertiary');
        expect('.library-property input[type=checkbox]:checked', 'backgroundColor', '--library-bg-inverse');
        expect('.library-property input[type=checkbox]', 'backgroundColor', '--library-bg-page', '::after');
        expect('.library-property-picker .cp-panel', 'backgroundColor', '--library-bg-page');
        expect('.library-property-picker .cp-panel', 'borderTopColor', '--library-border-default');
        expect('.library-property-picker .cp-hex', 'color', '--library-text-primary');
        expect('.library-property-picker .cp-input', 'color', '--library-text-primary');
        expect('.library-property-picker :focus-visible', 'outlineColor', '--library-focus-ring');
        const read = el => el ? { bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color } : null;
        const chrome = () => ({ panel: read(document.querySelector('.settings')), switch: read(document.querySelector('.stage-themes')), selected: read(document.querySelector('.stage-themes button.selected')), fullscreen: read(document.querySelector('.stage-fullscreen')) });
        return { checked, issues, semanticFailures, chrome: chrome() };
      });
    }
    for (const entry of entries) {
      await page.goto(new URL(entry, base).href);
      await page.locator('body[data-library-ready=true]').waitFor();
      const result = await inspect();
      const states = [];
      async function state(name) {
        await page.waitForTimeout(220);
        const result = await inspect();
        states.push({ name, ...result });
      }
      const dark = page.locator('.stage-themes button[data-stage-theme=dark]');
      if (await dark.count()) {
        await dark.click();
        await state('dark-preview');
        await page.locator('.stage-themes button[data-stage-theme=light]').click();
        await state('light-preview');
      }
      if (await page.locator('#code-tab').count()) {
        await page.locator('#code-tab').click();
        await state('code');
        await page.locator('#preview-tab').click();
      }
      const color = page.locator('.library-property-color-trigger:enabled');
      if (await color.count()) {
        await color.first().click();
        await state('color-panel');
        await page.keyboard.press('Escape');
      }
      report.pages.push({ entry, ...result, states });
      for (const [name, snapshot] of [['default', result], ...states.map(s => [s.name, s])]) {
        for (const failure of snapshot.semanticFailures) report.failures.push({ entry, state: name, ...failure });
      }
      console.log(entry + ': ' + result.checked + ' nodes, ' + result.issues.length + ' deviations');
    }
    await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
    const groups = {};
    for (const page of report.pages) for (const issue of [page, ...page.states].flatMap(s => s.issues)) {
      const key = issue.node+' '+issue.prop+' '+issue.value;
      (groups[key] ||= new Set()).add(page.entry);
    }
    await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify(Object.entries(groups).map(([issue, pages]) => ({ issue, count: pages.size, pages: [...pages] })), null, 2));
    console.log(JSON.stringify({ pages: report.pages.length, nodes: report.pages.reduce((n,p)=>n+p.checked,0), issueGroups: Object.keys(groups).length, semanticFailures: report.failures.length, errors: report.errors }, null, 2));
    if (Object.keys(groups).length || report.errors.length || report.failures.length) process.exitCode = 1;
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
