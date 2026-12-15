<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

const ranges = [
 ['curve','曲率',0,1.5,0.4,'',0.05], ['cardWidth','卡片宽度',100,700,250,'px',1],
 ['cardHeight','卡片高度',100,800,340,'px',1], ['gap','卡片间距',8,100,36,'px',1],
 ['radius','圆角',0,60,14,'px',1], ['momentum','惯性保留',70,98,92,'%',1],
 ['captionSize','标题字号',10,40,14,'px',1], ['numberSize','编号字号',8,24,12,'px',1],
 ['captionPadding','文字内边距',0,60,14,'px',1], ['captionFade','底部遮罩',0,1,0.55,'',0.05]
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
    <header class="topbar"><StudioBreadcrumbs title="Curved Carousel" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="曲面轮播工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="curved-carousel" class="library-curved" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="curved-carousel.html" note="代码同步当前参数" detail="图片与字体内嵌，可离线使用" />
          </div>
          <SettingsPanel aria-label="曲面轮播参数">
            <section class="intro">
              <div class="eyebrow"><span>CURVED CAROUSEL · 曲面轮播</span><span class="tag">悬停 / 拖拽 / 滑动</span></div>
              <div class="title-row"><h1>Curved Carousel<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让图像沿曲面展开。<span>拖动照片，感受弧形透视与惯性滑行。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">拖拽或使用左右方向键浏览，Home 回到初态，Escape 停止。</p>
            <label class="toggle-control" for="showCaptions"><span>显示标题</span><input id="showCaptions" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="showNumbers"><span>显示编号</span><input id="showNumbers" type="checkbox" checked><span class="toggle-track"></span></label>
            <div v-for="[id,label,min,max,value,unit,step] in ranges" :key="id" class="range-control">
              <label :for="id">{{ label }}<output :id="id + '-output'" :for="id">{{ value }}<span>{{ unit }}</span></output></label>
              <input :id="id" type="range" :min="min" :max="max" :value="value" :step="step">
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>水平拖动照片后松手，惯性逐渐收敛。支持鼠标、触屏水平滑动与左右方向键；纵向触控保留页面滚动。Home 复位，Escape 停止；取消、失焦、隐藏或离开视口停止运动。系统减少动态效果时保留直接拖拽与键盘翻页，关闭惯性。没有自动播放。</p>
        <p>Canvas 2D 将图片和文字绘制成循环纹理，再按逐列非线性坐标、透视缩放与抬升投影生成曲面。尺寸按容器宽高适配；图片保持居中裁切，标题与编号可独立关闭。</p>
        <p>使用明确高度的 .library-curved 容器，引入 carousel.css 和 effect.js，调用 LibraryCurved.mount(root, config, items)，items 含 src/title。API：update、reset、settle、resume、getConfig、getState、destroy。多实例独立，重复挂载先销毁；Vue 卸载释放监听与动画。代码文档内嵌同组图片、Inter 字体及许可，可离线使用。图片版权归原作者。</p>
        <p hidden data-reference-source>参考用户提供的 Framer CurvedCarousel 公开模块，投影公式与默认几何依据该源码适配。</p>
      </section>
    </main>
  </div>
</template>
