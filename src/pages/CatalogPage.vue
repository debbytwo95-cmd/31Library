<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { useSite } from '../site-context.js';
import LibraryIcon from '../components/LibraryIcon.vue';
import CatalogCard from '../components/CatalogCard.vue';

const site = useSite();
const entries = window.LibraryCatalog;
const componentCategories = window.LibraryCategories;
const defaultCategory = componentCategories.find(item => item.id === 'button')?.id || componentCategories[0]?.id || 'all';
const normalize = id => ({ buttons: 'button', backgrounds: 'background' }[id] || id);
const interactions = { hover: '悬停 hover', press: '按压 press', drag: '拖拽 drag', swipe: '滑动 swipe', scroll: '滚动 scroll', input: '输入 input' };
const params = new URLSearchParams(location.search);
const category = ref(normalize(params.get('category')) || (site.section.value === 'components' ? defaultCategory : 'all'));
const filter = ref(params.get('filter') || 'all');
const storageKey = '31library:catalog:' + site.root.pathname;
let saved;
try { saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch { /* Optional storage. */ }
const lab = computed(() => site.section.value === 'lab');
const sectionItems = computed(() => entries.filter(item => item.section === site.section.value));
const categories = computed(() => site.section.value === 'components' && componentCategories.length ? componentCategories : [{ id: 'all', label: lab.value ? '全部实验' : '全部区块' }]);
const heading = computed(() => categories.value.find(item => item.id === category.value)?.label || categories.value[0].label);
const filters = computed(() => lab.value ? [...new Set(sectionItems.value.flatMap(item => item.technologies))].map(id => [id, id]) : Object.entries(interactions));
const items = computed(() => {
  const q = site.query.value.trim().toLowerCase();
  return sectionItems.value.filter(item => (category.value === 'all' || item.category === category.value)
    && (filter.value === 'all' || (lab.value ? item.technologies : item.interactions).includes(filter.value))
    && (!q || [item.title, item.keywords, ...item.interactions, ...item.technologies, ...item.interactions.map(id => interactions[id])].join(' ').toLowerCase().includes(q)));
});
function save() {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('section', site.section.value);
  url.searchParams.set('category', category.value);
  if (filter.value !== 'all') url.searchParams.set('filter', filter.value);
  if (site.query.value.trim()) url.searchParams.set('q', site.query.value.trim());
  history.replaceState(null, '', url);
  try { sessionStorage.setItem(storageKey, JSON.stringify({ section: site.section.value, url: url.href, scroll: scrollY })); } catch { /* Optional storage. */ }
}
function selectCategory(id) { category.value = id; filter.value = 'all'; }
function restore(event) {
  if (!event.persisted) return;
  try { scrollTo(0, JSON.parse(sessionStorage.getItem(storageKey))?.scroll || 0); } catch { /* Optional storage. */ }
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
  if (params.get('restore') === '1' && saved?.section === site.section.value) requestAnimationFrame(() => scrollTo(0, saved.scroll || 0));
  document.body.dataset.libraryReady = 'true';
});
onBeforeUnmount(() => { window.removeEventListener('pagehide', save); window.removeEventListener('pageshow', restore); });
</script>

<template>
  <main class="main">
    <aside aria-label="资源分类">
      <div class="category-heading"><LibraryIcon name="chevron-down" /><span class="category-heading-label">{{ lab ? '全部实验' : site.section.value === 'blocks' ? '全部区块' : '全部组件' }}</span></div>
      <div id="categories"><button v-for="item in categories" :key="item.id" class="category" :class="{ active: category === item.id }" :data-category="item.id" :aria-pressed="category === item.id" @click="selectCategory(item.id)"><span>{{ item.label }}</span><span class="count">{{ sectionItems.filter(entry => item.id === 'all' || entry.category === item.id).length }}</span></button></div>
    </aside>
    <section class="content" aria-label="资源列表">
      <div class="title"><h1>{{ heading }}</h1><p id="description">{{ items.length }} 个条目</p></div>
      <div id="chips" class="chips" :aria-label="lab ? '技术筛选' : '交互筛选'"><button v-for="[id, label] in [['all', '全部'], ...filters]" :key="id" class="chip" :class="{ active: filter === id }" :data-filter="id" :aria-pressed="filter === id" @click="filter = id">{{ label }}</button></div>
      <div id="grid" class="grid"><CatalogCard v-for="item in items" :key="item.id" :item="item" :lab="lab" @navigate="save" /><div v-if="!items.length" class="empty">{{ site.query.value.trim() || filter !== 'all' ? '没有找到匹配的条目，试试其他关键词或筛选。' : '这里的内容正在整理中。' }}</div></div>
    </section>
  </main>
</template>
