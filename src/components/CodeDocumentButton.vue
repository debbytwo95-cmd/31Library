<script setup>
import LibraryIcon from './LibraryIcon.vue';
defineProps({ footer: Boolean });
</script>

<template>
  <button id="copy-code" :class="footer ? 'delivery-secondary settings-code-copy' : 'toolbar-copy'" type="button" title="下载 Markdown 文档，作为附件上传给 Agent"><LibraryIcon name="download" /><span>下载代码文档</span></button>
</template>
