<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['cardWidth','卡片宽度',180,420,224,'px'], ['aspect','卡片宽高比',120,220,147,'%'],
  ['ringRadius','圆环半径',600,1200,680,'px'], ['corner','卡片圆角',0,28,6,'px'],
  ['arcTop','弧顶位置',20,65,59,'%'], ['sensitivity','转动灵敏度',5,30,12,'°/100px'],
  ['friction','惯性保留',80,97,90,'%'], ['hoverTravel','悬停转动',0,15,7,'°'], ['speed','播放速度',1,12,4,'°/s']
];
useStudioRuntime([{ "src":"effect.js" },{ "src":"../../../../assets/copy-springs.js" },{ "src":"../../../../assets/delivery.js" },{ "src":"app.js" }]);
</script>
<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Arc Ring Gallery" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="弧环画廊工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="arc-ring-gallery" class="library-arc-ring" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="arc-ring-gallery.html" note="代码同步当前参数" detail="纯图片，无运行库依赖，可离线使用" />
          </div>
          <SettingsPanel aria-label="弧环画廊参数">
            <section class="intro">
              <div class="eyebrow"><span>ARC RING GALLERY · 弧环画廊</span><span class="tag">悬停 / 拖拽 / 滚动</span></div>
              <div class="title-row"><h1>Arc Ring Gallery<span class="title-period">.</span></h1></div>
              <p class="intro-copy">沿着弧线，展开图像。<span>横向图片围成大圆环，自动流转，也由你的操作推动。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">拖动或滚轮转动圆环。尺寸以 1280px 宽画面为基准，随容器等比适配。</p>
            <label class="toggle-control" for="autoplay"><span>自动播放</span><input id="autoplay" type="checkbox" checked><span class="toggle-track"></span></label>
            <div v-for="[id,label,min,max,value,unit] in ranges" :key="id" class="range-control">
              <label :for="id">{{ label }}<output :id="id + '-output'" :for="id">{{ value }}<span>{{ unit }}</span></output></label>
              <input :id="id" type="range" :min="min" :max="max" :value="value" step="1">
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>16 张横向图片以 22.5° 间隔围成圆环，画面裁切出上方弧线，图片随圆环一起转动。悬停随真实指针轻微转动，移出收回；鼠标或触屏横向拖拽，拖拽时暂停自动播放，松手后惯性衰减并恢复自动流转；滚轮转动、左右方向键步进、Home 回初态、Escape 停止。触屏保留纵向页面滚动。默认自动转动 4°/s，可调速度或关闭；键盘操作暂停至焦点离开。取消、失焦、隐藏、离开视口或切换代码时暂停，返回预览或重新可见时恢复。减少动态效果时停止自动播放、惯性和悬停偏移，保留直接操作。</p>
        <p hidden data-reference-source>16 张横向图片以 22.5° 间隔围成圆环，画面裁切出上方弧线，图片随圆环一起转动。不包含参考页的标题、按钮和图片文字。悬停随真实指针轻微转动，移出收回；鼠标或触屏横向拖拽，拖拽时暂停自动播放，松手后惯性衰减并恢复自动流转；滚轮转动、左右方向键步进、Home 回初态、Escape 停止。触屏保留纵向页面滚动。默认自动转动 4°/s，可调速度或关闭；键盘操作暂停至焦点离开。取消、失焦、隐藏、离开视口或切换代码时暂停，返回预览或重新可见时恢复。减少动态效果时停止自动播放、惯性和悬停偏移，保留直接操作。</p>
        <p>卡片宽度与圆环半径按 1280px 基准等比适配；宽高比以百分比表示（147% 即 1.47:1）；弧顶位置为容器高度百分比；灵敏度为基准每 100px 位移对应角度，惯性保留为每 16.667ms 速度保留百分比。重置恢复默认尺寸和位置并暂停播放，保留主题与页签，可重新打开自动播放。封面移入播放，移出停止并复位。</p>
        <p>Vue 3 + Vite 接入，独立效果为原生 HTML、CSS、JavaScript，无第三方运行库。引入 gallery.css、effect.js，放置有明确高度的 <code>.library-arc-ring</code> 容器，调用 <code>LibraryArcRing.mount(root, config, items)</code>；图片项含 src、alt。返回 update、reset、settle、resume、getConfig、inspect、destroy；多实例独立，重复挂载先销毁旧实例，移除时调用 destroy 清理事件、动画和 ResizeObserver。交付内嵌同一组图片，可离线使用。</p>
        <p hidden data-reference-source>参考 <a href="https://www.details.so/mcp" target="_blank" rel="noreferrer">Details MCP</a> 页面及用户截图，独立实现圆环排布。原页持续转动和滚动推动已观察；按用户要求启用默认自动播放。新增拖拽、键盘和触屏操作为本项目适配。</p>
      </section>
    </main>
  </div>
</template>
