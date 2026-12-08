const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

module.exports = async function readCodeDocument(page) {
  let markdown, filename;
  if (await page.locator('meta[name="library-file-clipboard"]').count()) {
    const event = page.waitForResponse(response => response.url().endsWith('/__31library/file-clipboard') && response.request().method() === 'POST');
    await page.locator('#copy-code').click();
    const response = await event;
    assert.equal(response.status(), 200, 'code document file copy succeeds');
    assert.equal((await response.json()).copied, true);
    const document = response.request().postDataJSON();
    markdown = document.content; filename = document.filename;
  } else {
    const event = page.waitForEvent('download');
    await page.locator('#copy-code').click();
    const download = await event;
    assert.equal(await download.failure(), null, 'code document download succeeds');
    filename = download.suggestedFilename();
    markdown = await fs.readFile(await download.path(), 'utf8');
  }
  assert.match(filename, /-component\.md$/);
  const block = markdown.match(/^(`{3,})html\n([\s\S]*?)\n\1(?=\n|$)/m);
  assert.ok(block, 'Markdown contains the complete HTML/CSS/JavaScript snippet');
  return { code: block[2], markdown, filename };
};
