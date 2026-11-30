const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
let pages;
module.exports = function readTestPage(filename) {
  if (!pages) {
    const root = path.resolve(__dirname, '..');
    if (!process.env.LIBRARY_RENDERED_PAGES) execFileSync(process.execPath, [path.join(__dirname, 'render-test-pages.mjs')], { cwd: root, stdio: 'pipe' });
    pages = JSON.parse(fs.readFileSync(path.join(root, '.cache/test-pages.json'), 'utf8'));
  }
  const key = filename.replaceAll('\\', '/').replace(/^\.\//, '');
  if (!pages[key]) throw new Error('No rendered Vue test page: ' + filename);
  return pages[key];
};
