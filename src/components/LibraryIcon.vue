<script setup>
import { useSite } from '../site-context.js';
defineProps({ name: { type: String, required: true }, width: { type: [String, Number], default: 16 }, height: { type: [String, Number], default: 16 } });
const site = useSite();
// Only existing assets are used; missing icons intentionally occupy an empty space.
const available = new Set(['search', 'sun', 'moon', 'reset', 'preview', 'download', 'cursor', 'copy', 'code', 'chevron-down', 'check', 'principle-release', 'principle-follow', 'principle-approach']);
</script>

<template>
  <img v-if="available.has(name)" class="library-icon design-icon" :data-library-icon="name" :src="site.icon(name)" :width="width" :height="height" alt="">
  <span v-else class="library-icon" aria-hidden="true" :style="{ width: width + 'px', height: height + 'px', display: 'inline-block' }"></span>
</template>
