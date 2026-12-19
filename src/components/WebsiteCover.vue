<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps({ href: String, title: String });
const viewport = ref();
const frame = ref();
let observer;
let hovering = false;

function activate(active) {
  hovering = active;
  frame.value?.contentWindow?.websiteCover?.setActive(active);
}

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    frame.value.style.transform = 'scale(' + entry.contentRect.width / 1280 + ')';
  });
  observer.observe(viewport.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="viewport" class="website-viewport" @pointerenter="activate($event.pointerType !== 'touch')" @pointerleave="activate(false)" @pointercancel="activate(false)">
    <iframe ref="frame" :title="title" :src="href + '?cover=1'" width="1280" height="880" tabindex="-1" aria-hidden="true" loading="lazy" @load="activate(hovering)"></iframe>
  </div>
</template>

<style scoped>
.website-viewport { position: relative; width: 100%; aspect-ratio: 1280 / 880; overflow: hidden; background: #030308; }
iframe { position: absolute; inset: 0; border: 0; transform-origin: top left; transform: scale(0); }
@media (hover: none) { iframe { pointer-events: none; } }
</style>
