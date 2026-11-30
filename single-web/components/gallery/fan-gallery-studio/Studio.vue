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
    "src": "dist/fan-gallery.js"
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
    <header class="topbar"><StudioBreadcrumbs title="Fan Gallery" category="画廊" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>FAN GALLERY · 扇形画廊</span><span class="tag">悬停 / 弹性让位</span></div>
        <div class="title-row"><h1>Fan Gallery<span class="title-period">.</span></h1></div>
        <p class="intro-copy">把每一张，展开来看。<span>图片沿曲线铺陈，指尖经过，轻盈抬起。</span></p>
      </section>
      <section class="workspace" aria-label="扇形画廊工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="fan-gallery" data-library-fan-gallery></div></div>
          </div>
          <CodePanel filename="fan-gallery.html" technology="React · CSS · Spring" note="组件代码同步当前参数" detail="React 与图片已内嵌" />
        </div>
        <aside class="settings" id="controls" aria-label="扇形画廊参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">滚动至可见区域时入场一次；调整参数不重播。窄屏先压缩间距，再等比缩小。</p>
          <div class="settings-actions"><button id="replay" class="library-button" data-variant="secondary" type="button">重新入场</button></div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一条曲线，五个视角<span>每张图片都有自己的弹簧</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / FAN</div><h3>对称铺陈</h3><p>等尺寸卡片的中心沿对称曲线分布，外侧逐渐下落并向外倾斜。间距以卡宽为单位，左侧默认叠在前方。</p></article>
          <article><div class="principle-top">02 / SPACE</div><h3>整侧让位</h3><p>指针进入固定的横向槽位，卡片抬起、转正、置顶。两侧各自整体滑开，按每张旋转卡片的实际边缘计算留白。</p></article>
          <article><div class="principle-top">03 / ARRIVE</div><h3>六种抵达</h3><p>色卡展开、弧线发牌、下方升起、侧面翻转、圆弧扫入与整叠到达。时长、弹性与逐张延迟分别可调。</p></article>
        </div>
      </section>
      <DownloadGuide title="把扇形画廊，带进你的项目" description="当前参数与同一组本地图片同步交付，附 React 原组件与静态示例。" />
      <section class="integration-notes"><h2>交互与接入</h2>
        <p>鼠标按卡片静止位置的横向槽位选择；触屏轻触选择卡片，轻触外侧或取消操作可清除。Tab 聚焦，左右方向键切换，Home / End 直达两端，Escape 收回。可选 items.href 将卡片变成真实链接。移出后保留键盘焦点，失焦或窗口失去焦点时清除临时交互。</p>
        <p>默认 trigger 为 scroll，viewportStart 为 75%，once 为 true；显式保留滚动入场。可改为手动或悬停触发，通过“重新入场”主动播放。不加入自动巡演或闲置循环。减少动态效果时直接展示终态，选择反馈即时完成。重置恢复指定参数、清除选择并展示静止扇形，保留主题和页签。</p>
        <p>React 项目从 <code>./components/fan-gallery</code> 导入 <code>FanGallery</code>，传入 items 和参数，组件自动引入 CSS。静态页面引入 <code>dist/fan-gallery.css</code> 与 <code>dist/fan-gallery.js</code>，调用 <code>LibraryFanGallery.mount(element, config, items)</code>；返回 update、play、replay、finish、reset、getConfig 和 destroy。多实例独立，移除前调用 destroy；重复挂载先清理旧实例。</p>
        <p>复制代码排除公共导航与工作台；图片、React 运行时和许可内嵌，可接入已有页面。下载包内 index.html 可离线打开，Example.tsx 为本次参数的 React 用法。修改源码后运行 npm install、npm run build，静态部署无需构建。图片来自仓库 assets/images，仅供界面演示。</p>
      </section>
    </main>
  </div>
</template>
