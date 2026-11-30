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
    "src": "effect.js"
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
    <header class="topbar">
      <StudioBreadcrumbs title="Hold Button" category="按钮" />
      <span class="topbar-note">A deliberate little interaction.</span>
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>HOLD BUTTON · 长按确认按钮</span><span class="tag">按压交互 · press</span></div>
        <div class="title-row"><h1>Hold Button<span class="title-period">.</span></h1></div>
        <p class="intro-copy">把一次重要操作，变成一个明确的决定。<span>按住填充，松开回弹，完成后以勾选确认。</span></p>
      </section>
      <section class="workspace" aria-label="长按确认按钮工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <button id="hold-cta" class="library-hold-button" type="button" data-appearance="light" aria-label="按住发布">
                <span class="library-hold-label library-hold-label-base" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>Hold to publish
                </span>
                <span class="library-hold-fill" aria-hidden="true"></span>
                <span class="library-hold-label library-hold-label-fill" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>Hold to publish
                </span>
                <svg class="library-hold-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                <span class="library-hold-announcement" aria-live="polite"></span>
              </button>
            </div>
          </div>
          <CodePanel filename="hold-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="按钮参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">调整停留时间与回弹节奏，观察按钮的反馈。</p>
          <div class="range-control"><label for="holdMs">长按确认时长<output id="holdMs-output" for="holdMs">1200<span>ms</span></output></label><input id="holdMs" type="range" min="500" max="3000" step="100" value="1200"></div>
          <div class="range-control"><label for="doneMs">完成态停留<output id="doneMs-output" for="doneMs">1700<span>ms</span></output></label><input id="doneMs" type="range" min="500" max="4000" step="100" value="1700"></div>
          <div class="range-control"><label for="rebound">回弹阻尼<output id="rebound-output" for="rebound">14</output></label><input id="rebound" type="range" min="8" max="36" step="1" value="14"></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一段明确的反馈<span>Press &amp; confirmation</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / HOLD</div><h3>长按触发</h3><p>按住期间，浅色胶囊中的进度自左向右线性增长，避免误操作。</p></article>
          <article><div class="principle-top">02 / RELEASE</div><h3>未完成时回弹</h3><p>中途松开，进度弹性退回，并以轻微摇晃回应。</p></article>
          <article><div class="principle-top">03 / DONE</div><h3>完成形态转换</h3><p>进度填满后，胶囊收缩为成功圆形，勾选线条随后绘出。</p></article>
        </div>
      </section>
      <DownloadGuide title="把这一份确认感，带进你的项目" description="复制独立组件代码、下载可运行 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>鼠标、触屏按住或键盘 Tab 聚焦后长按空格／Enter 均可操作。松开提前取消，页面失焦或触点取消也会清理按压状态；完成后会自动回到初态。开启系统“减少动态效果”后，仍可长按触发，但回弹与形变改为即时反馈。</p>
        <p>组件采用独立类名、原生 CSS 与 JavaScript，无额外运行库。可在页面放置多个独立按钮实例；通过 <code>button.libraryComponent.update(config)</code> 更新参数，<code>reset()</code> 重置，移除组件前调用 <code>destroy()</code>。长按完成只提供 <code>onComplete</code> 回调，示例不会实际发布数据。</p>
      </section>
    </main>
  </div>
</template>
