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
    <header class="topbar"><StudioBreadcrumbs title="Download Button" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="下载按钮工作台" data-monochrome>
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="download-component" class="library-download" data-appearance="light"></div></div>
          </div>
          <CodePanel filename="download-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <SettingsPanel aria-label="下载按钮参数">
          <section class="intro">
            <div class="eyebrow"><span>DOWNLOAD BUTTON · 下载按钮</span><span class="tag">按压交互 · press</span></div>
            <div class="title-row"><h1>Download Button<span class="title-period">.</span></h1></div>
            <p class="intro-copy">让等待，变得看得见。<span>进度铺满胶囊，数字逐位滚动，完成后轻轻切换为 Open。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">点击开始；进度中再次点击取消。受控模式由下方进度滑块推进。</p>
          <div class="select-control"><label for="label">初始文字</label><input id="label" type="text" maxlength="28" value="Download"></div>
          <div class="select-control"><label for="doneLabel">完成文字</label><input id="doneLabel" type="text" maxlength="28" value="Open"></div>
          <div class="select-control"><label for="size">按钮尺寸</label><select id="size"><option value="sm">小 · 32px</option><option value="md" selected>中 · 40px</option><option value="lg">大 · 48px</option></select></div>
          <div class="range-control"><label for="duration">模拟下载时长<output id="duration-output" for="duration">2.8<span>s</span></output></label><input id="duration" type="range" min="0.6" max="8" step="0.1" value="2.8"></div>
          <div class="range-control"><label for="resetAfter">完成态停留<output id="resetAfter-output" for="resetAfter">3<span>s</span></output></label><input id="resetAfter" type="range" min="0" max="10" step="0.5" value="3"></div>
          <div class="select-control"><label for="successColor">完成颜色</label><input id="successColor" type="color" value="#067647"></div>
          <div class="toggle-row"><label for="controlled">外部控制进度</label><input id="controlled" type="checkbox"></div>
          <div class="range-control"><label for="progress">受控下载进度<output id="progress-output" for="progress">0<span>%</span></output></label><input id="progress" type="range" min="0" max="100" step="1" value="0" disabled></div>
          <div class="settings-note">停留设为 0 时保持完成态；调整外观参数会回到初态。</div>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>从点击，到完成<span>Download &amp; open</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / START</div><h3>开始与取消</h3><p>点击、轻触或 Enter／空格开始模拟下载。下载图标下落，按钮按百分比内容收拢；再次激活或 Escape 取消。</p></article>
          <article><div class="principle-top">02 / PROGRESS</div><h3>看得见的进度</h3><p>填充从左向右推进，百分比逐位向上滚动。模拟速度先快、短暂停顿后加速；受控模式跟随真实任务的 0–1 进度。</p></article>
          <article><div class="principle-top">03 / OPEN</div><h3>完成后打开</h3><p>达到 100% 后揭示绿色勾选并切换为 Open，激活调用 onOpen。完成态停留后复位，0 秒则保持。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>本页仅演示下载状态，不发起文件请求；Open 发出打开事件，不会打开虚构文件。支持鼠标、键盘与触屏，失焦、页面隐藏、取消及销毁会清理当前下载。减少动态效果时关闭滚动、位移和缩放，模拟时长缩短为 0.6 秒。</p>
        <p>放置完整的 <code>.library-download</code> 容器，引入一次样式与脚本，调用 <code>LibraryDownloadButton.mount(root, config)</code>。接入真实下载时设置 <code>progress: 0</code>，在 <code>onDownload</code> 启动任务，通过 <code>update({ progress: 0.5 })</code> 推进，达到 1 后完成；在 <code>onCancel</code> 取消实际请求、<code>onOpen</code> 打开真实文件。组件支持 <code>reset()</code>、<code>destroy()</code> 和多实例，移除容器前请销毁实例。</p>
        <p>使用仓库独立运行时；下载与勾选使用共享图标，整枚下载图标下落，勾选采用遮罩揭示。按钮文字统一为 Inter Semibold 15px。交付内嵌同一图标和字体及字体许可，无外部运行依赖。</p>
        <p hidden data-reference-source>参考 uibrik 的用户提供源码，转为仓库独立运行时；下载与勾选使用共享图标，整枚下载图标下落，勾选采用遮罩揭示。按钮文字按仓库统一为 Inter Semibold 15px。交付内嵌同一图标和字体及字体许可，无外部运行依赖。</p>
      </section>
    </main>
  </div>
</template>
