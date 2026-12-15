<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['cardWidth','卡片宽度',160,560,350,'px'], ['cardHeight','卡片高度',140,560,375,'px'],
  ['gap','卡片间距',0,80,10,'px'], ['curvature','边缘拉伸',0,200,70,'%'], ['corner','卡片圆角',0,60,0,'px'],
  ['momentum','惯性',0,100,60,'%'], ['smoothing','跟随平滑',4,100,14,'%'],
  ['dragSpeed','拖拽速度',30,300,100,'%'], ['wheelSpeed','滚轮速度',20,300,100,'%'],
  ['speed','流动速度',5,300,60,'px/s'],
  ['introDuration','开场时长',35,50,42,'s'], ['introRing','开场圆环半径',60,500,190,'px'], ['introCard','开场卡片宽度',30,260,120,'px']
];
const display = (id, value) => id === 'introDuration' ? (value / 10).toFixed(1) : value;
useStudioRuntime([{ "src":"effect.js" },{ "src":"../../../../assets/copy-springs.js" },{ "src":"../../../../assets/delivery.js" },{ "src":"app.js" }]);
</script>
<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Arc Flow Gallery" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="弧流画廊工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="arc-flow-gallery" class="library-arc-flow" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="arc-flow-gallery.html" technology="WebGL · JavaScript" note="代码同步当前参数" detail="纯图片，无运行库依赖，可离线使用" />
          </div>
          <SettingsPanel aria-label="弧流画廊参数">
            <section class="intro">
              <div class="eyebrow"><span>ARC FLOW GALLERY · 弧流画廊</span><span class="tag">拖拽 / 滚动 / 点击</span></div>
              <div class="title-row"><h1>Arc Flow Gallery<span class="title-period">.</span></h1></div>
              <p class="intro-copy">向两侧，张开画面。<span>图片排成一条横向长廊，越靠边缘越被拉高，拖动或点开任意一张。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">拖拽、滚轮或方向键浏览，点击图片放大。尺寸以 1200 × 800px 画面为基准，随容器等比适配。</p>
            <div class="settings-actions"><button id="play-intro" class="library-button" data-variant="secondary" type="button">重播圆环开场</button></div>
            <label class="toggle-control" for="clickOpen"><span>点击放大</span><input id="clickOpen" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="autoIntro"><span>打开时播放开场</span><input id="autoIntro" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="autoScroll"><span>自动流动</span><input id="autoScroll" type="checkbox" checked><span class="toggle-track"></span></label>
            <div class="select-control"><label for="direction">流动方向</label><select id="direction"><option value="left">向左</option><option value="right">向右</option></select></div>
            <div v-for="[id,label,min,max,value,unit] in ranges" :key="id" class="range-control">
              <label :for="id">{{ label }}<output :id="id + '-output'" :for="id">{{ display(id,value) }}<span>{{ unit }}</span></output></label>
              <input :id="id" type="range" :min="min" :max="max" :value="value" step="1">
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>图片按固定间距排成一条可循环的横向长廊，每张卡片用 WebGL 绘制为 64 段网格，顶点高度按离画面中心的横向距离平方放大，越靠两侧越高，中心保持原比例。横向拖拽或触屏滑动移动长廊，松手按速度继续滑行并衰减；滚轮在卡片带内横纵向均可滚动，Ctrl+滚轮保留缩放；左右方向键按一张卡片步进，Home 回初始位置，Enter 或空格放大居中图片。轻点图片从当前弧形位置放大到画面中央，点击背景、图片或关闭按钮，以及 Escape 收回原位。</p>
        <p>页面打开时自动播放圆环开场：12 张卡片先围成小圆环旋转 600°，收拢成一叠，再沿横向展开并放大到长廊尺寸，同时底色淡出；开场时暂不响应拖拽，「重播圆环开场」可再次播放，「打开时播放开场」关闭后挂载即为长廊。自动流动默认开启，开场结束后按设定速度持续移动，拖拽和放大时让位于手势，结束后继续。触屏保留纵向页面滚动。取消、失焦、页面隐藏或离开视口时停止临时运动；减少动态效果时跳过开场、关闭惯性与平滑，放大直接切换。</p>
        <p>卡片宽高、间距、圆角、开场圆环半径与开场卡片宽度为 1200 × 800px 基准下的 px，按容器等比缩放；边缘拉伸 100% 表示画面边缘高度为中心的 2 倍；惯性为松手速度保留程度，跟随平滑为每 16.667ms 向目标位置靠近的比例；拖拽、滚轮速度为位移倍率；流动速度为基准 px/s；开场时长单位为秒。重置恢复默认参数并回到初始位置、继续自动流动，保留主题与页签。封面移入时开始流动，移出复位。</p>
        <p>Vue 3 + Vite 接入，独立效果为原生 HTML、CSS、JavaScript 与 WebGL，无第三方运行库；不支持 WebGL 或上下文丢失时自动改用 Canvas 2D 分条绘制。引入 gallery.css、effect.js，放置有明确高度的 <code>.library-arc-flow</code> 容器，调用 <code>LibraryArcFlow.mount(root, config, items)</code>；图片项含 src、alt。返回 update、playIntro、reset、settle、resume、getConfig、inspect、destroy；autoIntro 开启时挂载即播放开场，playIntro 可重播。多实例独立，重复挂载先销毁旧实例，移除时调用 destroy 清理事件、动画、纹理和观察器。交付内嵌同一组图片与关闭图标，可离线使用。</p>
        <p hidden data-reference-source>参考 Framer 站点 <a href="https://cmsarcflowgallery.framer.website/" target="_blank" rel="noreferrer">CMS Arc Flow Gallery</a> 的公开页面与运行模块：沿用其顶点曲率公式、64 段网格、圆环开场时间轴、拖拽惯性与平滑参数、点击放大过渡；与原页一样加载即播放开场并持续自动流动（按用户要求），去除视频与标签文字，图片改用仓库公共图片。</p>
      </section>
    </main>
  </div>
</template>
