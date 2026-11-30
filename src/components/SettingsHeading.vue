<script setup>
import LibraryIcon from './LibraryIcon.vue';
defineProps({ title: { type: String, default: '调试你的参数' }, resetLabel: { type: String, default: '重置所有参数' } });
</script>

<template>
  <div class="settings-heading"><h2>{{ title }}<slot /></h2><button id="reset" class="icon-button" :aria-label="resetLabel" :title="resetLabel"><LibraryIcon name="reset" width="13" height="13" /></button></div>
</template>
