/* Windows integration: the system clipboard needs a native browser, since headless Chromium isolates its clipboard. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  if (process.platform !== 'win32') { console.log('SKIP: Windows file clipboard'); return; }
  const { preview, createServer } = await import('vite');
  const server = await preview({ base: '/31Library/', preview: { host: '127.0.0.1', port: 0, open: false } });
  const browser = await chromium.launch({ channel: 'msedge', headless: false, args: ['--start-minimized', '--window-position=-32000,-32000'] });
  try {
    const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
    const errors = [], downloads = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('download', download => downloads.push(download.suggestedFilename()));
    await page.goto(origin + '/31Library/single-web/components/button/download-button-studio/index.html');
    await page.locator('body[data-library-ready="true"]').waitFor();
    const button = page.locator('#copy-code');
    assert.equal(await button.textContent(), '复制代码文档');
    await page.locator('#label').fill('Clipboard document');
    await page.locator('#label').dispatchEvent('input');
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('Clipboard document'));
    const source = await page.locator('#source-code').textContent();
    const written = page.waitForResponse(response => response.url().endsWith('/__31library/file-clipboard') && response.request().method() === 'POST');
    await button.click();
    assert.equal((await written).status(), 200);
    await page.locator('.delivery-status').filter({ hasText: '已复制文档文件' }).waitFor();
    await fs.mkdir('output/file-clipboard', { recursive: true });
    await page.screenshot({ path: 'output/file-clipboard/copied-document.png', fullPage: true });
    // A receiving client's paste handler sees a File, with no inline text and no browser download.
    const receiving = await browser.newPage();
    await receiving.setContent('<textarea aria-label="Attachment paste test"></textarea>');
    await receiving.evaluate(() => document.addEventListener('paste', async event => {
      event.preventDefault();
      window.received = { text: event.clipboardData.getData('text/plain'), types: [...event.clipboardData.types], files: await Promise.all([...event.clipboardData.files].map(async file => ({ name: file.name, type: file.type, content: await file.text() }))) };
    }));
    await receiving.locator('textarea').focus();
    await receiving.keyboard.press('Control+V');
    await receiving.waitForFunction(() => window.received?.files.length === 1);
    const pasted = await receiving.evaluate(() => window.received);
    assert.equal(pasted.text, '');
    assert.deepEqual(pasted.types, ['Files']);
    assert.equal(pasted.files[0].name, 'download-button-component.md');
    assert.equal(pasted.files[0].type, 'text/markdown');
    assert.ok(pasted.files[0].content.includes(source), 'full current code survives native file copy/paste');
    assert.ok(pasted.files[0].content.includes('Clipboard document'));
    assert.equal(downloads.length, 0);
    assert.deepEqual(errors, []);
    // Simulated clipboard contention must be recoverable and must not download or paste raw code.
    await page.route('**/__31library/file-clipboard', route => route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"Clipboard locked"}' }));
    await button.click();
    await page.locator('.delivery-status[data-state="danger"]').waitFor();
    assert.equal(await button.isEnabled(), true);
    assert.equal(downloads.length, 0);
    await page.unroute('**/__31library/file-clipboard');
    await button.click();
    await page.locator('.delivery-status[data-state="success"]').waitFor();
    console.log('PASS: local preview copies a complete Markdown File; Ctrl+V receives an attachment, no inline text or download; failures retry honestly.');
    // The normal development entry also supplies the local capability marker.
    const dev = await createServer({ server: { host: '127.0.0.1', port: 0, open: false } });
    try {
      await dev.listen();
      const devOrigin = 'http://127.0.0.1:' + dev.httpServer.address().port;
      await page.goto(devOrigin + '/single-web/components/button/download-button-studio/index.html');
      await page.locator('body[data-library-ready="true"]').waitFor();
      assert.equal(await page.locator('#copy-code').textContent(), '复制代码文档');
      await page.locator('#copy-code').click();
      await page.locator('.delivery-status[data-state="success"]').waitFor();
      console.log('PASS: npm run dev exposes the same file-copy action.');
    } finally { await dev.close(); }
    await fs.writeFile(path.join('output/file-clipboard', 'report.json'), JSON.stringify({ filename: pasted.files[0].name, bytes: Buffer.byteLength(pasted.files[0].content), clipboardTypes: pasted.types, inlineText: pasted.text, downloads, errors }, null, 2));
  } finally { await browser.close(); await new Promise(resolve => server.httpServer.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
