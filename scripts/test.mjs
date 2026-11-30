import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { renderTestPages } from './render-test-pages.mjs';

await renderTestPages();
const tests = fs.readdirSync(new URL('.', import.meta.url)).filter(file => /\.test\.(?:cjs|mjs)$/.test(file) && file !== 'vue-browser.test.cjs');
const result = spawnSync(process.execPath, ['--test', ...tests.map(file => 'scripts/' + file)], {
  stdio: 'inherit', env: { ...process.env, LIBRARY_RENDERED_PAGES: '1' }
});
process.exitCode = result.status ?? 1;
