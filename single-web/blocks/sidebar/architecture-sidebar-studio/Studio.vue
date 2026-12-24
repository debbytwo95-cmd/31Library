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
    <header class="topbar"><StudioBreadcrumbs title="Architecture Sidebar" category="侧边栏" /></header>
    <main>
      <div class="studio-viewport">
        <section class="intro">
          <div class="eyebrow"><span>ARCHITECTURE SIDEBAR · 建筑项目侧边栏</span><span class="tag">悬停 / 点击</span></div>
          <div class="title-row"><h1>Architecture Sidebar<span class="title-period">.</span></h1></div>
          <p class="intro-copy">切换项目，展开图纸目录，查看图纸版本与审阅状态。</p>
        </section>
        <section class="workspace" aria-label="建筑项目侧边栏工作台">
          <div class="demo-column">
            <StudioToolbar prompt />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><aside class="sb" data-sidebar="architecture" aria-label="Architecture Sidebar"></aside></div>
            </div>
            <CodePanel filename="architecture-sidebar.html" technology="HTML · CSS · JavaScript" note="独立区块代码" detail="建筑项目 · 本地交互" />
          </div>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>切换项目，展开图纸目录，查看图纸版本与审阅状态。菜单支持键盘操作和 Esc 关闭。数据仅在本地演示，刷新后恢复初始状态。</p>
        <p>调用 <code>LibrarySidebar.mount(root, design)</code> 挂载区块，使用 reset 复位，destroy 卸载实例。</p>
        <p hidden data-reference-source>Figma https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-9</p>
      </section>
    </main>
  </div>
</template>
