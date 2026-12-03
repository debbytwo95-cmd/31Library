<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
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
    <header class="topbar"><StudioBreadcrumbs title="Fade In Left to Right" category="文字" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>FADE IN LEFT TO RIGHT · 从左向右渐显</span><span class="tag">悬停 / 点击</span></div>
        <div class="title-row"><h1>Fade In Left to Right<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让文字，顺着光出现。<span>柔和的遮罩边缘由左向右掠过，让整行文字渐渐显现。</span></p>
      </section>
      <section class="workspace" aria-label="从左向右渐显工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="fade-left-to-right" class="library-fade-left-to-right" data-appearance="light">
                <button class="library-fade-left-to-right-trigger" type="button" aria-label="Revealed with a soft edge，重新显现文字"><span class="library-fade-left-to-right-text" aria-hidden="true">Revealed with a soft edge</span></button>
              </div>
            </div>
          </div>
          <CodePanel filename="fade-left-to-right.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="从左向右渐显参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">悬停或点击文字重播；调整参数后保持静止，等待下一次操作。</p>
          <div class="range-control"><label for="text">展示文字</label><input id="text" type="text" value="Revealed with a soft edge" maxlength="160"></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="duration">揭示时长<output id="duration-output" for="duration">0.9<span>s</span></output></label><input id="duration" type="range" min="0.1" max="5" step="0.1" value="0.9"></div>
          <div class="range-control"><label for="softness">柔边宽度<output id="softness-output" for="softness">30<span>%</span></output></label><input id="softness" type="range" min="0" max="100" step="1" value="30"></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>用柔边，揭示文字<span>渐变遮罩的三个阶段</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / REST</div><h3>完整停驻</h3><p>初始完整显示文字，不自动播放。真实悬停、点击、轻触或键盘激活后开始。</p></article>
          <article><div class="principle-top">02 / SWEEP</div><h3>柔边扫过</h3><p>遮罩边缘从负柔边宽度移动至 100%，以 ease-in-out 缓动从左向右揭示整段文字。</p></article>
          <article><div class="principle-top">03 / SETTLE</div><h3>清晰落定</h3><p>完成后移除遮罩并停止动画。移出、取消或失焦时完整复位，不继续循环。</p></article>
        </div>
      </section>
      <DownloadGuide title="把柔边渐显，带进你的项目" description="复制独立组件代码、下载可离线打开的 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>鼠标进入文字或点击时播放，键盘 Tab 聚焦后按 Enter／空格、触屏轻触也可重播。重复操作从头开始，不累积动画。移出、取消、失焦或页面隐藏后恢复完整文字；参数、主题及页签切换均不自动播放。系统开启减少动态效果时直接显示完整文字。文字过长时自然换行，遮罩按整段文字的宽度推进。</p>
        <p>放置交付结构，引入一次 CSS 和脚本，调用 <code>LibraryFadeLeftToRight.mount(root, config)</code>。实例提供 <code>play()</code>、<code>reset()</code>、<code>update(config)</code> 和 <code>destroy()</code>。多个实例独立运行；重复挂载自动清理旧实例，移除容器前调用 destroy 清理事件和动画。</p>
        <p>Vue 工作台与独立交付共用原生 CSS 渐变遮罩和 JavaScript 效果，无第三方运行库。默认字号 20px、时长 0.9s、柔边宽度 30%；宽度单位是文字容器的百分比。交付内嵌 Inter Semibold 字体和许可，中文使用系统字体回退。工作台通过 Vite 服务运行，下载 HTML 可离线打开。</p>
      </section>
    </main>
  </div>
</template>
