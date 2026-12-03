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
    <header class="topbar"><StudioBreadcrumbs title="Direction Aware Selection" category="文字" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>DIRECTION AWARE SELECTION · 方向感知选择</span><span class="tag">悬停 / 按压</span></div>
        <div class="title-row"><h1>Direction Aware Selection<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让文字，成为可选择的图层。<span>手写提示轻轻指向姓名，透明选框随真实操作弹性舒展。</span></p>
      </section>
      <section class="workspace" aria-label="方向感知选择工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="direction-selection" class="library-direction-selection" data-appearance="light"></div></div>
          </div>
          <CodePanel filename="direction-aware-selection.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="方向感知选择参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">经过姓名或项目名称，唤起透明弹性选框。姓名上方显示手写提示与箭头。</p>
          <div class="range-control"><label for="text">展示文字</label><input id="text" type="text" value="Hi, I'm Evelyn Gao. I build 31Library for developers and designers." maxlength="120"></div>
          <div class="range-control"><label for="name">姓名选区</label><input id="name" type="text" value="Evelyn Gao" maxlength="60"></div>
          <div class="range-control"><label for="project">项目选区</label><input id="project" type="text" value="31Library" maxlength="60"></div>
          <div class="range-control"><label for="hint">手写提示</label><input id="hint" type="text" value="hover here" maxlength="60"></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="color">选框颜色</label><input id="color" type="color" value="#3074fe"></div>
          <div class="range-control"><label for="duration">响应时长<output id="duration-output" for="duration">320<span>ms</span></output></label><input id="duration" type="range" min="100" max="1000" step="10" value="320"></div>
          <div class="range-control"><label for="bounce">选框回弹<output id="bounce-output" for="bounce">0.15</output></label><input id="bounce" type="range" min="0" max="0.4" step="0.01" value="0.15"></div>
          <div class="range-control"><label for="padding">水平外扩<output id="padding-output" for="padding">10<span>px</span></output></label><input id="padding" type="range" min="4" max="20" step="1" value="10"></div>
          <div class="toggle-row"><label for="showSize">显示尺寸</label><input id="showSize" type="checkbox" checked></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一个选框，跟随方向<span>从文字到图层</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / ENTER</div><h3>手写提示</h3><p>hover here 以手写字与弯曲箭头指向 Evelyn Gao。经过姓名或项目名时，提示淡出，透明选框弹性舒展。</p></article>
          <article><div class="principle-top">02 / SELECT</div><h3>共享弹性选框</h3><p>选框在不同词之间移动并调整尺寸，四角手柄保持清晰；下方标签显示文字的真实宽高，单位 px。</p></article>
          <article><div class="principle-top">03 / REST</div><h3>离开即静止</h3><p>移出后清除选区。初始与闲置时只保留文字；参数变化不自动播放交互。</p></article>
        </div>
      </section>
      <DownloadGuide title="把方向选择，带进你的项目" description="独立组件、完整 HTML 示例与提示词，均同步当前参数。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>正文保持完整句子与标点，姓名 Evelyn Gao 和项目名 31Library 可选择；透明选框不填色、不改变文字颜色，尺寸标签保留蓝底白字。Tab 聚焦，左右方向键及 Home / End 在选区间移动；Enter、空格或轻触选择，Escape 清除。触屏不模拟悬停方向。移出、取消、失焦、页面隐藏或切换代码页签时清除状态并恢复提示，减少动态效果时直接切换。重置恢复默认参数与静止初态，保留主题和页签。</p>
        <p>放置 <code>.library-direction-selection</code> 容器，引入一次 CSS 和脚本，再调用 <code>LibraryDirectionSelection.mount(root, config)</code>。实例提供 <code>update(config)</code>、<code>reset()</code> 与 <code>destroy()</code>；支持多实例，重复挂载自动清理旧实例，移除前请销毁。</p>
        <p>原生 HTML、CSS、JavaScript 与 ResizeObserver，无第三方运行库。工作台通过 HTTP 运行；下载 HTML 内嵌同一效果、Inter 和 Caveat 字体及各自许可，可直接打开，中文使用系统字体。四角手柄属于选区内容，手绘箭头属于文字标注插图。</p>
      </section>
    </main>
  </div>
</template>
