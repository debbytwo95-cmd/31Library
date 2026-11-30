import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
const license = await readFile(new URL('LICENSE.reactdrops.txt', import.meta.url), 'utf8');
const notice = '/*!\n' + license.replace(/\*\//g, '* /') + '\n*/';
await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['effect.tsx'], bundle: true, format: 'iife', target: ['es2022'],
  outfile: 'dist/fan-gallery.js', minify: true, legalComments: 'inline',
  banner: { js: notice, css: notice },
  define: { 'process.env.NODE_ENV': '"production"' },
});
console.log('Built ReactDrops Fan Gallery with local React.');
