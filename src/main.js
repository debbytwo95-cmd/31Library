import { createApp, markRaw } from 'vue';
import SiteApp from './SiteApp.vue';
import { createSite } from './site-context.js';
import '../assets/catalog-data.js';
import '../assets/catalog-categories.js';

const pages = import.meta.glob('../single-web/**/Studio.vue');
const entry = document.body.dataset.page;
const root = new URL(document.body.dataset.root, location.href);
const catalog = entry === 'catalog';
const requested = new URLSearchParams(location.search).get('section');
const section = ['components', 'blocks', 'websites', 'lab'].includes(requested) ? requested : 'components';

async function mount() {
  const loadPage = catalog ? () => import('./pages/CatalogPage.vue') : pages['../' + entry.replace(/index\.html$/, 'Studio.vue')];
  if (!loadPage) throw new Error('Unknown library page: ' + entry);
  const { default: page } = await loadPage();
  const app = createApp(SiteApp, { page: markRaw(page), site: createSite(root, entry, section), catalog });
  app.config.errorHandler = error => {
    console.error(error);
    document.body.dataset.libraryError = error.message;
    const alert = document.createElement('p');
    alert.setAttribute('role', 'alert');
    alert.textContent = '页面初始化失败，请刷新后重试。';
    document.body.append(alert);
  };
  // Fragment roots preserve the existing body > header/main/footer layout and cover rules.
  app.mount(document.body);
}
mount().catch(error => {
  console.error(error);
  const alert = document.createElement('p');
  alert.setAttribute('role', 'alert');
  alert.textContent = '页面加载失败，请刷新后重试。';
  document.body.append(alert);
});
