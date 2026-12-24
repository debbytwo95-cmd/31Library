<script setup>
import CatalogCard from './CatalogCard.vue';

defineProps({
  heading: { type: String, required: true },
  items: { type: Array, required: true },
  filters: { type: Array, required: true },
  filter: { type: String, required: true },
  lab: Boolean,
  filtered: Boolean
});
const emit = defineEmits(['filter', 'navigate']);
</script>

<template>
  <section class="content catalog-content" aria-label="资源列表">
    <slot name="intro">
      <div class="title"><h1>{{ heading }}</h1><p id="description">{{ items.length }} 个条目</p></div>
    </slot>
    <div v-if="filters.length" id="chips" class="chips" :aria-label="lab ? '技术筛选' : '交互筛选'"><button v-for="[id, label] in [['all', '全部'], ...filters]" :key="id" class="chip" :class="{ active: filter === id }" :data-filter="id" :aria-pressed="filter === id" @click="emit('filter', id)">{{ label }}</button></div>
    <div id="grid" class="grid"><CatalogCard v-for="item in items" :key="item.id" :item="item" :lab="lab" @navigate="emit('navigate')" /><div v-if="!items.length" class="empty">{{ filtered ? '没有找到匹配的条目，试试其他关键词或筛选。' : '这里的内容正在整理中。' }}</div></div>
  </section>
</template>

<style scoped>
.catalog-content {
    /* Display area: adjust its top and bottom spacing here. */
    --catalog-content-space-top: var(--library-space-12);
    --catalog-content-space-bottom: var(--library-page-bottom-space);
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--library-space-7);
    padding-top: var(--catalog-content-space-top);
    padding-bottom: var(--catalog-content-space-bottom);
}

.catalog-content:has(> .website-intro) {
    --catalog-content-space-top: 0px;
    gap: 40px;
}
.title h1 {
    margin: 0 0 var(--library-space-3);
    font-size: var(--library-text-3xl);
    line-height: var(--library-leading-3xl);
    font-weight: 700;
}

.title p {
    margin: 0;
    color: var(--library-text-secondary);
    font-size: var(--library-text-md);
    line-height: 1.5;
}

.chips { display: flex; flex-wrap: wrap; gap: var(--library-space-2); }
.chip {
    padding: var(--library-space-1) var(--library-space-4);
    border: 1px solid var(--library-border-default);
    border-radius: var(--library-radius-full);
    background: var(--library-bg-page);
    color: var(--library-text-secondary);
    font-size: var(--library-text-sm);
    line-height: 16px;
    white-space: nowrap;
    transition: background-color var(--library-duration-fast) var(--library-ease-out), color var(--library-duration-fast) var(--library-ease-out), border-color var(--library-duration-fast) var(--library-ease-out);
}

.chip.active {
    background: var(--library-bg-inverse);
    color: var(--library-text-on-inverse);
    border-color: var(--library-bg-inverse);
}

.chip:hover:not(.active):not(:disabled) { background: var(--library-bg-subtle); }
.chip:disabled { opacity: .45; cursor: not-allowed; }
.grid { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--library-space-3); }
.empty {
    grid-column: 1 / -1;
    padding: 90px 24px;
    border-radius: var(--library-radius-lg);
    background: var(--library-bg-surface);
    color: var(--library-text-secondary);
    text-align: center;
}

@media (min-width: 701px) {
    .catalog-content {
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior-y: contain;
        scrollbar-width: none;
    }
    .catalog-content::-webkit-scrollbar { display: none; }
    .catalog-content > * { flex-shrink: 0; }
}

@media (max-width: 1100px) {
    .catalog-content { --catalog-content-space-top: var(--library-space-10); }
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (min-width: 701px) and (max-width: 1100px) {
    .catalog-content:only-child .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 700px) {
    .catalog-content { --catalog-content-space-top: 0px; width: 100%; gap: 22px; }
    .title h1 { font-size: 26px; }
    .catalog-content:has(> .website-intro) { gap: 32px; }
}

@media (max-width: 600px) { .grid { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .chip { transition: none; } }
</style>
