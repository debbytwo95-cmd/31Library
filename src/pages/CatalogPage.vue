<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { useSite } from '../site-context.js';
import CatalogSidebar from '../components/CatalogSidebar.vue';
import CatalogContent from '../components/CatalogContent.vue';

import WebsiteIntro from '../components/WebsiteIntro.vue';
import { websites } from '../websites.js';

const site = useSite();
const entries = [...window.LibraryCatalog, ...websites];
const componentCategories = window.LibraryCategories;
const defaultCategory = componentCategories.find(item => item.id === 'button')?.id || componentCategories[0]?.id || 'all';
const normalize = id => ({ buttons: 'button', backgrounds: 'background' }[id] || id);
const interactions = { hover: '悬停 hover', press: '按压 press', drag: '拖拽 drag', swipe: '滑动 swipe', scroll: '滚动 scroll', input: '输入 input' };
const params = new URLSearchParams(location.search);
const category = ref(normalize(params.get('category')) || (site.section.value === 'components' ? defaultCategory : 'all'));
const filter = ref(params.get('filter') || 'all');
const main = ref();
const storageKey = '31library:catalog:' + site.root.pathname;
let saved;
try { saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch { /* Optional storage. */ }
const lab = computed(() => site.section.value === 'lab');
const sectionItems = computed(() => entries.filter(item => item.section === site.section.value));
const sectionHeading = computed(() => ({ components: '全部组件', blocks: '全部区块', websites: '网站', lab: '全部实验' })[site.section.value]);
const categories = computed(() => {
  if (site.section.value === 'components' && componentCategories.length) return componentCategories;
  const all = { id: 'all', label: sectionHeading.value };
  if (lab.value || site.section.value === 'websites') return [all];
  return [all, ...new Map(sectionItems.value.filter(item => item.category).map(item => [item.category, { id: item.category, label: item.categoryLabel || item.category }])).values()];
});
const heading = computed(() => categories.value.find(item => item.id === category.value)?.label || categories.value[0].label);
const filters = computed(() => site.section.value === 'websites' ? [] : lab.value ? [...new Set(sectionItems.value.flatMap(item => item.technologies))].map(id => [id, id]) : Object.entries(interactions));
const items = computed(() => {
  const q = site.query.value.trim().toLowerCase();
  return sectionItems.value.filter(item => (category.value === 'all' || item.category === category.value)
    && (filter.value === 'all' || (lab.value ? item.technologies : item.interactions).includes(filter.value))
    && (!q || [item.title, item.keywords, ...item.interactions, ...item.technologies, ...item.interactions.map(id => interactions[id])].join(' ').toLowerCase().includes(q)));
});
function regionScroll(selector) { return main.value?.querySelector(selector)?.scrollTop || 0; }
function restoreScroll(position) {
  if (!position) return;
  const sidebar = main.value?.querySelector('.catalog-sidebar');
  const content = main.value?.querySelector('.catalog-content');
  if (sidebar) sidebar.scrollTop = position.sidebarScroll || 0;
  if (content) content.scrollTop = position.contentScroll || 0;
  scrollTo(0, position.scroll || 0);
}
function save() {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('section', site.section.value);
  url.searchParams.set('category', category.value);
  if (filter.value !== 'all') url.searchParams.set('filter', filter.value);
  if (site.query.value.trim()) url.searchParams.set('q', site.query.value.trim());
  history.replaceState(null, '', url);
  try { sessionStorage.setItem(storageKey, JSON.stringify({ section: site.section.value, url: url.href, scroll: scrollY, sidebarScroll: regionScroll('.catalog-sidebar'), contentScroll: regionScroll('.catalog-content') })); } catch { /* Optional storage. */ }
}
function selectCategory(id) { category.value = id; filter.value = 'all'; }
function restore(event) {
  if (!event.persisted) return;
  try {
    const position = JSON.parse(sessionStorage.getItem(storageKey));
    requestAnimationFrame(() => restoreScroll(position));
  } catch { /* Optional storage. */ }
}
watch(site.section, () => { category.value = site.section.value === 'components' ? defaultCategory : 'all'; filter.value = 'all'; });
watch([site.section, category, filter, site.query], async (values, previous) => {
  save();
  await nextTick();
  window.LibraryMotion?.updateCatalog(values.slice(0, 3).some((value, index) => value !== previous[index]));
}, { flush: 'post' });
onMounted(() => {
  if (!categories.value.some(item => item.id === category.value)) category.value = categories.value[0].id;
  if (filter.value !== 'all' && !filters.value.some(([id]) => id === filter.value)) filter.value = 'all';
  save();
  window.addEventListener('pagehide', save);
  window.addEventListener('pageshow', restore);
  if (saved?.section === site.section.value && (params.get('restore') === '1' || ['reload', 'back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type))) {
    requestAnimationFrame(() => restoreScroll(saved));
  }
  document.body.dataset.libraryReady = 'true';
});
onBeforeUnmount(() => { window.removeEventListener('pagehide', save); window.removeEventListener('pageshow', restore); });
</script>

<template>
  <main ref="main" class="main">
    <CatalogSidebar v-if="site.section.value !== 'websites'" :heading="sectionHeading" :categories="categories" :category="category" :entries="sectionItems" @select="selectCategory" />
    <CatalogContent :heading="heading" :items="items" :filters="filters" :filter="filter" :lab="lab" :filtered="Boolean(site.query.value.trim()) || filter !== 'all'" @filter="filter = $event" @navigate="save">
      <template v-if="site.section.value === 'websites'" #intro><WebsiteIntro /></template>
    </CatalogContent>
  </main>
</template>
