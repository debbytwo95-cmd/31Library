<script setup>
import LibraryIcon from './LibraryIcon.vue';

defineProps({
  heading: { type: String, required: true },
  categories: { type: Array, required: true },
  category: { type: String, required: true },
  entries: { type: Array, required: true }
});
const emit = defineEmits(['select']);
</script>

<template>
  <aside class="catalog-sidebar" aria-label="资源分类">
    <div class="category-heading"><LibraryIcon name="chevron-down" /><span class="category-heading-label">{{ heading }}</span></div>
    <div id="categories"><button v-for="item in categories" :key="item.id" class="category" :class="{ active: category === item.id }" :data-category="item.id" :aria-pressed="category === item.id" @click="emit('select', item.id)"><span>{{ item.label }}</span><span class="count">{{ entries.filter(entry => item.id === 'all' || entry.category === item.id).length }}</span></button></div>
  </aside>
</template>

<style scoped>
.catalog-sidebar {
    /* Index area: adjust its top and bottom spacing here. */
    --catalog-sidebar-space-top: var(--library-space-12);
    --catalog-sidebar-space-bottom: var(--library-page-bottom-space);
    flex: 0 0 var(--library-sidebar-width);
    align-self: stretch;
    min-width: 0;
    border-right: 1px solid var(--library-border-divider);
    padding-top: var(--catalog-sidebar-space-top);
    padding-right: 10px;
    padding-bottom: var(--catalog-sidebar-space-bottom);
}

.category-heading {
    display: flex;
    align-items: center;
    gap: var(--library-space-1);
    padding: var(--library-space-2) 0;
    margin-bottom: var(--library-space-half);
    color: var(--library-text-secondary);
    font-size: var(--library-text-md);
}

.category {
    display: flex;
    align-items: center;
    gap: var(--library-space-1);
    position: relative;
    margin-left: var(--library-space-4);
    width: calc(100% - var(--library-space-4));
    min-height: var(--library-control-md);
    padding: var(--library-space-2) var(--library-space-3);
    border: 0;
    border-radius: var(--library-radius-sm);
    background: none;
    color: var(--library-text-secondary);
    text-align: left;
    font-size: var(--library-text-sm);
    font-weight: 500;
}

.category::before {
    content: "";
    position: absolute;
    left: calc(-1 * var(--library-space-2));
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--library-border-divider);
}

.category.active {
    background: var(--library-bg-surface);
    color: var(--library-text-primary);
}

.category.active::before { background: var(--library-border-strong); }
.category:hover:not(.active):not(:disabled) { background: var(--library-bg-subtle); }
.category:disabled { opacity: .45; cursor: not-allowed; }

.count {
    background: var(--library-bg-subtle);
    border-radius: var(--library-radius-full);
    padding: 4px;
    color: var(--library-text-tertiary);
    font: 600 10px/12px Inter, sans-serif;
}

@media (min-width: 701px) {
    .catalog-sidebar {
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior-y: contain;
    }
}

@media (max-width: 1100px) {
    .catalog-sidebar {
        --catalog-sidebar-space-top: var(--library-space-10);
        flex-basis: 170px;
    }
}

@media (max-width: 700px) {
    .catalog-sidebar {
        --catalog-sidebar-space-top: var(--library-space-7);
        --catalog-sidebar-space-bottom: 0px;
        flex: initial;
        width: 100%;
        border-right: 0;
    }

    #categories { display: flex; flex-wrap: wrap; gap: var(--library-space-2); }
    .category { width: auto; margin: 0; }
    .category::before { display: none; }
}
</style>
