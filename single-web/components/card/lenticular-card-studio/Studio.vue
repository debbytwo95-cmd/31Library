<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src":"effect.js" },
  { "src":"../../../../assets/studio-controls.js" },
  { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Lenticular Card" category="卡片" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="柱镜照片卡片工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="lenticular-card" class="library-lenticular" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="lenticular-card.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与图片" detail="CSS 柱镜分层 · 原生弹簧" />
          </div>
          <SettingsPanel aria-label="柱镜卡片参数">
            <section class="intro">
              <div class="eyebrow"><span>LENTICULAR CARD · 柱镜照片卡片</span><span class="tag">悬停交互 · hover</span></div>
              <div class="title-row"><h1>Lenticular Card<span class="title-period">.</span></h1></div>
              <p class="intro-copy">换个角度，看到另一面。<span>花影在细密棱纹间切换，彩虹反光随视角掠过。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div class="select-control"><label for="imageSet">图片组合<select id="imageSet"><option value="flowers">花卉与蓝天</option><option value="blur">柔焦花影</option></select></label></div>
            <div class="range-control"><label for="width">卡片宽度<output id="width-output" for="width">280<span>px</span></output></label><input id="width" type="range" min="160" max="420" step="4" value="280"></div>
            <div class="range-control"><label for="tilt">最大倾角<output id="tilt-output" for="tilt">26<span>deg</span></output></label><input id="tilt" type="range" min="0" max="45" value="26"></div>
            <div class="range-control"><label for="perspective">透视距离<output id="perspective-output" for="perspective">850<span>px</span></output></label><input id="perspective" type="range" min="400" max="1600" step="10" value="850"></div>
            <div class="range-control"><label for="pitch">棱纹间距<output id="pitch-output" for="pitch">3<span>px</span></output></label><input id="pitch" type="range" min="1" max="8" step="0.5" value="3"></div>
            <div class="range-control"><label for="sheen">彩虹反光<output id="sheen-output" for="sheen">0.55</output></label><input id="sheen" type="range" min="0" max="1" step="0.05" value="0.55"></div>
            <div class="range-control"><label for="stiffness">弹簧刚度<output id="stiffness-output" for="stiffness">180</output></label><input id="stiffness" type="range" min="60" max="400" step="10" value="180"></div>
            <div class="range-control"><label for="damping">弹簧阻尼<output id="damping-output" for="damping">22</output></label><input id="damping" type="range" min="12" max="40" value="22"></div>
            <div class="range-control"><label for="radius">卡片圆角<output id="radius-output" for="radius">14<span>px</span></output></label><input id="radius" type="range" min="0" max="40" value="14"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一张卡片，三个视角<span>Changing perspectives</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / TILT</div><h3>随手倾斜</h3><p>指针在卡片内移动，横纵坐标驱动双轴弹簧。离开后回正，静止时不运行循环。</p></article>
          <article><div class="principle-top">02 / LENTICULAR</div><h3>柔和换图</h3><p>水平视角选择三张花卉图片，相邻图片平滑淡入淡出，表面保留细密的竖向棱纹。</p></article>
          <article><div class="principle-top">03 / SPECTRUM</div><h3>光随角度</h3><p>彩虹反光、高光位置与倾角同步。间距、反光和透视均可单独调节。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>鼠标移动倾斜；触屏在卡片内拖动，松手或取消后回正；Tab 聚焦后用方向键调整，Home／Escape 回正，失焦后复位。减少动态效果时不旋转、不回弹，仍可直接换图。无自动演示。卡片宽度随容器与演示区可用高度收缩，比例固定为 0.72。</p>
        <p>引入隔离 CSS 与 effect.js，放置 <code>.library-lenticular</code> 容器并调用 <code>LibraryLenticular.mount(root, { images: [左图, 中图, 右图], ...config })</code>。实例提供 <code>update()</code>、<code>reset()</code>、<code>inspect()</code>、<code>destroy()</code>；移除前销毁，重复挂载自动清理旧实例。无第三方运行依赖，代码文档内嵌实际图片和 Inter 字体许可，可离线接入。</p>
        <p>使用 CSS 分层和弹簧运行时，接入 Vue 3 + Vite。演示采用仓库现有花卉图片，图片版权归权利人，对外使用请确认授权或替换。</p>
        <p hidden data-reference-source>参考 Kites Motion 收录的 danqi（@ohhdanqi）柱镜人像卡片视频与六帧图，以 CSS 分层和弹簧适配 Vue 3 + Vite；未取得原始源码或人像连续帧。演示采用仓库现有花卉图片，图片版权归原作者，对外使用请确认授权或替换。</p>
      </section>
    </main>
  </div>
</template>
