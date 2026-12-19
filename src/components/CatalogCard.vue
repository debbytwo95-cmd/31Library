<script setup>
import { ref } from 'vue';
import { useSite } from '../site-context.js';
import WebsiteCover from './WebsiteCover.vue';
import InteractionCover from './InteractionCover.vue';
defineProps({ item: { type: Object, required: true }, lab: Boolean });
const emit = defineEmits(['navigate']);
const site = useSite();
const coverTone = ref('light');
function open(item) { emit('navigate'); location.assign(site.href(item.href)); }
</script>

<template>
  <a v-if="item.section === 'websites'" class="card website" data-cover-tone="dark" :data-project="item.id" :href="site.href(item.href)" @click="emit('navigate')">
    <WebsiteCover :href="site.href(item.href)" :title="item.title" />
    <div class="card-info"><h2>{{ item.title }}</h2><p>{{ item.categoryLabel }}</p></div>
  </a>
  <article v-else class="card" :data-project="item.id" :data-cover-tone="coverTone">
    <InteractionCover :item="item" @open="open(item)" @tone="coverTone = $event" />
    <a class="card-info" :href="site.href(item.href)" @click="emit('navigate')"><h2>{{ item.title }}</h2><p v-if="(lab ? item.technologies : item.interactions).length">{{ lab ? '技术实现 · ' : '鼠标交互 · ' }}{{ (lab ? item.technologies : item.interactions).join(' / ') }}</p></a>
  </article>
</template>

<style scoped>
.website .card-info { pointer-events: none; }
.website::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(transparent max(20%, 100% - 135px), rgb(0 0 0 / 80%) calc(100% - 60px), rgb(0 0 0 / 92%));
    opacity: 0;
    transition: opacity var(--library-duration-fast) var(--library-ease-page);
}
.website:is(:hover, :focus-within)::before { opacity: 1; }
@media (hover: none) { .website::before { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .website::before { transition: none; } }
</style>
