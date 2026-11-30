<script setup>
import LibraryIcon from './LibraryIcon.vue';
</script>

<template>
  <div class="demo-toolbar">
    <div class="tabs" role="tablist" aria-label="展示模式">
      <button id="preview-tab" class="tab selected" role="tab" aria-selected="true" aria-controls="preview-panel"><LibraryIcon name="preview" width="14" />实时预览</button>
      <button id="code-tab" class="tab" role="tab" aria-selected="false" aria-controls="code-panel" tabindex="-1"><LibraryIcon name="code" />代码</button>
    </div>
    <slot />
    <button id="copy-code" class="toolbar-copy"><LibraryIcon name="copy" /><span>复制组件代码</span></button>
  </div>
</template>
