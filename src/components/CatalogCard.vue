<script setup>
import { ref } from 'vue';
import { useSite } from '../site-context.js';
import WebsiteCover from './WebsiteCover.vue';
import InteractionCover from './InteractionCover.vue';
defineProps({ item: { type: Object, required: true }, lab: Boolean });
const emit = defineEmits(['navigate']);
const site = useSite();
const coverTone = ref('light');
const coverBackground = ref();
function open(item) { emit('navigate'); location.assign(site.href(item.href)); }
</script>

<template>
  <a v-if="item.section === 'websites'" class="card website" data-cover-tone="dark" :data-project="item.id" :href="site.href(item.href)" @click="emit('navigate')">
    <WebsiteCover :href="site.href(item.href)" :title="item.title" />
    <div class="card-info"><h2>{{ item.title }}</h2><p>{{ item.categoryLabel }}</p></div>
  </a>
  <article v-else class="card" :data-project="item.id" :data-cover-tone="coverTone">
    <InteractionCover :item="item" @open="open(item)" @tone="coverTone = $event" @background="coverBackground = $event" />
    <a class="card-info" :style="{ '--card-caption-rgb': coverBackground }" :href="site.href(item.href)" @click="emit('navigate')"><h2>{{ item.title }}</h2><p v-if="(lab ? item.technologies : item.interactions).length">{{ lab ? '技术实现 · ' : '鼠标交互 · ' }}{{ (lab ? item.technologies : item.interactions).join(' / ') }}</p></a>
  </article>
</template>

<style scoped>
.card.website .card-info { --card-caption-rgb: 3 3 8; pointer-events: none; }
</style>
