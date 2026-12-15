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
    <header class="topbar"><StudioBreadcrumbs title="Tactical Button" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="战术按钮工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field">
                <button id="tactical-cta" class="library-tactical-button" type="button" data-size="large" data-appearance="light" aria-label="Button">
                  <span class="library-tactical-background" aria-hidden="true"></span>
                  <span class="library-tactical-label" aria-hidden="true"><span class="library-tactical-measure">Button</span><span class="library-tactical-text">Button</span></span>
                  <span class="library-tactical-corner" data-corner="tl" aria-hidden="true"></span>
                  <span class="library-tactical-corner" data-corner="bl" aria-hidden="true"></span>
                  <span class="library-tactical-corner" data-corner="br" aria-hidden="true"></span>
                  <span class="library-tactical-corner" data-corner="tr" aria-hidden="true"></span>
                </button>
              </div>
            </div>
            <CodePanel filename="tactical-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
          </div>
          <SettingsPanel aria-label="战术按钮参数">
            <section class="intro">
              <div class="eyebrow"><span>TACTICAL BUTTON · 战术按钮</span><span class="tag">悬停解码 · hover / press</span></div>
              <div class="title-row"><h1>Tactical Button<span class="title-period">.</span></h1></div>
              <p class="intro-copy">四角展开，文字解码。<span>靠近时释放边界，离开后归于静止。</span></p>
            </section>
            <SettingsHeading />
            <p class="settings-intro">调整边角展开、文字解码与配色。</p>
            <label for="label">按钮文字</label><input id="label" type="text" maxlength="80" value="Button">
            <label for="size">尺寸</label><select id="size"><option value="large">L · 标准</option><option value="medium">M · 紧凑</option></select>
            <div class="range-control"><label for="travel">边角外扩<output id="travel-output" for="travel">4<span>px</span></output></label><input id="travel" type="range" min="0" max="12" step="1" value="4"></div>
            <div class="range-control"><label for="duration">运动时长<output id="duration-output" for="duration">600<span>ms</span></output></label><input id="duration" type="range" min="0" max="1500" step="50" value="600"></div>
            <div class="range-control"><label for="scrambleMs">解码时长<output id="scrambleMs-output" for="scrambleMs">600<span>ms</span></output></label><input id="scrambleMs" type="range" min="0" max="2000" step="50" value="600"></div>
            <label for="background">底板颜色</label><input id="background" type="color" value="#18181c">
            <label for="foreground">文字颜色</label><input id="foreground" type="color" value="#ffffff">
            <label for="cornerColor">四角颜色</label><input id="cornerColor" type="color" value="#e2e2e6">
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>边界与解码<span>Frame &amp; decode</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / FRAME</div><h3>错峰展开</h3><p>四个 8px 边框片段依次向外移动，底板同时内收并轻微模糊。L 外扩 4px，M 外扩 2px；无闲置动画。</p></article>
          <article><div class="principle-top">02 / DECODE</div><h3>从乱码回到文字</h3><p>600ms 内由左到右逐字恢复，空格保留。独立测量层固定原文宽度，无障碍名称始终保持原文。</p></article>
          <article><div class="principle-top">03 / RESTORE</div><h3>结束与取消</h3><p>解码完成后静止，移出时四角回收、文字立即复原。触屏松手、操作取消、窗口失焦时清除临时状态。</p></article>
        </div>
      </section>
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>使用原生 CSS 与 JavaScript，并接入 Vue 3 + Vite 工作台。引入交付样式与脚本后，每个实例调用 <code>LibraryTacticalButton.mount(button, config)</code>，支持 <code>update(config)</code>、<code>reset()</code>、<code>destroy()</code>。业务动作监听原生 <code>click</code>；Tab 聚焦展开，Enter／空格激活，触屏按压展开。减少动态效果时关闭乱码、位移、缩放与模糊，保留透明度反馈。四角为组件边框结构，无图片或图标依赖；交付内嵌 Inter 字体与许可，示例可离线运行。</p>
        <p hidden data-reference-source>参考 Till Janek 的 Framer Tactical Button 源码，适配为原生 CSS 与 JavaScript，并接入 Vue 3 + Vite 工作台。引入交付样式与脚本后，每个实例调用 <code>LibraryTacticalButton.mount(button, config)</code>，支持 <code>update(config)</code>、<code>reset()</code>、<code>destroy()</code>。业务动作监听原生 click；Tab 聚焦展开，Enter／空格激活，触屏按压展开。减少动态效果时关闭乱码、位移、缩放与模糊，保留透明度反馈。四角为组件边框结构，无图片或图标依赖；交付内嵌 Inter 字体与许可，示例可离线运行。</p>
      </section>
    </main>
  </div>
</template>
