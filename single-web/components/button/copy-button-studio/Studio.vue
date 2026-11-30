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
      <StudioBreadcrumbs title="Copy Button" category="按钮" />
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>COPY BUTTON · 复制按钮</span><span class="tag">按压交互 · press</span></div>
        <div class="title-row"><h1>Copy Button<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让复制，有一个清晰的回应。<span>文字向上滚动，勾选轻轻弹出，按钮随内容舒展。</span></p>
      </section>
      <section class="workspace" aria-label="复制按钮工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="copy-command" class="library-copy-command" data-appearance="light">
                <button class="library-copy-button" type="button" aria-label="复制内容">
                  <span class="library-copy-icons" aria-hidden="true"><span class="library-copy-icon library-copy-original"></span><span class="library-copy-icon library-copy-success"></span></span>
                  <span class="library-copy-roll" aria-hidden="true"><span class="library-copy-words"><span class="library-copy-word">Copy</span><span class="library-copy-word">Copied</span></span></span>
                </button>
                <span class="library-copy-status" role="status" aria-live="polite"></span>
              </div>
            </div>
          </div>
          <CodePanel filename="copy-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="复制按钮参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">调整完成态停留时间与文字的回弹节奏。</p>
          <div class="range-control"><label for="doneMs">完成态停留<output id="doneMs-output" for="doneMs">1800<span>ms</span></output></label><input id="doneMs" type="range" min="500" max="4000" step="100" value="1800"></div>
          <div class="range-control"><label for="stiffness">文字弹簧刚度<output id="stiffness-output" for="stiffness">260</output></label><input id="stiffness" type="range" min="120" max="600" step="10" value="260"></div>
          <div class="range-control"><label for="damping">文字弹簧阻尼<output id="damping-output" for="damping">20</output></label><input id="damping" type="range" min="12" max="36" step="1" value="20"></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一次复制，三层反馈<span>Copy &amp; confirmation</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / COPY</div><h3>真实复制</h3><p>鼠标点击、触屏轻触或键盘激活后，将示例内容 npm i motion-kit 写入剪贴板。</p></article>
          <article><div class="principle-top">02 / CONFIRM</div><h3>滚动与弹出</h3><p>写入成功后，复制图标缩小转出，绿色勾选弹入；Copy 滚动为 Copied，文字容器宽度同步弹性展开。</p></article>
          <article><div class="principle-top">03 / RETURN</div><h3>自然回到初态</h3><p>完成态停留后，文字、宽度与图标回到原位；再次复制会重新计时，移出封面或重置时立即复位。</p></article>
        </div>
      </section>
      <DownloadGuide title="把复制反馈，带进你的项目" description="复制独立组件代码、下载可运行 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>支持鼠标、触屏，以及 Tab 聚焦后的 Enter／空格激活。演示区只展示按钮，示例复制内容为 npm i motion-kit，接入时可通过配置中的 command 修改。默认静止；系统开启“减少动态效果”时直接切换状态。复制失败时通过状态提示告知。剪贴板 API 需要 HTTPS 或 localhost，其他环境尝试浏览器的传统复制能力。</p>
        <p>将交付代码的结构放入目标页面，引入一次样式和脚本，再调用 <code>LibraryCopyButton.mount(root, config)</code>。多实例独立运行，支持 <code>update(config)</code>、<code>reset()</code> 与 <code>destroy()</code>，移除实例前请销毁。修改参数、页面失焦或离开会清理临时状态。复制及下载中内嵌仓库的 copy.svg、check.svg 和 Inter 字体，无外部运行库。</p>
        
      </section>
    </main>
  </div>
</template>
