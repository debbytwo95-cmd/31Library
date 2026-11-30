<script setup>
defineProps({ filename: { type: String, default: '' }, technology: { type: String, default: 'HTML · CSS · JavaScript' }, note: { type: String, default: '组件代码同步当前参数' }, detail: { type: String, default: '' } });
</script>

<template>
  <div id="code-panel" class="code-panel" role="tabpanel" aria-labelledby="code-tab" hidden>
    <div class="code-heading"><span>{{ filename }}</span><span>{{ technology }}</span></div>
    <pre><code id="source-code"></code></pre>
    <div class="code-bottom">{{ note }}<span v-if="detail">{{ detail }}</span></div>
  </div>
</template>
