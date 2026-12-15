<script setup>
import StudioToolbar from '../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../src/components/StageThemes.vue';
import CodePanel from '../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "../../../assets/copy-springs.js"
  },
  {
    "src": "../../../assets/delivery.js"
  },
  {
    "src": "../../../assets/lab-workbench.js"
  },
  {
    "src": "effect.js"
  },
  {
    "src": "app.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Spectral Logo" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" aria-label="Spectral Logo 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage spectral-stage" id="preview-panel" data-theme="dark" role="tabpanel" aria-labelledby="preview-tab">
            <StageThemes />
            <div class="field"><div id="spectral-logo" class="library-spectral-logo" data-theme="dark" role="button" tabindex="0" aria-label="31Library 蓝色光谱字标，悬停流动，点击锁定或暂停"><canvas class="spectral-surface" aria-hidden="true"></canvas><canvas class="spectral-tracking" aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="Spectral Logo" technology="HTML · CSS · JavaScript" note="代码同步当前参数" detail="" />
        </div>
        <SettingsPanel aria-label="光谱字标参数">
          <section class="intro"><div class="eyebrow"><span class="tag">技术实现 · WebGL</span></div><div class="title-row"><h1>Spectral Logo</h1></div><p class="intro-copy">镂空字标、蓝色光带与细线追踪框，在光的褶皱中流动。</p></section>
          <SettingsHeading title="调试你的参数" />
          <p id="state" role="status">静止 · 悬停预览，点击锁定播放</p>
          <div class="lab-actions"><button id="play" type="button" aria-pressed="false">播放光效</button></div>
          <label for="logo-text">字标文字<input id="logo-text" type="text" maxlength="24" value="31Library" autocomplete="off"></label>
          <label for="depth">拖影深度<output id="depth-value" for="depth"></output><input id="depth" type="range" min="0" max="2" step="0.01" value="1"></label>
          <label for="wave">波动幅度<output id="wave-value" for="wave"></output><input id="wave" type="range" min="0" max="2" step="0.01" value="1"></label>
          <label for="glow">发光强度<output id="glow-value" for="glow"></output><input id="glow" type="range" min="0.2" max="2" step="0.01" value="1"></label>
          <label for="speed">流动速度<output id="speed-value" for="speed"></output><input id="speed" type="range" min="0.1" max="2" step="0.05" value="1"></label>
          <label for="color">光带颜色<output id="color-value" for="color">#73B6FF</output><input id="color" type="color" value="#73b6ff"></label>
          <label for="tracking">轮廓追踪框<input id="tracking" type="checkbox" checked></label>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2><p>先把 31Library 字标转为有符号距离场，再由 WebGL 在 56 个深度切片中叠加波动、轮廓光和柔光，形成蓝色体积拖影。黑色字面保持清晰，细线框跟随字形边界。效果由代码实时生成，不使用视频或逐帧图片播放。</p>
        <p hidden data-reference-source>先把 31Library 字标转为有符号距离场，再由 WebGL 在 56 个深度切片中叠加波动、轮廓光和柔光，形成蓝色体积拖影。黑色字面保持清晰，细线框跟随字形边界。原始视频为视觉参考，效果由代码实时生成，不使用视频或逐帧图片播放。</p><p>初始静止。鼠标悬停时流动，移出复位；点击字标或“播放光效”可锁定播放，再次点击暂停。触屏轻触与键盘 Enter／空格支持播放切换。调整参数只重绘，不自动播放；系统设置减少动态效果时保持静态并缩短拖影。切换代码、窗口失焦和页面隐藏会停止播放。</p><p>从代码文档中取出代码后放置容器、引入样式并初始化；下载的单文件 HTML 内嵌 Inter 字体与许可，可直接打开。多个实例独立运行，通过 <code>root.libraryComponent.update({...})</code> 调参，<code>reset()</code> 恢复默认并保留主题，移除前调用 <code>destroy()</code>。需要浏览器支持 WebGL；不可用时显示静态字标。</p><p hidden data-reference-source>视觉参考：用户提供的 secondeight 视频（10.1 秒）。保留蓝色轮廓拖影与追踪框的视觉语言，将原字标替换为 31Library；属于视觉近似复刻，不代表原作者的技术实现。</p></section>

    </main>
  </div>
</template>
