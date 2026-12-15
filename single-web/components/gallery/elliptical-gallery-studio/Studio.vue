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
    "src": "effect.js"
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
    <header class="topbar">
      <StudioBreadcrumbs title="Elliptical Gallery" category="画廊" />
    </header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="椭圆环绕画廊工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="elliptical-gallery" class="library-elliptical-gallery" data-appearance="light"></div></div>
          </div>
          <CodePanel filename="elliptical-gallery.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="CSS · JavaScript" />
        </div>
        <SettingsPanel aria-label="椭圆环绕画廊参数">
          <section class="intro">
            <div class="eyebrow"><span>ELLIPTICAL GALLERY · 椭圆环绕画廊</span><span class="tag">自动 / 悬停 / 拖拽</span></div>
            <div class="title-row"><h1>Elliptical Gallery<span class="title-period">.</span></h1></div>
            <p class="intro-copy">让图片，环绕而行。<span>沿椭圆穿过前景与后景，每一张图片始终朝向你。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">默认自动环绕，悬停减速放大，拖动松手后惯性滑行。纵向半径与图片宽度以画布高度为基准。重置后保持暂停。</p>
          <div class="range-control"><label for="count">图片数量<output id="count-output" for="count">17<span>张</span></output></label><input id="count" type="range" min="6" max="24" step="1" value="17"></div>
          <div class="range-control"><label for="speed">旋转速度<output id="speed-output" for="speed">8<span>°/s</span></output></label><input id="speed" type="range" min="2" max="24" step="1" value="8"></div>
          <div class="range-control"><label for="spread">水平展开<output id="spread-output" for="spread">88<span>%</span></output></label><input id="spread" type="range" min="50" max="94" step="1" value="88"></div>
          <div class="range-control"><label for="ellipse">纵向半径<output id="ellipse-output" for="ellipse">31.3<span>%</span></output></label><input id="ellipse" type="range" min="15" max="40" step="0.1" value="31.3"></div>
          <div class="range-control"><label for="size">图片宽度<output id="size-output" for="size">20<span>%</span></output></label><input id="size" type="range" min="8" max="20" step="0.1" value="20"></div>
          <div class="range-control"><label for="depth">透视强度<output id="depth-output" for="depth">40.7<span>%</span></output></label><input id="depth" type="range" min="0" max="50" step="0.1" value="40.7"></div>
          <div class="range-control"><label for="blur">后景模糊<output id="blur-output" for="blur">2.2<span>px</span></output></label><input id="blur" type="range" min="0" max="5" step="0.1" value="2.2"></div>
          <div class="select-control"><label for="direction">旋转方向</label><select id="direction"><option value="-1">逆时针</option><option value="1">顺时针</option></select></div>
          <div class="settings-actions"><button id="play" class="library-button" data-variant="secondary" type="button">继续旋转</button><button id="pause" class="library-button" data-variant="ghost" type="button">暂停旋转</button></div>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>在椭圆里，感受纵深<span>图片始终朝向屏幕</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / ORBIT</div><h3>一条椭圆</h3><p>图片按自身长宽比等角排列，开场由内向外旋入，之后沿同一轨道持续环绕，中心保持留白。</p></article>
          <article><div class="principle-top">02 / DEPTH</div><h3>近清远柔</h3><p>前景放大且清晰，后景缩小、淡出、轻微模糊并降低饱和度。层级随深度变化。</p></article>
          <article><div class="principle-top">03 / INTERACT</div><h3>停驻与牵引</h3><p>悬停使轨道减速停驻，当前图片放大，后景图片放大更多；拖动改变角度，松手按速度滑行后回到巡航。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>交互与接入</h2>
        <p>画布采用 1440×900 的视口比例。轨道中心、上下留白、纵向半径和图片宽度按画布高度换算，横向半径取宽度的 44%（最多 700px）。图片默认宽度为画布高度的 20%，可调至 13.9% 等尺寸以改变图片大小与间距。窄竖屏画布（如手机）使用 10 张图片，横向半径为宽度的 105%，两侧超出画布，画布至少 840px 高。</p>
        <p hidden data-reference-source>画布沿用原站 1440×900 视口比例。轨道中心、上下留白、纵向半径和图片宽度按画布高度换算，横向半径取宽度的 44%（最多 700px）。图片默认宽度为画布高度的 20%，比原站的 13.9% 更大；调到 13.9% 时，图片大小和间距与原站一致。窄竖屏画布（如手机）按原站手机版：取 10 张图片，横向半径为宽度的 105%，两侧超出画布，画布至少 840px 高。</p>
        <p>打开后图片在约 1.1 秒内由内向外旋入，随后自动旋转。悬停或 Tab 聚焦图片使轨道减速停驻，当前图片在 340ms 内放大并恢复清晰；移出恢复旋转。鼠标或触屏水平拖拽改变相位，松手保留拖拽速度并逐渐回到巡航速度，触屏纵向仍可滚动页面。触屏轻触图片放大停驻，再次轻触或轻触空白处释放。鼠标点击图片或空格切换暂停与继续，左右键步进，Home／Escape 复位并暂停。重置恢复默认参数、保留主题与页签，点击参数区“继续旋转”恢复。</p>
        <p>页面失焦、隐藏、代码页签或滚出视口时暂停；恢复可见后继续。减少动态效果时取消开场、自动旋转、惯性和放大过渡，保留拖动和键盘操作。不添加中央文案、卡片标签、图标或链接。</p>
        <p>放置 <code>.library-elliptical-gallery</code> 容器，引入一次 CSS 和脚本，调用 <code>LibraryEllipticalGallery.mount(root,config,items)</code>，<code>items</code> 为 <code>{src,alt,ratio}</code> 列表，缺少比例时按图片加载尺寸。提供 <code>update/reset/pause/resume/getConfig/destroy</code>，多实例独立；删除节点前调用 destroy 清理事件、动画和观察器。重复挂载自动销毁旧实例。</p>
        <p>原生 HTML、CSS、JavaScript、ResizeObserver 与 IntersectionObserver，无第三方运行库。示例图片存放在仓库 <code>assets/images/</code>，可供其他项目复用；代码文档与下载示例以 data URI 内嵌同一组图片，同步当前参数、方向及主题，下载 HTML 可直接打开。示例图片仅作界面演示，版权归原作者，正式使用前请替换或确认授权。</p>
        <p hidden data-reference-source>参考来源：<a href="https://www.melius.com/?ref=minimal.gallery" target="_blank" rel="noreferrer">Melius 首页图片环绕</a>。轨道比例、透视、速度、开场旋入、悬停减速放大与拖拽惯性按原站脚本复刻，沿用本次会话已要求的自动播放。</p>
      </section>
    </main>
  </div>
</template>
