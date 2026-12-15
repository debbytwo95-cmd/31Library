<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

const ranges = [
  ['cardWidth','卡片宽度',200,480,354,'px'], ['radius','卡片圆角',0,40,16,'px'],
  ['stringLength','绳长',80,280,170,'px'], ['stringWidth','最大绳宽',1,40,24,'px'],
  ['tilt','邻卡倾角',0,30,16,'°'], ['depth','邻卡纵深',0,60,28,'°'],
  ['swing','摆动幅度',0,30,12,'°'], ['sway','摆动阻尼',5,60,25,'%'],
  ['stiffness','切换刚度',60,400,140,''], ['damping','切换阻尼',6,40,16,''],
  ['breeze','风动强度',0,100,50,'%']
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
    <header class="topbar"><StudioBreadcrumbs title="Hanging Carousel" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="悬挂轮播工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="hanging-carousel" class="library-hanging" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="hanging-carousel.html" note="代码同步当前参数" detail="图片与字体内嵌，可离线使用" />
          </div>
          <SettingsPanel aria-label="悬挂轮播参数">
            <section class="intro">
              <div class="eyebrow"><span>HANGING CAROUSEL · 悬挂轮播</span><span class="tag">悬停 / 滚动 / 点击</span></div>
              <div class="title-row"><h1>Hanging Carousel<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让作品，挂在一根线上。<span>悬停项目或滚动切换，卡片带着弹簧回弹，像钟摆一样摆动后静止。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">尺寸以 760px 高的演示区为基准，按容器等比缩放；刚度与阻尼作用于整条挂链的切换弹簧。</p>
            <div class="select-control"><label for="aspect">卡片比例</label><select id="aspect"><option value="3:2">3:2</option><option value="4:3">4:3</option><option value="1:1">1:1</option><option value="4:5">4:5</option></select></div>
            <div class="select-control"><label for="stringColor">绳线颜色</label><select id="stringColor"><option value="image">跟随图片</option><option value="ink">深色</option></select></div>
            <label class="toggle-control" for="showText"><span>显示文字</span><input id="showText" type="checkbox"><span class="toggle-track"></span></label>
            <label class="toggle-control" for="hoverSwitch"><span>悬停列表切换</span><input id="hoverSwitch" type="checkbox" checked><span class="toggle-track"></span></label>
            <div v-for="[id,label,min,max,value,unit] in ranges" :key="id" class="range-control">
              <label :for="id">{{ label }}<output :id="id + '-output'" :for="id">{{ value }}<span>{{ unit }}</span></output></label>
              <input :id="id" type="range" :min="min" :max="max" :value="value" step="1">
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>图片卡片首尾相接，串成一条循环的纵向挂链：当前项目居中，上一张与下一张从画面上下边缘斜着探出，带透视纵深。卡片之间平时不相连，顶边和底边保持平整。指针靠近两张卡片之间时，那里先出现一根细线，再长成颜色取自图片边缘的黏稠绳子，两端以内凹的细颈接入卡片；绳子和两端细颈的粗细随指针远近变化：指针在两卡之间时最粗，在卡片中央时约一半，远离后逐渐变细，细到一根线时断开。粗细变化略有延迟，变粗约 0.4 秒、变细约 0.3 秒。绳子被拉长或挂链快速移动时也会变细。整条挂链由一个弹簧驱动；每张卡片另有一个低阻尼的摆动弹簧，目标角度随挂链速度变化，并以绳子连接点为支点摆动。切换时当前卡片向上或向下摆出画面，目标卡片沿绳落入并略微过冲，停下后再摆几下回到静止。左右两侧的编号、名称、分类与年份等挂链到位后才切换，快速经过多个项目时不会逐个刷新。</p>
        <p>演示区默认隐藏文字，只显示挂链，切换项目时由屏幕阅读器播报；打开「显示文字」后，左右两侧显示编号、名称、分类与年份，右上角显示项目列表，鼠标悬停列表即切换（可关闭，关闭后需点击）。在演示区内滚动滚轮逐项前后切换，连续滚动会限制节奏，不会排队；点击露出的上下卡片前往该项；键盘聚焦后用上下或左右方向键切换，Home／End 前往首项／末项。指针在卡片附近扫过时，按经过速度给附近卡片一阵风，推动其摆动和侧移。所有输入都只重设弹簧目标，中途的新输入会从当前位置和速度平滑转向。窄屏时挂链移到列表左侧，文字移到底部说明栏；触屏可轻触项目列表或上下卡片，页面纵向滚动不受影响。系统减少动态效果时取消移动和摆动，画面与文字直接淡入切换，绳子只淡入淡出、粗细直接跟随指针，风动关闭。索引封面移入时摆到下一项，移出后摆回首项并静止。</p>
        <p>使用原生 HTML、CSS、JavaScript、requestAnimationFrame、ResizeObserver 与 Web Animations API，无第三方运行库；接入现有 Vue 3 + Vite 工作台。每帧只写入 transform 与 opacity，静止后停止循环。放入具有明确高度的 <code>.library-hanging</code> 容器，引入 CSS 与 effect.js，调用 <code>LibraryHangingCarousel.mount(root, config, items)</code>。每项包含 <code>src</code>、<code>title</code>、<code>category</code> 与 <code>year</code>；提供 <code>update(config)</code>、<code>goTo(index)</code>、<code>next()</code>、<code>prev()</code>、<code>reset()</code>、<code>settle()</code>、<code>getConfig()</code> 与 <code>destroy()</code>，切换时派发 <code>hangingchange</code> 事件。重复挂载先销毁旧实例，多实例独立。</p>
        <p>封面、实时预览和交付使用相同运行时与仓库图片；代码文档附独立 HTML 示例，图片及 Inter 字体内嵌，附字体许可。重置恢复默认参数并回到首项，保留主题与页签。</p>
        <p hidden data-reference-source>封面、实时预览和交付使用相同运行时与仓库图片；代码文档附独立 HTML 示例，图片及 Inter 字体内嵌，附字体许可。重置恢复默认参数并回到首项，保留主题与页签。动效参考 <a href="https://x.com/YousufSoomroDev/status/2088657289410687111" target="_blank" rel="noreferrer">Yousuf Soomro 发布的作品集录屏</a>；本项目为独立实现，项目名称与图片使用仓库示例内容，未复刻原视频的加载计数与圆环开场。</p>
      </section>
    </main>
  </div>
</template>
