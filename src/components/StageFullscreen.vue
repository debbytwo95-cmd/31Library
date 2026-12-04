<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';

const ready = ref(false);
const expanded = ref(false);
const busy = ref(false);
const button = ref();
let stage;
let fallback = false;
let disposed = false;
let previousOverflow;

function restoreOverflow() {
  if (!previousOverflow) return;
  document.documentElement.style.overflow = previousOverflow.html;
  document.body.style.overflow = previousOverflow.body;
  previousOverflow = null;
}
function leaveFallback(focus = true) {
  fallback = false;
  expanded.value = false;
  stage?.removeAttribute('data-stage-fullscreen');
  restoreOverflow();
  if (focus) button.value?.focus({ preventScroll: true });
}
function enterFallback() {
  if (disposed) return;
  previousOverflow = { html: document.documentElement.style.overflow, body: document.body.style.overflow };
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  fallback = true;
  expanded.value = true;
  stage.dataset.stageFullscreen = 'fallback';
  button.value?.focus({ preventScroll: true });
}
function fullscreenChanged() {
  if (disposed || fallback) return;
  expanded.value = document.fullscreenElement === stage;
  if (expanded.value) stage.dataset.stageFullscreen = 'native';
  else {
    stage.removeAttribute('data-stage-fullscreen');
    button.value?.focus({ preventScroll: true });
  }
}
async function toggle() {
  if (busy.value || !stage) return;
  busy.value = true;
  try {
    if (fallback) leaveFallback();
    else if (document.fullscreenElement === stage) {
      try { await document.exitFullscreen(); } catch { fullscreenChanged(); }
    }
    else if (stage.requestFullscreen && document.fullscreenEnabled) {
      try {
        await stage.requestFullscreen();
        if (disposed && document.fullscreenElement === stage) await document.exitFullscreen();
      } catch { enterFallback(); }
    } else enterFallback();
  } finally { busy.value = false; }
}
function keydown(event) {
  if (event.key === 'Escape' && document.fullscreenElement === stage) {
    document.exitFullscreen().catch(() => {});
    return;
  }
  if (!fallback) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    leaveFallback();
  } else if (event.key === 'Tab') {
    const controls = [...stage.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')].filter(node => node.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
}
onMounted(() => {
  if (document.documentElement.hasAttribute('data-cover')) return;
  stage = document.getElementById('preview-panel');
  if (!stage) return;
  ready.value = true;
  document.addEventListener('fullscreenchange', fullscreenChanged);
  document.addEventListener('keydown', keydown);
});
onBeforeUnmount(() => {
  disposed = true;
  document.removeEventListener('fullscreenchange', fullscreenChanged);
  document.removeEventListener('keydown', keydown);
  if (stage && document.fullscreenElement === stage && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  leaveFallback(false);
});
</script>

<template>
  <Teleport v-if="ready" to="#preview-panel">
    <button ref="button" type="button" class="stage-fullscreen" :aria-label="expanded ? '退出全屏展示' : '全屏展示'" :title="expanded ? '退出全屏展示（Esc）' : '全屏展示'" :aria-pressed="expanded" :aria-busy="busy" @click="toggle"></button>
  </Teleport>
</template>
