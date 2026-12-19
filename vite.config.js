import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectEntries } from './scripts/project-entries.mjs';
import { fileClipboardPlugin } from './scripts/file-clipboard.mjs';
import { deliverySourceMiddleware } from './scripts/delivery-source.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = projectEntries(root);

// Delivery reads the original effect sources, fonts and licenses at runtime.
// Keep their paths stable alongside Vite's compiled Vue application.
function deliveryResources() {
  let outDir;
  let building = false;
  return {
    name: 'library-delivery-resources',
    handleHotUpdate({ file, server }) {
      // Native controllers own their DOM. Reload to release their listeners,
      // observers and WebGL contexts before remounting a changed Vue template.
      if (file.endsWith('.vue') || /[/\\](?:single-web|assets)[/\\].*\.js$/.test(file)) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
    configureServer(server) {
      // Runs before Vite's transforms: delivery receives sources, not compiled modules.
      server.middlewares.use(deliverySourceMiddleware({ root }));
    },
    configResolved(config) {
      building = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      if (!building) return;
      const entries = new Set(pages);
      const excluded = new Set(['node_modules', 'verification', '.git']);
      for (const directory of ['assets', 'single-web']) {
        await fs.cp(path.join(root, directory), path.join(outDir, directory), {
          recursive: true,
          filter(source) {
            const relative = path.relative(root, source).replaceAll('\\', '/');
            return !relative.split('/').some(part => excluded.has(part))
              && !entries.has(relative) && !relative.endsWith('.vue');
          }
        });
      }
      await fs.writeFile(path.join(outDir, '.nojekyll'), '');
    }
  };
}

export default defineConfig({
  base: './',
  // A missing cover must never render the catalog and recursively create more iframes.
  appType: 'mpa',
  // The Vue shell and unbundled controllers must change cache keys together.
  define: { __LIBRARY_BUILD_VERSION__: JSON.stringify(Date.now().toString(36)) },
  plugins: [vue({ template: { transformAssetUrls: false } }), deliveryResources(), fileClipboardPlugin()],
  publicDir: false,
  server: { host: '127.0.0.1', port: 8080, strictPort: true },
  preview: { host: '127.0.0.1', port: 8181, strictPort: true },
  build: {
    outDir: 'dist',
    // Each existing URL is a real HTML entry: no server-side SPA fallback needed.
    rolldownOptions: { input: pages.map(page => path.join(root, page)) }
  }
});
