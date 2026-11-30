<script setup>
import LibraryIcon from './LibraryIcon.vue';
defineProps({ title: { type: String, default: '带进你的项目' }, description: { type: String, default: '复制组件代码接入已有页面，下载示例验证效果；提示词用于辅助改编，精确效果以代码为准。' }, id: { type: String, default: undefined } });
</script>

<template>
  <section :id="id" class="guide"><div class="guide-icon"><LibraryIcon name="code" width="22" height="22" /></div><div><h2>{{ title }}</h2><p>{{ description }}</p></div><button id="download" class="download-button"><span>下载示例</span><LibraryIcon name="download" width="13" height="13" /></button></section>
</template>
