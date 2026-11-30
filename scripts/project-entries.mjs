import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export function projectEntries(root) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/catalog-data.js'), 'utf8'), { window });
  return ['index.html', 'single-web/components/index.html', ...window.LibraryCatalog.map(item => item.href.replace(/^\.\//, ''))];
}
