<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { useSite } from '../site-context.js';
import LibraryIcon from './LibraryIcon.vue';
const site = useSite();
const input = ref();
const mac = ref(false);
const sections = [['components', '组件'], ['blocks', '区块'], ['websites', '网站'], ['lab', '实验室']];
function select(event, name) {
  if (!site.catalog || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  site.query.value = '';
  site.section.value = name;
}
function submit() {
  if (site.catalog) return;
  const url = new URL(site.sectionHref(site.section.value));
  if (site.query.value.trim()) url.searchParams.set('q', site.query.value.trim());
  location.assign(url.href);
}
function shortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); input.value.focus(); input.value.select();
  }
  if (event.key === 'Escape') input.value.blur();
}
function escape(event) {
  if (event.key !== 'Escape') return;
  site.query.value = ''; input.value.blur();
}
onMounted(() => { mac.value = navigator.platform.includes('Mac'); document.addEventListener('keydown', shortcut); });
onBeforeUnmount(() => document.removeEventListener('keydown', shortcut));
</script>

<template>
  <header id="top" class="library-header">
    <div class="library-header-left">
      <a class="library-logo" :href="site.href('index.html')" aria-label="31Library 首页"><img :src="site.href('assets/icons/31logo.svg')" alt="" width="32" height="32"></a>
      <nav class="library-nav" aria-label="资源板块">
        <a v-for="[id, label] in sections" :key="id" class="library-nav-item" :class="{ active: site.section.value === id }" :href="site.sectionHref(id, !site.catalog)" :aria-current="site.section.value === id ? 'page' : undefined" @click="select($event, id)">{{ label }}</a>
      </nav>
    </div>
    <form class="library-search" role="search" @submit.prevent="submit" @click="input.focus()">
      <LibraryIcon name="search" />
      <input id="search" ref="input" v-model="site.query.value" type="search" name="q" aria-label="搜索名称、关键词或标签" placeholder="搜索名称、关键词或标签" autocomplete="off" @keydown="escape">
      <kbd>{{ mac ? '⌘' : 'Ctrl+' }}K</kbd>
    </form>
  </header>
</template>
