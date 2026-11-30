import { createServer } from 'vite';
import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { projectEntries } from './project-entries.mjs';

// Legacy runtime tests read actual rendered Vue controls, rather than a second
// hand-maintained HTML fixture. This also compiles every studio in the test suite.
export async function renderTestPages() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { createSSRApp, markRaw } = await import('vue');
    const { renderToString } = await import('vue/server-renderer');
    const { default: SiteApp } = await server.ssrLoadModule('/src/SiteApp.vue');
    const { createSite } = await server.ssrLoadModule('/src/site-context.js');
    const pages = {};
    for (const entry of projectEntries(root).slice(2)) {
      const { default: page } = await server.ssrLoadModule('/' + entry.replace(/index\.html$/, 'Studio.vue'));
      pages[entry] = await renderToString(createSSRApp(SiteApp, { page: markRaw(page), site: createSite(new URL('http://library.test/31Library/'), entry) }));
    }
    await fs.mkdir(new URL('../.cache/', import.meta.url), { recursive: true });
    await fs.writeFile(new URL('../.cache/test-pages.json', import.meta.url), JSON.stringify(pages));
    console.log(`Rendered ${Object.keys(pages).length} Vue studio templates for runtime tests.`);
  } finally { await server.close(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await renderTestPages();
