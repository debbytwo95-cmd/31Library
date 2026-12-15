<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "dist/depth-field.js"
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
    <header class="topbar"><StudioBreadcrumbs title="Depth Field" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="纵深图场工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="depth-field" data-library-depth-field></div></div>
          </div>
          <CodePanel filename="depth-field.html" technology="React · DOM · CSS 3D" note="组件代码同步当前参数" detail="本地 React 运行时已内嵌" />
        </div>
        <SettingsPanel id="controls" aria-label="纵深图场参数">
          <section class="intro">
            <div class="eyebrow"><span>DEPTH FIELD · 纵深图场</span><span class="tag">滚动 / 连续纵深</span></div>
            <div class="title-row"><h1>Depth Field<span class="title-period">.</span></h1></div>
            <p class="intro-copy">循着好奇，向前穿行。<span>图片从画面中心浮现，在旋转中由远及近。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">默认连续穿行，滚动页面平滑加速。重置恢复默认参数并暂停；点击重新入场从空场开始。</p>
          <div class="settings-actions"><button id="replay" class="library-button" data-variant="secondary" type="button">重新入场</button><button id="pause" class="library-button" data-variant="ghost" type="button" aria-pressed="false">暂停</button></div>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>从远处，走到眼前<span>由 CSS 原生透视呈现纵深</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / EMERGE</div><h3>从空场开始</h3><p>默认仅显示图片。图片解码后从画面中心逐张淡入，前进与旋转共享入场加速，抵达间隔均衡。</p></article>
          <article><div class="principle-top">02 / DEPTH</div><h3>向前穿行</h3><p>不规则图片云持续前进，近景比远景更大，以不透明状态离开前景。圆周旋转采用统一投影比例，保持图片自然宽高比。</p></article>
          <article><div class="principle-top">03 / IMPULSE</div><h3>滚动推动</h3><p>真实页面滚动按帧合并，速度平滑上升再衰减。图片方向与到达顺序独立，避免入场和循环时形成放射队列。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>交互与接入</h2>
        <p>使用 DOM 渲染器、固定自然比例图片盒、CSS perspective 与深度排序。逐帧只更新 transform 与 opacity；视口尺寸由 ResizeObserver 缓存，滚动事件只登记来源，在动画帧读取滚动位置，不测量布局。</p>
        <p hidden data-reference-source>使用 ReactDrops Depth Field 1.4.19 原组件，保留其 DOM 渲染器、固定自然比例图片盒、CSS perspective 与深度排序。逐帧只更新 transform 与 opacity；视口尺寸由 ResizeObserver 缓存，滚动事件只登记来源，在动画帧读取滚动位置，不测量布局。</p>
        <p>鼠标滚轮、键盘及触屏引起的真实页面滚动均能推动前进，未滚动时保持设定巡航速度。按钮可用 Tab 与 Enter，暂停、重新入场和重置位于参数区。系统减少动态效果时展示静态图场，关闭连续穿行、旋转、入场和滚动推动。隐藏页面、移出可见区域与代码页签时暂停计时。</p>
        <p>React 项目从 <code>./components/depth-field</code> 导入 <code>DepthField</code>，传入图片数组与参数；CSS 随组件导入。静态页面引入 <code>dist/depth-field.css</code> 与 <code>dist/depth-field.js</code>，调用 <code>LibraryDepthField.mount(element, config, images)</code>；提供 update、pause、resume、replay、reset、setVisible、getConfig、destroy，多实例独立，移除节点前调用 destroy。重复挂载会先清理旧实例。</p>
        <p>图片来自公共 assets/images，代码文档与下载 HTML 内嵌同一组图片、Inter Variable 字体与许可，可离线打开。字体栈保留 Plus Jakarta Sans、Inter Variable、sans-serif，仓库没有 Plus Jakarta Sans 文件，实际使用本地 Inter Variable。演示链接使用仓库相对路径；离线示例将主按钮指向示例内说明。源码重新构建运行 npm install 与 npm run build，部署静态 dist 文件无需 Node。</p>
      </section>
    </main>
  </div>
</template>
