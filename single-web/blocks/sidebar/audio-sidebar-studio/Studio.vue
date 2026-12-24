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
    <header class="topbar"><StudioBreadcrumbs title="Audio Sidebar" category="侧边栏" /></header>
    <main>
      <div class="studio-viewport">
        <section class="intro">
          <div class="eyebrow"><span>AUDIO SIDEBAR · 音频制作侧边栏</span><span class="tag">悬停 / 点击 / 拖拽</span></div>
          <div class="title-row"><h1>Audio Sidebar<span class="title-period">.</span></h1></div>
          <p class="intro-copy">选择音色和引擎，控制试听进度与播放速度。</p>
        </section>
        <section class="workspace" aria-label="音频制作侧边栏工作台">
          <div class="demo-column">
            <StudioToolbar prompt />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><aside class="sb" data-sidebar="audio" aria-label="Audio Sidebar"></aside></div>
            </div>
            <CodePanel filename="audio-sidebar.html" technology="HTML · CSS · JavaScript" note="独立区块代码" detail="音频制作 · 本地交互" />
          </div>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>选择音色和引擎，控制试听进度与播放速度。菜单支持键盘操作和 Esc 关闭。数据仅在本地演示，刷新后恢复初始状态。试听使用本地合成的示例音乐，不生成语音。</p>
        <p>调用 <code>LibrarySidebar.mount(root, design)</code> 挂载区块，使用 reset 复位，destroy 卸载实例。</p>
        <p hidden data-reference-source>Figma https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-2</p>
      </section>
    </main>
  </div>
</template>
