import { inject } from 'vue';

export const siteKey = Symbol('31library-site');
export function useSite() {
  const site = inject(siteKey);
  if (!site) throw new Error('A library page must be mounted inside SiteApp.');
  return site;
}

export function createSite(root, entry, initialSection = 'components') {
  const category = entry.startsWith('single-web/components/') ? entry.split('/')[2] : null;
  const section = entry.includes('/motion-lab/') ? 'lab' : initialSection;
  const href = relative => new URL(relative, root).href;
  const sectionHref = (name, restore = false) => {
    const url = new URL(name === 'components' ? 'single-web/components/index.html' : 'index.html', root);
    url.searchParams.set('section', name);
    if (name === 'components' && category) url.searchParams.set('category', category);
    if (restore && typeof sessionStorage !== 'undefined') {
      try {
        const saved = JSON.parse(sessionStorage.getItem('31library:catalog:' + root.pathname));
        const previous = new URL(saved?.url, root);
        const savedCategory = previous.searchParams.get('category');
        const normalized = { buttons: 'button', backgrounds: 'background' }[savedCategory] || savedCategory;
        if (saved?.section === name && saved.url && previous.origin === root.origin
          && previous.pathname.startsWith(root.pathname) && (!category || normalized === category)) {
          previous.searchParams.set('restore', '1');
          return previous.href;
        }
      } catch { /* Storage can be unavailable in private contexts. */ }
    }
    return url.href;
  };
  return { root, entry, category, section, href, sectionHref, icon: name => href('assets/icons/' + name + '.svg') };
}
