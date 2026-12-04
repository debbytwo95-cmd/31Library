<script setup>
import { provide, ref } from 'vue';
import { siteKey } from './site-context.js';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import StageFullscreen from './components/StageFullscreen.vue';

const props = defineProps({ page: { type: Object, required: true }, site: { type: Object, required: true }, catalog: Boolean });
const section = ref(props.site.section);
const query = ref(typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('q') || '');
provide(siteKey, { ...props.site, section, query, catalog: props.catalog });
</script>

<template>
  <SiteHeader />
  <component :is="page" />
  <StageFullscreen v-if="site.category === 'background'" />
  <SiteFooter />
</template>
