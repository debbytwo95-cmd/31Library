<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
import { cubeDefaults, cubeInk } from './effect.js';

const ranges = [
  ['dotSize', '网点间距', 3, 14, 0.5, 'px'],
  ['size', '立方体大小', 0.5, 1.45, 0.05, '×'],
  ['tilt', '指针倾斜', 0, 1.8, 0.1, '×'],
  ['duration', '拆分时长', 200, 1400, 20, 'ms'],
  ['positionX', '水平位置', 24, 76, 1, '%'],
  ['positionY', '垂直位置', 28, 67, 1, '%']
];

useStudioRuntime([
  { src: '../../../../assets/copy-springs.js' },
  { src: '../../../../assets/delivery.js' },
  { src: '../../../../assets/lab-workbench.js' },
  { src: 'app.js', type: 'module' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Halftone Cube" category="背景" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" data-category="background" aria-label="半调立方体工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div id="preview-panel" class="stage cube-stage" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field">
                <div id="halftone-cube" class="library-halftone-cube" role="button" aria-label="切换立方体拆分阶数"></div>
              </div>
            </div>
            <CodePanel filename="halftone-cube.html" technology="HTML · CSS · JavaScript · Canvas 2D" note="当前参数与主题同步交付" detail="透明画布，可离线复用" />
          </div>
          <SettingsPanel aria-label="半调立方体参数">
            <section class="intro">
              <div class="eyebrow"><span>半调立方体</span><span class="tag">悬停 / 按压</span></div>
              <div class="title-row"><h1>Halftone Cube</h1></div>
              <p class="intro-copy">等距立方体由深浅不同的圆形网点显影。移动指针使它转向，点击逐级拆分，再合为一体。</p>
            </section>
            <SettingsHeading><span id="cube-renderer" role="status"></span></SettingsHeading>
            <label v-for="[id, label, min, max, step, unit] in ranges" :key="id" :for="id">
              {{ label }} <output :id="id + '-value'" :for="id" :data-unit="unit">{{ cubeDefaults[id] }} {{ unit }}</output>
              <input :id="id" type="range" :min="min" :max="max" :step="step" :value="cubeDefaults[id]">
            </label>
            <label for="maxGrid">最大拆分阶数
              <select id="maxGrid" :value="cubeDefaults.maxGrid">
                <option :value="2">2 × 2 × 2</option>
                <option :value="3">3 × 3 × 3</option>
                <option :value="4">4 × 4 × 4</option>
              </select>
            </label>
            <label for="color">网点颜色 <input id="color" type="color" :value="cubeInk.light"></label>
            <label for="interactive">启用转向与拆分 <input id="interactive" type="checkbox" :checked="cubeDefaults.interactive"></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用</h2>
        <p>移动指针可转动立方体，移开后回正。点击演示面、轻触，或聚焦后按 Enter / 空格，可从单块依次切换到 2、3、4 阶网格，再合为一块。触屏按住横向拖动可短暂转向，纵向滑动可滚动页面。启用减少动态效果时，转向和拆分直接到位。</p>
        <p>点阵固定在画面上，每个网点按所在表面接收的光照改变半径。拆分时，原有接缝先合拢，新的分格再从内部张开。网点间距以像素计，小画面会略微收密。位置相对画布左上角按百分比计算。</p>
        <p>放置 <code>.library-halftone-cube</code> 容器并引入组件 CSS，在容器上调用 <code>mountHalftoneCube(root, config)</code>。实例支持 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code> 与 <code>destroy()</code>。设置独立容器的宽高即可实现多实例布局。组件使用透明的 Canvas 2D 画布。</p>
        <p hidden data-reference-source>视觉和动作参考 Prestige UI 的 Halftone Cube 公开演示。</p>
      </section>
    </main>
  </div>
</template>

<style>
html:not([data-cover]) #preview-panel.cube-stage[data-theme=light] { background: #fff; }
html:not([data-cover]) #preview-panel.cube-stage[data-theme=dark] { background: #18181c; }
</style>
