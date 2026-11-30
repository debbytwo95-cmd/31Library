<script setup>
import LibraryIcon from './LibraryIcon.vue';
</script>

<template>
  <div class="stage-top">
    <div class="stage-themes" role="group" aria-label="演示区主题">
      <button class="selected" data-stage-theme="light" aria-label="浅色演示区" aria-pressed="true"><LibraryIcon name="sun" width="14" height="14" /></button>
      <button data-stage-theme="dark" aria-label="深色演示区" aria-pressed="false"><LibraryIcon name="moon" width="14" height="14" /></button>
    </div>
  </div>
</template>
