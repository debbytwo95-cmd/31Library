<script setup>
import { useSite } from '../site-context.js';
import InteractionCover from './InteractionCover.vue';
defineProps({ item: { type: Object, required: true }, lab: Boolean });
const emit = defineEmits(['navigate']);
const site = useSite();
function open(item) { emit('navigate'); location.assign(site.href(item.href)); }
</script>

<template>
  <article class="card" :data-project="item.id">
    <InteractionCover :item="item" @open="open(item)" />
    <a class="card-info" :href="site.href(item.href)" @click="emit('navigate')"><h2>{{ item.title }}</h2><p v-if="(lab ? item.technologies : item.interactions).length">{{ lab ? '技术实现 · ' : '鼠标交互 · ' }}{{ (lab ? item.technologies : item.interactions).join(' / ') }}</p></a>
  </article>
</template>
