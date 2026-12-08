<script setup>
import PromptCopyButton from './PromptCopyButton.vue';
</script>

<template>
  <aside class="settings">
    <div class="settings-scroll"><slot /></div>
    <div class="settings-footer">
      <PromptCopyButton />
      <p class="settings-foot">所有参数实时生效</p>
      <p id="delivery-status" class="delivery-status" role="status"></p>
    </div>
  </aside>
</template>
