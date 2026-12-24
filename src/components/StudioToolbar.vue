<script setup>
import LibraryIcon from './LibraryIcon.vue';
import PromptCopyButton from './PromptCopyButton.vue';
import CodeDocumentButton from './CodeDocumentButton.vue';
defineProps({ prompt: Boolean, replay: Boolean });
</script>

<template>
  <div class="demo-toolbar">
    <div class="tabs" role="tablist" aria-label="展示模式">
      <button id="preview-tab" class="tab selected" role="tab" aria-selected="true" aria-controls="preview-panel"><LibraryIcon name="preview" width="14" />实时预览</button>
      <button id="code-tab" class="tab" role="tab" aria-selected="false" aria-controls="code-panel" tabindex="-1"><LibraryIcon name="code" />代码</button>
    </div>
    <slot />
    <div v-if="prompt" class="settings-actions">
      <CodeDocumentButton footer />
      <PromptCopyButton />
    </div>
    <button v-if="replay" id="replay-animation" class="studio-replay" type="button" aria-label="重新播放当前动画" title="按当前参数重新播放动画"><LibraryIcon name="preview" width="14" /></button>
    <p v-if="prompt" id="delivery-status" class="delivery-status" role="status"></p>
  </div>
</template>
