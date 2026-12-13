<script setup>
import { useSite } from '../site-context.js';
defineProps({ title: { type: String, required: true }, category: { type: String, default: '' } });
const site = useSite();
</script>

<template>
  <nav class="breadcrumbs" aria-label="面包屑"><a :href="site.sectionHref(site.section.value, true)">{{ site.section.value === 'lab' ? '实验室' : site.section.value === 'blocks' ? '区块' : '组件' }}</a><span class="slash">/</span><template v-if="category"><a :href="site.sectionHref(site.section.value, true)">{{ category }}</a><span class="slash">/</span></template><strong>{{ title }}</strong></nav>
</template>
