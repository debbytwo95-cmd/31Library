<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { useSite } from '../site-context.js';
const props = defineProps({ item: { type: Object, required: true } });
const emit = defineEmits(['open', 'tone']);
const site = useSite();
const frame = ref();
const url = new URL(props.item.href, site.root);
url.searchParams.set('cover', '1');
function message(event) {
  if (event.origin !== location.origin || event.source !== frame.value?.contentWindow) return;
  if (event.data?.type === 'library:cover-size' && ['light', 'dark'].includes(event.data.tone)) emit('tone', event.data.tone);
  if (event.data?.type === 'library:cover-open') emit('open');
}
onMounted(() => window.addEventListener('message', message));
onBeforeUnmount(() => window.removeEventListener('message', message));
</script>

<template>
  <div class="preview"><iframe ref="frame" class="cover-frame" :title="item.title + ' · 交互体验'" loading="lazy" :src="url.href"></iframe></div>
</template>
