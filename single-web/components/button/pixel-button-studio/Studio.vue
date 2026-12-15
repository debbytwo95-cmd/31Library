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
    <header class="topbar"><StudioBreadcrumbs title="Pixel Button" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="像素流光按钮工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <button id="pixel-cta" class="library-pixel-button" type="button"><canvas aria-hidden="true"></canvas><span class="library-pixel-label">Get Started</span></button>
            </div>
          </div>
          <CodePanel filename="pixel-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <SettingsPanel aria-label="像素流光按钮参数">
          <section class="intro">
            <div class="eyebrow"><span>PIXEL BUTTON · 像素流光按钮</span><span class="tag">鼠标交互 · hover / press</span></div>
            <div class="title-row"><h1>Pixel Button<span class="title-period">.</span></h1></div>
            <p class="intro-copy">让每一次经过，都闪烁。<span>像素径向显现，流光沿边缘汇聚。</span></p>
          </section>
          <SettingsHeading />
          <p class="settings-intro">调节像素密度、扩散节奏与流光配色。</p><label for="mode">像素效果</label><select id="mode"><option value="hover">悬停显现 · On Hover</option><option value="always">始终显示 · Always</option></select><label for="label">按钮文字</label><input id="label" type="text" maxlength="80" value="Get Started"><div class="range-control"><label for="width">按钮宽度<output id="width-output" for="width">226<span>px</span></output></label><input id="width" type="range" min="180" max="400" step="2" value="226"></div><div class="range-control"><label for="height">按钮高度<output id="height-output" for="height">56<span>px</span></output></label><input id="height" type="range" min="40" max="90" step="2" value="56"></div><div class="range-control"><label for="radius">圆角<output id="radius-output" for="radius">28<span>px</span></output></label><input id="radius" type="range" min="0" max="60" step="1" value="28"></div><div class="range-control"><label for="gap">像素间距<output id="gap-output" for="gap">5<span>px</span></output></label><input id="gap" type="range" min="3" max="12" step="1" value="5"></div><div class="range-control"><label for="size">像素尺寸<output id="size-output" for="size">1.5<span>px</span></output></label><input id="size" type="range" min="1" max="4" step="0.5" value="1.5"></div><div class="range-control"><label for="revealMs">显现时长<output id="revealMs-output" for="revealMs">500<span>ms</span></output></label><input id="revealMs" type="range" min="100" max="1500" step="50" value="500"></div><div class="range-control"><label for="beamSeconds">流光周期<output id="beamSeconds-output" for="beamSeconds">3<span>s</span></output></label><input id="beamSeconds" type="range" min="1" max="10" step="0.5" value="3"></div><label for="color">主色</label><input id="color" type="color" value="#00ff44"><label for="color2">辅助色</label><input id="color2" type="color" value="#94ffb0"><label for="background">按钮底色</label><input id="background" type="color" value="#000000"></SettingsPanel>
      </section>
      </div>
<section class="integration-notes"><h2>原理与接入</h2><p>Canvas 方形像素从指针进入点径向显现，点击从落点产生涟漪，文字保留暗色光晕。描边光线持续循环；像素支持悬停显现与始终显示两种模式。悬停模式移出收回，始终显示模式保留像素闪烁。Tab 聚焦从中心显现，Enter／空格激活；触屏按下显现、松开收回，取消与窗口失焦清除状态。减少动态效果时直接显示静态像素，无闪烁、涟漪或缩放。</p>
        <p hidden data-reference-source>依据 Framer Pixel Button 公开预览独立实现。Canvas 方形像素从指针进入点径向显现，点击从落点产生涟漪，文字保留暗色光晕。描边光线持续循环；像素支持悬停显现与始终显示两种模式。悬停模式移出收回，始终显示模式保留像素闪烁。Tab 聚焦从中心显现，Enter／空格激活；触屏按下显现、松开收回，取消与窗口失焦清除状态。减少动态效果时直接显示静态像素，无闪烁、涟漪或缩放。</p><p>引入样式和 effect.js，每个实例调用 LibraryPixelButton.mount(button, config)，支持 update(config)、reset()、destroy()。业务动作接原生 click；演示按钮不跳转。代码文档内嵌 Inter 字体及许可，可离线运行，多实例独立。</p></section></main></div></template>