<script setup>
import StudioToolbar from '../../../src/components/StudioToolbar.vue';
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
    "src": "light.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Fluid Glow" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" aria-label="Fluid Glow 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab"><div class="field"><div class="library-fluid-preview"><canvas id="light" aria-label="弧形光带，点击播放后开始运动"></canvas></div></div></div>
          <CodePanel filename="Fluid Glow" technology="HTML · CSS · JavaScript" note="代码同步当前参数" detail="" />
        </div>
        <SettingsPanel aria-label="光效参数">
          <section class="intro"><div class="eyebrow"><span class="tag">技术实现 · Canvas 2D</span></div><div class="title-row"><h1>Fluid Glow</h1></div><p class="intro-copy">弧线骨架、相位波动与三层辉光，调节属于你的流体光带。</p></section>
          <SettingsHeading title="调试你的参数" /><p id="state">已暂停 · Canvas 2D</p><div class="lab-actions"><button id="play" aria-pressed="false">播放光效</button><button id="layers" aria-pressed="false">拆解光轨</button></div>
<label for="speed">流速<output id="speed-value" for="speed"></output><input id="speed" type="range" min="0.1" max="2.5" step="0.05" value="1"></label>
<label for="weave">交织<output id="weave-value" for="weave"></output><input id="weave" type="range" min="0" max="1" step="0.01" value="0.65"></label>
<label for="glow">辉光<output id="glow-value" for="glow"></output><input id="glow" type="range" min="0" max="1.7" step="0.01" value="1"></label>
<label for="spacing">光线间距<output id="spacing-value" for="spacing"></output><input id="spacing" type="range" min="0" max="12" step="0.05" value="3.35"></label>
<label for="curvature">弯曲度<output id="curvature-value" for="curvature"></output><input id="curvature" type="range" min="0" max="2" step="0.01" value="1"></label>
<label for="thickness">基础粗细<output id="thickness-value" for="thickness"></output><input id="thickness" type="range" min="0.3" max="8" step="0.1" value="2.1"></label>
<label for="offset-x">水平位移<output id="offset-x-value" for="offset-x"></output><input id="offset-x" type="range" min="-720" max="720" step="2" value="0"></label>
<label for="offset-y">垂直位移<output id="offset-y-value" for="offset-y"></output><input id="offset-y" type="range" min="-300" max="300" step="2" value="0"></label>
<h3>光带粗细</h3><div class="lab-actions"><button data-width-mode="thick" aria-pressed="false">粗</button><button data-width-mode="thin" aria-pressed="true">细</button><button data-width-mode="random" aria-pressed="false">随机</button><button id="shuffle-widths" hidden>重新随机</button></div><div class="lab-actions"><button id="center-flow">位移归位</button></div>
<label for="color">光效颜色 <output id="color-value">#FF5C37</output></label><input id="color" type="color" value="#ff5c37"><div class="lab-actions" role="group" aria-label="预设颜色"><button data-color="#ff5c37" aria-pressed="true">橙</button><button data-color="#388cff" aria-pressed="false">蓝</button><button data-color="#29e1cc" aria-pressed="false">青</button><button data-color="#b56aff" aria-pressed="false">紫</button><button data-color="#ff5fbc" aria-pressed="false">粉</button></div></SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2><p>18 根光轨叠加相位波动，以离屏画布生成光带，再合成柔光、辉光和清晰核心。点击“拆解光轨”观察曲线。颜色、粗细与位移均会带入代码、示例和提示词；随机模式保留当前每根光线的宽度。</p><p>无第三方依赖与外部资源，下载 HTML 可直接打开。从代码文档中取出代码后放置完整容器，样式引入一次，在结构之后初始化。多个实例互不影响；移除前调用 <code>root.libraryComponent.destroy()</code>，<code>reset()</code> 暂停并恢复静态。</p><p>播放按钮支持鼠标、触屏与键盘，Tab 聚焦、Enter／空格激活。减少动态效果时降低速度。</p>
        <p hidden data-reference-source>播放按钮支持鼠标、触屏与键盘，Tab 聚焦、Enter／空格激活。减少动态效果时降低速度。视觉参考：uiuxarih 视频研究；这是根据画面建立的近似模型，不代表原作者的技术实现。</p></section>
      <details hidden data-reference-source class="integration-notes"><summary>查看参考视频</summary><video src="uiuxarih.mp4" controls playsinline preload="none" style="display:block;width:100%;max-width:720px;margin-top:16px;border-radius:14px" aria-label="uiuxarih 原始视觉参考"></video></details>

    </main>
  </div>
</template>
