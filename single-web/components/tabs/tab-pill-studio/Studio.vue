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
      <StudioBreadcrumbs title="Tab Pill" category="标签页" />
      <span class="topbar-note">A little stretch between sections.</span>
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>TAB PILL · 弹性胶囊标签页</span><span class="tag">点击交互 · press</span></div>
        <div class="title-row">
          <h1>Tab Pill<span class="title-period">.</span></h1>
        </div>
        <p class="intro-copy">让切换，有一点弹性。<span>前缘先行，后缘追随，胶囊舒展后轻轻归位。</span></p>
      </section>
      <section class="workspace" aria-label="弹性胶囊标签页工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="tab-pill" class="library-tab-pill" data-appearance="light">
                <div class="library-tab-pill-bar" role="tablist" aria-label="工作空间栏目">
                  <span class="library-tab-pill-indicator" aria-hidden="true"></span>
                  <button class="library-tab-pill-tab" type="button" role="tab" aria-selected="true">Overview</button>
                  <button class="library-tab-pill-tab" type="button" role="tab" aria-selected="false"
                    tabindex="-1">Projects</button>
                  <button class="library-tab-pill-tab" type="button" role="tab" aria-selected="false"
                    tabindex="-1">Team</button>
                  <button class="library-tab-pill-tab" type="button" role="tab" aria-selected="false"
                    tabindex="-1">Settings</button>
                </div>
                <div class="library-tab-pill-panel" role="tabpanel">Overview：工作空间概览。</div>
                <div class="library-tab-pill-panel" role="tabpanel" hidden>Projects：查看项目。</div>
                <div class="library-tab-pill-panel" role="tabpanel" hidden>Team：查看团队。</div>
                <div class="library-tab-pill-panel" role="tabpanel" hidden>Settings：工作空间设置。</div>
              </div>
            </div>
          </div>
          <CodePanel filename="tab-pill.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="标签页参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">调整两条边的弹簧，再点击不同标签观察拉伸。</p>
          <div class="range-control"><label for="leadStiffness">前缘刚度<output id="leadStiffness-output"
                for="leadStiffness">620</output></label><input id="leadStiffness" type="range" min="300" max="1000"
              step="10" value="620"></div>
          <div class="range-control"><label for="leadDamping">前缘阻尼<output id="leadDamping-output"
                for="leadDamping">40</output></label><input id="leadDamping" type="range" min="15" max="60" step="1"
              value="40"></div>
          <div class="range-control"><label for="trailStiffness">后缘刚度<output id="trailStiffness-output"
                for="trailStiffness">170</output></label><input id="trailStiffness" type="range" min="80" max="400"
              step="10" value="170"></div>
          <div class="range-control"><label for="trailDamping">后缘阻尼<output id="trailDamping-output"
                for="trailDamping">19</output></label><input id="trailDamping" type="range" min="8" max="40" step="1"
              value="19"></div>
          <div class="settings-foot">单位质量为 1 · 刚度 s⁻² · 阻尼 s⁻¹</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading">
          <h2>两条边，一段弹性<span>Two edges, one springy pill</span></h2>
        </div>
        <div class="principle-grid">
          <article>
            <div class="principle-top">01 / LEAD</div>
            <h3>前缘先行</h3>
            <p>朝目标方向的一侧使用更硬的弹簧，快速接近新标签。</p>
          </article>
          <article>
            <div class="principle-top">02 / TRAIL</div>
            <h3>后缘追随</h3>
            <p>另一侧以更柔和的节奏追上，形成舒展的胶囊形变。</p>
          </article>
          <article>
            <div class="principle-top">03 / SETTLE</div>
            <h3>收拢归位</h3>
            <p>连续切换可从当前位置转向，停稳后结束动画计算。</p>
          </article>
        </div>
      </section>
      <DownloadGuide title="把这一点弹性，带进你的项目" description="复制独立组件代码、下载可运行 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>鼠标点击、触屏轻触、键盘 Enter／空格均可选择。Tab 聚焦选中项后，左右方向键循环切换，Home／End
          到达首尾。系统开启“减少动态效果”时立即切换。慢速观察仅影响工作台；重置恢复默认参数和首项，保留演示主题与预览／代码页签。</p>
        <p>放置组件 HTML、引入隔离样式，再调用 <code>LibraryTabPill.mount(root, config)</code>。返回实例提供
          <code>select(index)</code>、<code>update(config)</code>、<code>reset()</code>、<code>destroy()</code> 与
          <code>onChange(index, tab)</code> 初始化回调。多个实例独立运行，移除前调用
          <code>destroy()</code>。示例仅展示标签栏，关联内容为屏幕阅读器保留；接入实际内容时替换面板并移除面板的视觉隐藏样式。</p>
        <p>无第三方运行库，下载的 HTML 可直接打开。</p>
      </section>
    </main>
  </div>
</template>
