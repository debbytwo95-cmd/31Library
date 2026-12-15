<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>
<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Shader Button" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="液态渐变按钮工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field">
                <button id="shader-cta" class="library-shader-button" type="button">
                  <canvas class="library-shader-canvas" aria-hidden="true"></canvas>
                  <span class="library-shader-glow" aria-hidden="true"></span>
                  <span class="library-shader-label">Shader Button</span>
                  <span class="library-shader-icon" aria-hidden="true"></span>
                </button>
              </div>
            </div>
            <CodePanel filename="shader-button.html" technology="HTML · CSS · WebGL 2" note="组件代码同步当前参数" detail="GLSL · JavaScript" />
          </div>
          <SettingsPanel aria-label="液态渐变按钮参数">
            <section class="intro">
              <div class="eyebrow"><span>SHADER BUTTON · 液态渐变按钮</span><span class="tag">液态流动 · hover / press</span></div>
              <div class="title-row"><h1>Shader Button<span class="title-period">.</span></h1></div>
              <p class="intro-copy">把流动的光，封进一枚按钮。<span>黄绿色带持续流动，悬停时柔和收暗。</span></p>
            </section>
            <SettingsHeading />
            <p class="settings-intro">调节渐变参数，实时渲染。</p>
        <p hidden data-reference-source class="settings-intro">原始 Liquid Gradient 参数，实时渲染。</p>
            <label for="label">按钮文字</label><input id="label" type="text" maxlength="80" value="Shader Button">
            <div class="range-control"><label for="seed">随机种子<output id="seed-output" for="seed">32<span></span></output></label><input id="seed" type="range" min="0" max="1000" step="1" value="32"></div>
            <div class="range-control"><label for="speed">流动速度<output id="speed-output" for="speed">1.6<span></span></output></label><input id="speed" type="range" min="0" max="2" step="0.01" value="1.6"></div>
            <div class="range-control"><label for="scale">图案缩放<output id="scale-output" for="scale">0.4<span></span></output></label><input id="scale" type="range" min="0.1" max="2" step="0.01" value="0.4"></div>
            <div class="range-control"><label for="amplitude">扰动幅度<output id="amplitude-output" for="amplitude">0.6<span></span></output></label><input id="amplitude" type="range" min="0" max="1" step="0.01" value="0.6"></div>
            <div class="range-control"><label for="frequency">扰动频率<output id="frequency-output" for="frequency">0.1<span></span></output></label><input id="frequency" type="range" min="0.1" max="2" step="0.01" value="0.1"></div>
            <div class="range-control"><label for="definition">细节层数<output id="definition-output" for="definition">4<span></span></output></label><input id="definition" type="range" min="3" max="10" step="1" value="4"></div>
            <div class="range-control"><label for="bands">色带密度<output id="bands-output" for="bands">2.4<span></span></output></label><input id="bands" type="range" min="0.1" max="5" step="0.1" value="2.4"></div>
            <div class="range-control"><label for="height">按钮高度<output id="height-output" for="height">72<span>px</span></output></label><input id="height" type="range" min="40" max="100" step="1" value="72"></div>
            <div class="range-control"><label for="padding">水平内边距<output id="padding-output" for="padding">48<span>px</span></output></label><input id="padding" type="range" min="12" max="64" step="1" value="48"></div>
            <div class="range-control"><label for="radius">圆角<output id="radius-output" for="radius">48<span>px</span></output></label><input id="radius" type="range" min="0" max="64" step="1" value="48"></div>
            <div class="range-control"><label for="border">描边宽度<output id="border-output" for="border">2<span>px</span></output></label><input id="border" type="range" min="0" max="6" step="0.5" value="2"></div>
            <label for="foreground">文字颜色</label><input id="foreground" type="color" value="#ffffff">
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>液态光与交互<span>Liquid &amp; light</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / LIQUID</div><h3>流动的色带</h3><p>使用种子旋转、多层正弦扰动、OKLCH 色彩插值及细腻抖动，以 WebGL 2 实时绘制四级黄绿色渐变。</p>
        <p hidden data-reference-source>保留参考 Liquid Gradient 的种子旋转、多层正弦扰动、OKLCH 色彩插值及细腻抖动，以 WebGL 2 实时绘制四级黄绿色渐变。</p></article>
          <article><div class="principle-top">02 / HOVER</div><h3>悬停收光</h3><p>默认持续流动；真实悬停、键盘聚焦或触屏按压时，渐变与内光晕在 400ms 内降至 40% 不透明度，文字始终保持清晰。</p></article>
          <article><div class="principle-top">03 / FLOW</div><h3>持续流动</h3><p>移出后恢复亮度，色带沿当前时间继续流动。预览不可见、切换代码或页面隐藏时暂停；减少动态效果时保留静态收暗。</p></article>
        </div>
      </section>
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>使用 Vue 3 + Vite 与独立 DOM 运行时。引入样式与脚本，为每个 <code>button</code> 调用 <code>LibraryShaderButton.mount(button, config)</code>，支持 <code>update(config)</code>、<code>reset()</code>、<code>setPaused(boolean)</code>、<code>destroy()</code>。业务动作监听原生 <code>click</code>；Enter／空格激活，触屏按住收暗、松手恢复亮度。默认持续流动，文字使用 Inter 15px / 600。右箭头使用公共 <code>assets/icons/arrow-right.svg</code>，20px 大小，继承文字颜色。无外部网络依赖，交付内嵌 GLSL、同一份箭头、Inter 字体与许可，可离线运行；浏览器需要 WebGL 2，不支持时保留静态深绿按钮。销毁释放事件、观察器、动画及 GPU 资源。</p>
        <p hidden data-reference-source>参考 Shouvik Biswas 的 Framer Shader Button，适配 Vue 3 + Vite 与独立 DOM 运行时。引入样式与脚本，为每个 button 调用 <code>LibraryShaderButton.mount(button, config)</code>，支持 <code>update(config)</code>、<code>reset()</code>、<code>setPaused(boolean)</code>、<code>destroy()</code>。业务动作监听原生 click；Enter／空格激活，触屏按住收暗、松手恢复亮度。按用户要求保留参考的默认持续流动，文字统一 Inter 15px / 600。右箭头直接使用公共 assets/icons/arrow-right.svg，20px 大小，继承文字颜色。不依赖 React、Framer 或外部网络，交付内嵌 GLSL、同一份箭头、Inter 字体与许可，可离线运行；浏览器需要 WebGL 2，不支持时保留静态深绿按钮。销毁释放事件、观察器、动画及 GPU 资源。</p>
      </section>
    </main>
  </div>
</template>
