<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "../../../../assets/lab-workbench.js"
  },
  {
    "src": "globe.js",
    "type": "module"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Connected Earth" /></header>
    <main>
      <section class="intro"><div class="eyebrow"><span class="tag">技术实现 · Three.js</span></div><div class="title-row"><h1>Connected Earth</h1></div><p class="intro-copy">点阵大陆、地点标记与环绕卡片，拖拽地球探索不同的地点。</p></section>
      <section class="workspace lab-workspace no-settings" aria-label="Connected Earth 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab"><div class="field"><div class="library-earth"><header><div class="brand"><span>Connected Earth</span><p>Language separates us.<br>Sound connects us.</p></div><nav aria-label="地球交互"><button type="button" data-earth="focus" aria-pressed="false">仅看地球</button><button type="button" data-earth="pause" aria-pressed="true">开始旋转</button><button type="button" data-earth="restart">重置视角</button></nav></header><section class="hero" aria-label="点阵地球与环绕卡片"><div class="orbit" data-earth="orbit" aria-label="地点卡片"></div><div class="glass" aria-hidden="true"></div><div class="globe-position"><div class="library-earth-globe-appear"><div data-earth="globe"><div data-earth="markers"></div></div></div></div><div class="caption" data-earth="caption" aria-live="polite"></div><h1>Earth, Recorded</h1><div class="fade" aria-hidden="true"></div></section><div data-earth="error" role="alert" hidden>地球加载失败，请通过 HTTP 服务在支持 WebGL 的浏览器中打开。</div></div></div></div>
          <CodePanel filename="Connected Earth" technology="HTML · CSS · JavaScript" note="代码同步当前参数" detail="" />
        </div>

      </section>
      <section class="integration-notes"><h2>原理与使用</h2><p>使用 Three.js、OrbitControls 与本地地图采样生成点阵地球。选择地点标记可观察关联弧线，悬停或聚焦卡片会朝向对应地点。点击“开始旋转”后才连续旋转，“重置视角”恢复默认视角并暂停。</p><p>下载源码包包含 Three.js、OrbitControls、地图、字体与许可文件。解压后在该文件夹运行 <code>node serve.cjs</code>，浏览器打开 <code>http://localhost:8000</code>，需要 Node.js 和支持 WebGL 的浏览器。也可使用任意静态 HTTP 服务。复制或下载代码文档时，先从源码包将 <code>effect.js</code> 和 <code>assets/</code> 放到接入页同级；代码中的导入路径可随项目调整。</p><p>多个完整容器可独立初始化；移除前调用 <code>root.libraryComponent.destroy()</code> 清理事件、动画和 WebGL 资源。默认不自动播放，系统减少动态效果时降低旋转速度并减少缩放；Tab 访问控件，Enter／空格激活，地球方向键旋转。地点是演示数据，不包含音频播放。</p><p>视觉参考：<a href="https://www.connected.earth/" target="_blank" rel="noreferrer">connected.earth</a>。<a href="./assets/THREE-LICENSE.txt">Three.js 许可</a>随源码包提供。</p></section>
      <DownloadGuide title="带进你的项目" description="复制或下载代码文档，交给 Agent 或取出代码接入已有页面，下载示例验证效果；提示词用于辅助改编，精确效果以代码为准。" />
    </main>
  </div>
</template>
