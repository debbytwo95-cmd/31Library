<script>
const available = new Set(
  Object.keys(import.meta.glob('../../assets/icons/*.svg'))
    .map(path => path.slice(path.lastIndexOf('/') + 1, -4))
);
</script>

<script setup>
import { useSite } from '../site-context.js';
defineProps({ name: { type: String, required: true }, width: { type: [String, Number], default: 16 }, height: { type: [String, Number], default: 16 } });
const site = useSite();
</script>

<template>
  <img v-if="available.has(name)" class="library-icon design-icon" :data-library-icon="name" :src="site.icon(name)" :width="width" :height="height" alt="">
  <span v-else class="library-icon" aria-hidden="true" :style="{ width: width + 'px', height: height + 'px', display: 'inline-block' }"></span>
</template>
