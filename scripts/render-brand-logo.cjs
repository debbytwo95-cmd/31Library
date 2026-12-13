/* Rasterize the supplied SVG for Canvas/WebGL masks: its foreignObject gradient
   displays in <img>, but makes Canvas pixel reads fail with a security error. */
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const svg = await fs.readFile(path.join(root, 'assets/icons/31logo.svg'), 'utf8');
  const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 1 });
    await page.setContent('<style>html,body{margin:0;background:transparent}svg{display:block}</style>' + svg);
    await page.locator('svg').screenshot({ path: path.join(root, 'assets/icons/31logo.png'), omitBackground: true });
    console.log('Rendered assets/icons/31logo.png from the unchanged 31logo.svg.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
