<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

const ranges = [
  ['size','图片尺寸',60,180,120,'px'], ['gap','图片间距',4,40,40,'px'],
  ['amplitude','波浪高度',0,65,44,'px'], ['wavelength','波浪长度',300,1200,680,'px'],
  ['ripple','细波高度',0,24,14,'px'], ['separation','双排距离',140,380,380,'px'],
  ['radius','图片圆角',0,32,12,'px'], ['momentum','惯性保留',80,98,94,'%'],
  ['hoverScale','悬停缩放',100,120,108,'%'], ['speed','播放速度',8,100,32,'px/s']
];
useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Waveflow Carousel" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="波浪轮播工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="waveflow-carousel" class="library-waveflow" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="waveflow-carousel.html" note="代码同步当前参数" detail="图片与字体内嵌，可离线使用" />
          </div>
          <SettingsPanel aria-label="波浪轮播参数">
            <section class="intro">
              <div class="eyebrow"><span>WAVEFLOW CAROUSEL · 波浪轮播</span><span class="tag">悬停 / 拖拽 / 滑动</span></div>
              <div class="title-row"><h1>Waveflow Carousel<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让图像，沿着波浪相遇。<span>纯图片双排自动流动，拖动作品，改变画面的节奏。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">双排自动流动，可独立拖拽。尺寸以桌面为基准，小屏与较矮的面板等比适配。</p>
            <label class="toggle-control" for="autoplay"><span>自动播放</span><input id="autoplay" type="checkbox" checked><span class="toggle-track"></span></label>
            <div class="select-control"><label for="direction">播放方向</label><select id="direction"><option value="opposite">双排反向</option><option value="same">双排同向</option></select></div>
            <div class="select-control"><label for="layout">波浪排列</label><select id="layout"><option value="mirror">镜像</option><option value="parallel">平行</option><option value="offset">错相</option></select></div>
            <div v-for="[id,label,min,max,value,unit] in ranges" :key="id" class="range-control">
              <label :for="id">{{ label }}<output :id="id + '-output'" :for="id">{{ value }}<span>{{ unit }}</span></output></label>
              <input :id="id" type="range" :min="min" :max="max" :value="value" step="1">
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>纯图片双排自动流动，不显示中央标题、说明或图片文字。正弦曲线与二次谐波叠加形成起伏；镜像模式将下排波形翻转，平行模式保持同向，错相模式将下排错开四分之一周期。图片到达边界后循环接续，播放速度以桌面基准 px/s 调节，可选同向或反向。</p>
        <p>鼠标或触屏水平拖拽任意一排，拖拽时暂停播放，松手惯性衰减后继续。纵向手势保留页面滚动，悬停或键盘聚焦轻微放大。左右方向键移动该排，Home 复位，Escape 停止当前运动；键盘操作时暂停，焦点离开后继续。取消、失焦、页面隐藏或离开视口会暂停，重新可见时恢复；重置后停在初态，可重新打开自动播放。系统减少动态效果时停止自动播放、惯性、平滑位移与缩放，保留直接拖拽和键盘操作。索引封面移入播放，移出复位。</p>
        <p>使用原生 HTML、CSS、JavaScript、requestAnimationFrame、ResizeObserver 与 IntersectionObserver，无第三方运行库；接入现有 Vue 3 + Vite 工作台。放入具有明确高度的 <code>.library-waveflow</code> 容器，引入 CSS 与 effect.js，调用 <code>LibraryWaveflow.mount(root, config, items)</code>。每项包含 <code>src</code> 和辅助技术可读的 <code>title</code>，画面不显示文字；提供 <code>update(config)</code>、<code>reset()</code>、<code>settle()</code>、<code>resume()</code>、<code>getConfig()</code> 与 <code>destroy()</code>，重复挂载先销毁旧实例，多实例独立。</p>
        <p>封面、实时预览和交付使用相同运行时与仓库图片。代码文档附独立 HTML 示例，图片及 Inter 字体内嵌，附字体许可。重置恢复默认参数和初始位置，保留主题与页签。</p>
        <p hidden data-reference-source>封面、实时预览和交付使用相同运行时与仓库图片。代码文档附独立 HTML 示例，图片及 Inter 字体内嵌，附字体许可。重置恢复默认参数和初始位置，保留主题与页签。视觉参考为 <a href="https://www.framer.com/marketplace/components/waveflow-carousel/" target="_blank" rel="noreferrer">Interface Studio 的 Waveflow Carousel</a> 公开预览；本项目为独立实现，未使用付费组件源码。</p>
      </section>
    </main>
  </div>
</template>
