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
    <header class="topbar"><StudioBreadcrumbs title="Pagination" category="导航" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="滚动分页工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="pagination" class="library-pagination" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="pagination.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前页码与参数" detail="固定槽位 · 数字滚动 · 跳页输入" />
          </div>
          <SettingsPanel aria-label="分页参数">
            <section class="intro">
              <div class="eyebrow"><span>PAGINATION · 滚动分页</span><span class="tag">导航交互 · press</span></div>
              <div class="title-row"><h1>Pagination<span class="title-period">.</span></h1></div>
              <p class="intro-copy">翻页时，位置保持。<span>胶囊在固定槽位间滑动，页码像里程表一样滚动；展开跳页框，直达下一站。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div class="range-control"><label for="total">总页数<output id="total-output" for="total">24<span>页</span></output></label><input id="total" type="range" min="1" max="200" step="1" value="24"></div>
            <div class="range-control"><label for="defaultPage">初始页码<output id="defaultPage-output" for="defaultPage">6<span>页</span></output></label><input id="defaultPage" type="range" min="1" max="200" step="1" value="6"></div>
            <div class="range-control"><label for="siblings">两侧相邻页<output id="siblings-output" for="siblings">1<span>页</span></output></label><input id="siblings" type="range" min="0" max="4" step="1" value="1"></div>
            <div class="range-control"><label for="boundaries">边界页数<output id="boundaries-output" for="boundaries">1<span>页</span></output></label><input id="boundaries" type="range" min="1" max="3" step="1" value="1"></div>
            <div class="select-control"><label for="size">组件尺寸</label><select id="size"><option value="sm">Small · 32px</option><option value="md" selected>Medium · 36px</option><option value="lg">Large · 40px</option></select></div>
            <div class="select-control"><label for="jump">跳页输入</label><select id="jump"><option value="true">开启</option><option value="false">关闭</option></select></div>
            <div class="range-control"><label for="duration">弹簧时长<output id="duration-output" for="duration">0.35<span>s</span></output></label><input id="duration" type="range" min="0.15" max="1.2" step="0.05" value="0.35"></div>
            <div class="range-control"><label for="width">容器宽度<output id="width-output" for="width">520<span>px</span></output></label><input id="width" type="range" min="180" max="800" step="10" value="520"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>使用 Vue 3 + Vite 工作台，独立运行时采用 DOM、ResizeObserver、Web Animations API 与临界阻尼弹簧。固定槽位算法让当前页及相邻页组成连续区间，在接近末尾时切换到首端边界页；切换总页数或槽位参数会重新布局。每个数字位置从右对齐，只有变化的位数滚动，向前翻页向上、向后翻页向下。页码宽度按总页数预留，翻页不改变整体宽度；跳页框主动展开时允许变宽。</p>
        <p hidden data-reference-source>按用户提供的 uibrik Pagination 源码适配 Vue 3 + Vite，使用独立 DOM、ResizeObserver、Web Animations API 与临界阻尼弹簧。保持原参考的固定槽位算法：当前页及相邻页组成连续区间，在接近末尾时切换到首端边界页；切换总页数或槽位参数会重新布局。每个数字位置从右对齐，只有变化的位数滚动，向前翻页向上、向后翻页向下。页码宽度按总页数预留，翻页不改变整体宽度；跳页框主动展开时允许变宽。</p>
        <p>点击页码、前后箭头或用 Tab、Enter／空格翻页。跳页按钮使用公共 <code>assets/icons/dots.svg</code>（Tabler 三点图标），并保留「Jump to a page」可访问名称；聚焦输入框后输入数字，Enter 或失焦提交，Escape 取消。跳页自动限制在 1 到总页数。触控支持轻触；触控取消、窗口失焦或隐藏页面会取消编辑并收敛动画。容器小于 352px 或放不下全部槽位时显示紧凑的「当前页 / 总页数」及前后箭头；减少动态效果时直接落定。无自动翻页或模拟操作。</p>
        <p hidden data-reference-source>点击页码、前后箭头或用 Tab、Enter／空格翻页。跳页按钮使用参考组件的 Tabler 三点图标，来自公共 assets/icons/dots.svg，并保留「Jump to a page」可访问名称；聚焦输入框后输入数字，Enter 或失焦提交，Escape 取消。跳页自动限制在 1 到总页数。触控支持轻触；触控取消、窗口失焦或隐藏页面会取消编辑并收敛动画。容器小于 352px 或放不下全部槽位时显示紧凑的「当前页 / 总页数」及前后箭头；减少动态效果时直接落定。无自动翻页或模拟操作。</p>
        <p>引入 effect.css 与 effect.js 后调用 LibraryPagination.mount(root, config)，通过 pagination:change 事件或 onPageChange 回调接入真实内容。page 与 onPageChange 提供受控模式；不传 page 时由实例管理页码，defaultPage 为初始值。total、siblings、boundaries 单位为页，duration 为秒，width 为 px；size 为 sm／md／lg，label 为导航可访问名称。实例支持 update、go、getConfig、inspect、reset、destroy。destroy 清理事件、动画、观察器及帧循环，支持独立多实例与重挂载。Vue onMounted 挂载，onBeforeUnmount 销毁。文档内嵌同一效果实现、公共箭头、省略号、Tabler MIT 许可、Inter 字体及许可，仅交付组件。</p>
      </section>
    </main>
  </div>
</template>
