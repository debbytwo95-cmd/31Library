<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{ src:'effect.js' }, { src:'../../../../assets/copy-springs.js' }, { src:'../../../../assets/delivery.js' }, { src:'app.js' }]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Research Sidebar" category="侧边栏" /></header>
    <main>
      <div class="studio-viewport">
        <section class="intro">
          <div class="eyebrow"><span>RESEARCH SIDEBAR · 研究侧边栏</span><span class="tag">悬停 / 点击</span></div>
          <div class="title-row"><h1>Research Sidebar<span class="title-period">.</span></h1></div>
          <p class="intro-copy">展开笔记本，查看研究记录。<span>点击底部的模型、来源或账户，在侧栏内切换选项。</span></p>
        </section>
        <section class="workspace" aria-label="研究侧边栏工作台">
          <div class="demo-column">
            <StudioToolbar prompt />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><aside id="research-sidebar" class="rs" aria-label="Research"></aside></div>
            </div>
            <CodePanel filename="research-sidebar.html" technology="HTML · CSS · JavaScript" note="独立区块代码" detail="笔记本折叠 · 浮层切换" />
          </div>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击 Climate policy 展开或折叠目录。通过搜索筛选笔记和历史记录，按 Esc 关闭菜单。模型、来源与账户只在当前实例内切换，不发起请求或跳转。</p>
        <p>调用 <code>LibraryResearchSidebar.mount(root, config)</code> 挂载到带有 rs 类的 aside。使用 update 修改参数，reset 还原交互状态，destroy 释放监听。</p>
        <p hidden data-reference-source>用户提供的研究侧边栏 · Logoipsum，企业标识来自 https://svgl.app/directory/ai</p>
      </section>
    </main>
  </div>
</template>
