<script setup>
import LibraryIcon from './LibraryIcon.vue';
defineProps({ defaultTheme: { type: String, default: 'light' } });
</script>

<template>
  <div class="stage-top">
    <div class="stage-themes" role="group" aria-label="演示区主题">
      <button :class="{ selected: defaultTheme === 'light' }" data-stage-theme="light" aria-label="浅色演示区" :aria-pressed="defaultTheme === 'light'"><LibraryIcon name="sun" width="14" height="14" /></button>
      <button :class="{ selected: defaultTheme === 'dark' }" data-stage-theme="dark" aria-label="深色演示区" :aria-pressed="defaultTheme === 'dark'"><LibraryIcon name="moon" width="14" height="14" /></button>
    </div>
  </div>
</template>
