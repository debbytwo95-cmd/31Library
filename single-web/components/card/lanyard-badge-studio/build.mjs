import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
// Bundle three.js and the effect into one classic script exposing window.LibraryLanyardBadge.
await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['effect.js'], bundle: true, format: 'iife', target: ['es2022'],
  outfile: 'dist/lanyard-badge.js', minify: true, legalComments: 'inline',
  banner: { js: '/* Lanyard Badge · 31Library — bundles three.js 0.187.0 (MIT, see LICENSE.three.txt). */' }
});
console.log('Built dist/lanyard-badge.js with local three.js.');
