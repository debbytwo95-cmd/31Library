<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{ src:'../sidebar.js' }, { src:'effect.js' }, { src:'../../../../assets/copy-springs.js' }, { src:'../../../../assets/delivery.js' }, { src:'../studio.js' }]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Model Evaluation Sidebar" category="侧边栏" /></header>
    <main>
      <div class="studio-viewport">
        <section class="intro">
          <div class="eyebrow"><span>MODEL EVALUATION SIDEBAR · 模型评测侧边栏</span><span class="tag">悬停 / 点击 / 输入</span></div>
          <div class="title-row"><h1>Model Evaluation Sidebar<span class="title-period">.</span></h1></div>
          <p class="intro-copy">选择参与评测的模型，搜索最近的运行记录并对比结果。</p>
        </section>
        <section class="workspace" aria-label="模型评测侧边栏工作台">
          <div class="demo-column">
            <StudioToolbar prompt />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><aside class="sb" data-sidebar="evaluation" aria-label="Model Evaluation Sidebar"></aside></div>
            </div>
            <CodePanel filename="evaluation-sidebar.html" technology="HTML · CSS · JavaScript" note="独立区块代码" detail="模型评测 · 本地交互" />
          </div>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>选择参与评测的模型，搜索最近的运行记录并对比结果。菜单支持键盘操作和 Esc 关闭。数据仅在本地演示，刷新后恢复初始状态。</p>
        <p>调用 <code>LibrarySidebar.mount(root, design)</code> 挂载区块，使用 reset 复位，destroy 卸载实例。</p>
        <p hidden data-reference-source>Figma https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-6</p>
      </section>
    </main>
  </div>
</template>
