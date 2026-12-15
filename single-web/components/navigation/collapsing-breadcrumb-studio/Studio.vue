<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/studio-controls.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Collapsing Breadcrumb" category="导航" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="折叠面包屑工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="collapsing-breadcrumb" class="library-collapsing-breadcrumb" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="collapsing-breadcrumb.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前路径与参数" detail="自然宽度 · 临界阻尼弹簧 · 逐项展开" />
          </div>
          <SettingsPanel aria-label="折叠面包屑参数">
            <section class="intro">
              <div class="eyebrow"><span>COLLAPSING BREADCRUMB · 折叠面包屑</span><span class="tag">导航交互 · hover</span></div>
              <div class="title-row"><h1>Collapsing Breadcrumb<span class="title-period">.</span></h1></div>
              <p class="intro-copy">路径收起，层级仍在。<span>空间不足时折叠中间路径，悬停或轻触后，各项沿自己的宽度逐一展开。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div class="text-control"><label for="trail">路径文字（逗号分隔）</label><input id="trail" type="text" value="Home, Workspace, Projects, Design system, Components, Breadcrumb" maxlength="500"></div>
            <div class="select-control"><label for="expandOn">展开方式</label><select id="expandOn"><option value="hover">悬停或点击</option><option value="click">仅点击</option></select></div>
            <div class="select-control"><label for="separator">分隔符</label><select id="separator"><option value="chevron">箭头</option><option value="slash">斜线</option></select></div>
            <div class="range-control"><label for="maxVisible">折叠时最多显示<output id="maxVisible-output" for="maxVisible">0<span>项</span></output></label><input id="maxVisible" type="range" min="0" max="8" step="1" value="0"></div>
            <p class="control-note">0 按容器宽度自动计算；始终保留首尾项。</p>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">440<span>px</span></output></label><input id="width" type="range" min="180" max="800" step="10" value="440"></div>
            <div class="range-control"><label for="duration">弹簧时长<output id="duration-output" for="duration">0.4<span>s</span></output></label><input id="duration" type="range" min="0.15" max="1" step="0.05" value="0.4"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>隐藏测量层读取每项自然宽度，从根节点之后依次折叠，优先保留当前位置附近的路径。悬停展开按钮 80ms 或点击／轻触展开，离开导航 320ms 后收拢。临界阻尼宽度弹簧保持反向时的速度，展开项按索引间隔 30ms 错峰，文字从 -6px 淡入；标签不会被横向压缩。</p>
        <p>展开后过长的路径可横向滚动，边缘渐隐提示剩余内容。键盘 Tab 进入展开按钮，Enter／空格展开并聚焦第一条隐藏链接；Escape、导航外点击、焦点移出或窗口失焦时收拢。触控取消清除待执行的悬停计时，不把原生滚动误判为关闭。减少动态效果时直接落定。演示链接使用页内锚点，接入时通过 items 的 href 提供实际地址。</p>
        <p>使用 Vue 3 + Vite 工作台，独立运行时采用 DOM、ResizeObserver、Web Animations API 与解析临界阻尼弹簧，无额外运行依赖。分隔箭头复用 <code>assets/icons/chevron-down.svg</code> 并旋转；图标资源缺失时保留 28px 可操作空位与可访问名称。</p>
        <p hidden data-reference-source>按用户附件的 uibrik Collapsing Breadcrumb 源码适配 Vue 3 + Vite，独立运行时使用 DOM、ResizeObserver、Web Animations API 与解析临界阻尼弹簧，无额外运行依赖。分隔箭头复用 assets/icons/chevron-down.svg 并旋转；仓库暂无省略号图标，按规范保留 28px 可操作空位与可访问名称，待补充图标。</p>
        <p>引入 <code>effect.css</code> 与 <code>effect.js</code>，调用 <code>LibraryCollapsingBreadcrumb.mount(root, config)</code>。items 支持 label、href 与公共图标 URL icon；expandOn 配置展开触发方式，maxVisible 设置可见项数，separator 设置分隔样式，width 单位 px，duration 单位秒，label 为导航可访问名称。实例提供 update、getConfig、inspect、reset、destroy；Vue 在 onMounted 挂载、onBeforeUnmount 销毁。destroy 清理观察器、事件、定时器、动画及节点，可重挂载，多实例独立。代码文档内嵌相同实现、图标、Inter 字体及许可，当前参数和主题在读取资源前截取。</p>
        <p hidden data-reference-source>引入 effect.css 与 effect.js，调用 LibraryCollapsingBreadcrumb.mount(root, config)。items 支持 label、href 与公共图标 URL icon；expandOn、maxVisible、separator 与原参考含义一致，width 单位 px，duration 单位秒，label 为导航可访问名称。实例提供 update、getConfig、inspect、reset、destroy；Vue 在 onMounted 挂载、onBeforeUnmount 销毁。destroy 清理观察器、事件、定时器、动画及节点，可重挂载，多实例独立。代码文档内嵌相同实现、图标、Inter 字体及许可，当前参数和主题在读取资源前截取。</p>
      </section>
    </main>
  </div>
</template>
