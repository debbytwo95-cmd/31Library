<script setup>
import LibraryIcon from './LibraryIcon.vue';
import PromptCopyButton from './PromptCopyButton.vue';
defineProps({ prompt: Boolean });
</script>

<template>
  <div class="demo-toolbar">
    <div class="tabs" role="tablist" aria-label="展示模式">
      <button id="preview-tab" class="tab selected" role="tab" aria-selected="true" aria-controls="preview-panel"><LibraryIcon name="preview" width="14" />实时预览</button>
      <button id="code-tab" class="tab" role="tab" aria-selected="false" aria-controls="code-panel" tabindex="-1"><LibraryIcon name="code" />代码</button>
    </div>
    <slot />
    <PromptCopyButton v-if="prompt" />
    <button id="copy-code" class="toolbar-copy" type="button" title="下载 Markdown 文档，作为附件上传给 Agent"><LibraryIcon name="download" /><span>下载代码文档</span></button>
    <p v-if="prompt" id="delivery-status" class="delivery-status" role="status"></p>
  </div>
</template>
