<script setup>
import PromptCopyButton from './PromptCopyButton.vue';
import CodeDocumentButton from './CodeDocumentButton.vue';
</script>

<template>
  <aside class="settings">
    <div class="settings-scroll"><slot /></div>
    <div class="settings-footer">
      <div class="settings-actions">
        <CodeDocumentButton footer />
        <PromptCopyButton />
      </div>
      <p class="settings-foot">所有参数实时生效</p>
      <p id="delivery-status" class="delivery-status" role="status"></p>
    </div>
  </aside>
</template>
