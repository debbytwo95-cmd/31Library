<script setup>
import { presetBase } from './controls.js';
defineProps({ control: { type: Object, required: true } });
</script>

<template>
  <div class="range-control fan-range-control" :data-parameter="control.key" :title="control.help">
    <label :for="control.key">{{ control.label }}<output :id="control.key + '-output'" :for="control.key"></output></label>
    <input :id="control.key" type="range" :min="control.min" :max="control.max" :step="control.step" :value="presetBase[control.key] ?? (control.key === 'viewportStart' ? 75 : 25)">
    <input :id="control.key + '-number'" class="fan-number" type="number" :min="control.min" :max="control.max" :step="control.step" :value="presetBase[control.key] ?? (control.key === 'viewportStart' ? 75 : 25)" :aria-label="control.label + ' 数值'" inputmode="decimal" autocomplete="off">
  </div>
</template>
