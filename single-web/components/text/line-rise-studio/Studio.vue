<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { src:'effect.js' },
  { src:'../../../../assets/copy-springs.js' },
  { src:'../../../../assets/delivery.js' },
  { src:'app.js' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Line-by-line Rise" category="文字" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>LINE-BY-LINE RISE · 逐行上升</span><span class="tag">悬停 / 点击</span></div>
        <div class="title-row"><h1>Line-by-line Rise<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让每一行，依次抵达。<span>自然换行的文字，从各自的裁切窗口中逐行升起。</span></p>
      </section>
      <section class="workspace" aria-label="逐行上升工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="line-rise" class="library-line-rise" data-appearance="light">
                <button class="library-line-rise-trigger" type="button" aria-label="Good interfaces reveal themselves one line at a time.，重新播放逐行上升"><span class="library-line-rise-content" aria-hidden="true">Good interfaces reveal themselves one line at a time.</span></button>
              </div>
            </div>
          </div>
          <CodePanel filename="line-rise.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生排版 · Web Animations API" />
        </div>
        <aside class="settings" aria-label="逐行上升参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">悬停或点击文字重播；调整参数后保持静止，等待下一次操作。</p>
          <div class="range-control"><label for="text">展示文字</label><input id="text" type="text" value="Good interfaces reveal themselves one line at a time." maxlength="400"></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="width">段落宽度<output id="width-output" for="width">13<span>em</span></output></label><input id="width" type="range" min="6" max="24" step="0.5" value="13"></div>
          <div class="range-control"><label for="duration">单行时长<output id="duration-output" for="duration">0.45<span>s</span></output></label><input id="duration" type="range" min="0.1" max="2" step="0.05" value="0.45"></div>
          <div class="range-control"><label for="stagger">行间延迟<output id="stagger-output" for="stagger">0.08<span>s</span></output></label><input id="stagger" type="range" min="0" max="0.5" step="0.01" value="0.08"></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>逐行裁切，依次升起<span>从真实换行到错峰落定</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / LAYOUT</div><h3>跟随排版分行</h3><p>使用当前字体与容器宽度测量真实换行。字体加载、宽度和字号变化后重新分行，不自动播放。</p></article>
          <article><div class="principle-top">02 / RISE</div><h3>从行底部升起</h3><p>每行置于独立裁切窗口，内容从下方 100% 位移至原位。后一行按行间延迟依次开始。</p></article>
          <article><div class="principle-top">03 / REST</div><h3>完整静止显示</h3><p>初始与结束时完整显示文字。移出、取消、失焦时复位；减少动态效果时直接显示最终状态。</p></article>
        </div>
      </section>
      <DownloadGuide title="把逐行上升，带进你的项目" description="复制独立组件代码、下载可离线打开的 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>鼠标进入或点击文字播放；键盘 Tab 聚焦后按 Enter／空格、触屏轻触也可重播。移出、取消、失焦和页面隐藏时恢复完整文字。主题、页签及参数切换不自动播放；重置保留主题与当前页签。</p>
        <p>放置交付结构，引入一次 CSS 和脚本，调用 <code>LibraryLineRise.mount(root, config)</code>。实例提供 <code>play()</code>、<code>reset()</code>、<code>update(config)</code> 和 <code>destroy()</code>。多个实例独立运行，重复挂载自动清理旧实例；销毁时释放动画、事件与尺寸观察。</p>
        <p>Vue 工作台与独立交付共用浏览器 Range 分行和 Web Animations API，无第三方运行库。默认字号 32px、宽度 13em、行高 1.4、单行 0.45s、行间延迟 0.08s；缓动为 cubic-bezier(.23,1,.32,1)。内嵌 Inter Semibold 字体及许可，中文使用系统字体回退。容器变窄时重新自然换行；下载 HTML 可离线打开。</p>
      </section>
    </main>
  </div>
</template>
