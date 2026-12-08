<script setup>
import LibraryIcon from './LibraryIcon.vue';
defineProps({ title: { type: String, default: '带进你的项目' }, description: { type: String, default: '本地复制代码文档后，可在客户端按 Ctrl+V 粘贴附件；网页版可下载文档，下载示例用于验证效果。' }, id: { type: String, default: undefined } });
</script>

<template>
  <section :id="id" class="guide"><div class="guide-icon"><LibraryIcon name="code" width="22" height="22" /></div><div><h2>{{ title }}</h2><p>{{ description }}</p></div><button id="download" class="download-button"><span>下载示例</span><LibraryIcon name="download" width="13" height="13" /></button></section>
</template>
