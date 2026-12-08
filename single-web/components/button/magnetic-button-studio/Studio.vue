<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "../../../../assets/button-runtime.js"
  },
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "app.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Magnetic Button" category="按钮" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>INTERACTION STUDY — 001</span><span class="tag">鼠标交互 · hover / press</span></div>
        <div class="title-row"><h1>Magnetic Button<span class="title-period">.</span></h1></div>
        <p class="intro-copy">一点引力，让交互更有吸引力。<span>靠近、跟随、轻轻回弹，探索一个有触感的按钮。</span></p>
      </section>
      <section id="playground" class="workspace" aria-label="磁吸按钮交互工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field library-magnetic-field" id="field"><div class="center-mark" aria-hidden="true"></div><div class="attraction-ring" id="attraction-ring" aria-hidden="true"><span id="radius-label">r = 130px</span></div><button class="mag library-magnetic-button" type="button" id="mag"><span class="mag-label library-magnetic-label" id="mag-label"><span id="button-text">Get started</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg></span></button><span class="click-ripple library-magnetic-ripple" id="click-ripple" aria-hidden="true"></span></div>
          </div>
          <CodePanel filename="magnetic-button.html" technology="HTML · CSS · JavaScript" note="参数与下方设置实时同步" detail="原生实现 · 字体内嵌" />
        </div>
        <aside class="settings" aria-label="交互参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">每一点变化，都有不同的手感。</p>
          <div class="preset-group" role="group" aria-label="弹簧预设"><button data-preset="default" class="selected" aria-pressed="true">默认</button><button data-preset="soft" aria-pressed="false">轻盈</button><button data-preset="snappy" aria-pressed="false">紧致</button></div>
          <div class="range-control"><label for="radius">吸附半径 <output id="radius-output" for="radius">130<span>px</span></output></label><input type="range" id="radius" min="70" max="220" step="5" value="130"><div class="range-labels"><span>近一点</span><span>远一点</span></div></div>
          <div class="range-control"><label for="strength">吸附强度 <output id="strength-output" for="strength">32<span>%</span></output></label><input type="range" id="strength" min="10" max="60" step="1" value="32"><div class="range-labels"><span>克制</span><span>明显</span></div></div>
          <div class="spring-controls"><div class="range-control"><label for="stiffness">弹簧刚度 <output id="stiffness-output" for="stiffness">170</output></label><input type="range" id="stiffness" min="80" max="400" step="10" value="170"></div><div class="range-control"><label for="damping">阻尼系数 <output id="damping-output" for="damping">13</output></label><input type="range" id="damping" min="6" max="35" step="1" value="13"></div></div>
          <div class="range-control corner-control"><label for="cornerRadius">圆角 <output id="cornerRadius-output" for="cornerRadius">28<span>px</span></output></label><input type="range" id="cornerRadius" min="0" max="28" step="1" value="28"></div>
          <div class="toggle-row"><label for="show-radius">显示吸附范围</label><input class="switch" type="checkbox" id="show-radius"></div>
          <div class="settings-foot"><span></span> 所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles" id="principles"><div class="section-heading"><h2>微小动作，三层细节<span>The anatomy of attraction</span></h2><span class="section-index">01 — 03</span></div><div class="principle-grid">
        <article><div class="principle-top"><span>01 / APPROACH</span><img class="principle-art design-icon" src="../../../../assets/icons/principle-approach.svg" width="55" alt=""></div><h3>靠近，自然被吸引</h3><p>进入吸附范围，按钮向光标轻轻偏移。<br>距离越近，引力越清晰。</p></article>
        <article><div class="principle-top"><span>02 / FOLLOW</span><img class="principle-art design-icon" src="../../../../assets/icons/principle-follow.svg" width="55" height="30" alt=""></div><h3>跟随，多一点层次</h3><p>按钮与文字以不同幅度追随光标，<br>在平面里，创造细微的空间感。</p></article>
        <article><div class="principle-top"><span>03 / RELEASE</span><img class="principle-art design-icon" src="../../../../assets/icons/principle-release.svg" width="55" height="30" alt=""></div><h3>离开，弹性回到原点</h3><p>弹簧模拟带来柔和的回弹与停顿，<br>每次交互，都有一个轻盈的落点。</p></article>
      </div></section>
      <DownloadGuide id="guide" title="把这份引力，带进你的作品" description="复制或下载代码文档，交给 Agent 或取出代码接入已有页面，或下载可直接打开的示例。提示词可用于辅助改编，精确效果以代码为准。" />
    </main>
  </div>
  
  <div class="toast" id="toast" role="status" aria-live="polite"><img class="library-icon design-icon" data-library-icon="check" src="../../../../assets/icons/check.svg" width="14" height="14" alt=""><span></span></div>
</template>
