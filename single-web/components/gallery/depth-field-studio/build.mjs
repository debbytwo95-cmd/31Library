import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['effect.tsx'], bundle: true, format: 'iife', target: ['es2022'],
  outfile: 'dist/depth-field.js', minify: true, legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
});
console.log('Built the original ReactDrops DOM renderer with local React.');
