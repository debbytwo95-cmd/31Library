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
    <header class="topbar"><StudioBreadcrumbs title="Hiring Sidebar" category="侧边栏" /></header>
    <main>
      <div class="studio-viewport">
        <section class="intro">
          <div class="eyebrow"><span>HIRING SIDEBAR · 招聘侧边栏</span><span class="tag">悬停 / 点击</span></div>
          <div class="title-row"><h1>Hiring Sidebar<span class="title-period">.</span></h1></div>
          <p class="intro-copy">切换招聘视图和岗位，查看候选人分布与当天的面试安排。</p>
        </section>
        <section class="workspace" aria-label="招聘侧边栏工作台">
          <div class="demo-column">
            <StudioToolbar prompt />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><aside class="sb" data-sidebar="hiring" aria-label="Hiring Sidebar"></aside></div>
            </div>
            <CodePanel filename="hiring-sidebar.html" technology="HTML · CSS · JavaScript" note="独立区块代码" detail="招聘 · 本地交互" />
          </div>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>切换招聘视图和岗位，查看候选人分布与当天的面试安排。菜单支持键盘操作和 Esc 关闭。数据仅在本地演示，刷新后恢复初始状态。</p>
        <p>调用 <code>LibrarySidebar.mount(root, design)</code> 挂载区块，使用 reset 复位，destroy 卸载实例。</p>
        <p hidden data-reference-source>Figma https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-4</p>
      </section>
    </main>
  </div>
</template>
