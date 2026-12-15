<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src":"effect.js" },
  { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" },
  { "src":"../../../../assets/lab-workbench.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Data Pixel Arc" category="背景" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" data-category="background" aria-label="数据像素弧工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
            <div class="field"><div id="pixel-arc" class="library-data-pixel-arc" role="group" aria-label="数据像素弧：移动指针探测，触屏按住移动，键盘按住 Enter 或空格探测中心"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="data-pixel-arc.html" technology="HTML · CSS · JavaScript · WebGL" note="当前参数与配色同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="数据像素弧参数">
          <section class="intro"><div class="eyebrow"><span>DATA PIXEL ARC · 数据像素弧</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Data Pixel Arc</h1></div><p class="intro-copy">把光，留在像素之间。<span>固定方格组成的数据光带，随真实指针探测而明亮。</span></p></section>
          <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL</span></SettingsHeading>
          <div class="lab-actions" role="group" aria-label="光带构图"><button type="button" data-preset="band" aria-pressed="true">底部光带</button><button type="button" data-preset="arc" aria-pressed="false">弧形光带</button></div>
          <div class="pixel-controls">
<div class="pixel-control"><label for="density">网格密度<output id="density-value" for="density">89 格 / 短边</output><input id="density" type="range" min="24" max="260" step="1" value="89"></label></div>
<div class="pixel-control"><label for="dotSize">像素填充<output id="dotSize-value" for="dotSize">69 %</output><input id="dotSize" type="range" min="20" max="100" step="1" value="69"></label></div>
<div class="pixel-control"><label for="speed">波动速度<output id="speed-value" for="speed">100 %</output><input id="speed" type="range" min="0" max="100" step="1" value="100"></label></div>
<div class="pixel-control"><label for="hover">探针强度<output id="hover-value" for="hover">46 %</output><input id="hover" type="range" min="0" max="200" step="1" value="46"></label></div>
<div class="pixel-control"><label for="center">光带位置<output id="center-value" for="center">100 % 高度</output><input id="center" type="range" min="0" max="100" step="1" value="100"></label></div>
<div class="pixel-control"><label for="drop">肩部下沉<output id="drop-value" for="drop">0 % 高度</output><input id="drop" type="range" min="0" max="300" step="1" value="0"></label></div>
<div class="pixel-control"><label for="thickness">光带厚度<output id="thickness-value" for="thickness">60 % 高度</output><input id="thickness" type="range" min="2" max="120" step="1" value="60"></label></div>
<div class="pixel-control"><label for="falloff">边缘衰减指数<output id="falloff-value" for="falloff">600 %</output><input id="falloff" type="range" min="50" max="600" step="1" value="600"></label></div>
<div class="pixel-control"><label for="background">背景色</label><input id="background" type="color" value="#030308"></div>
<div class="pixel-control"><label for="baseColor">基础色</label><input id="baseColor" type="color" value="#22ff00"></div>
<div class="pixel-control"><label for="accentColor">强调色</label><input id="accentColor" type="color" value="#00ff7d"></div>
<div class="pixel-control"><label for="highlight">高光色</label><input id="highlight" type="color" value="#eafff0"></div>
          </div>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>使用 WebGL 片元着色器，以 |x| 的 1.8 次幂定义弧线，固定大小的方形像素留出间隙，亮度沿透明度变化；正弦与余弦波叠加亮度，指针探针局部提亮。默认预设为位置 100%、下沉 0%、厚度 60%、衰减指数 6；弧形预设使用 40%、90%、35%、2.5。索引与详情统一采用深色背景和荧光配色，可通过背景色参数自定义颜色。</p>
        <p hidden data-reference-source>根据用户提供的 Originkit Data Pixel Arc React / TypeScript 源码适配。保留 WebGL 片元着色器：以 |x| 的 1.8 次幂定义弧线，固定大小的方形像素留出间隙，亮度沿透明度变化；正弦与余弦波叠加亮度，指针探针局部提亮。默认构图沿用附件最终预设：位置 100%、下沉 0%、厚度 60%、衰减指数 6；弧形预设使用 40%、90%、35%、2.5。索引与详情统一采用深色背景，保留原始荧光配色；可通过背景色参数自定义颜色。</p>
        <p>鼠标进入后波动并跟随探针，移出后约 0.9 秒内回到初始静止画面；触屏或笔按住移动，释放或取消后复位，允许纵向滚动。键盘聚焦后按住 Enter 或空格从中心探测，松开恢复；聚焦本身不触发。失焦、页面隐藏及重置直接清除临时状态。系统减少动态效果时关闭时间波动与跟随缓动，保留即时探针。初始和闲置时不循环绘制。</p>
        <p>网格密度表示短边格数；像素填充为格宽百分比；速度 100% 对应着色器时间每秒推进 2.4；探针强度 100% 对应最大叠加 0.45；位置、下沉和厚度按容器高度百分比计算，衰减指数为参数除以 100。探针半径为短边的 28%，跟随速率为每秒 9，像素比最高为 2。</p>
        <p>将组件结构放入已有页面，引入一次隔离 CSS 与脚本，调用 <code>mountDataPixelArc(root, config)</code>；可通过 <code>root.libraryComponent</code> 的 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>destroy()</code> 管理实例。多实例独立；销毁释放事件、尺寸观察、动画帧与 WebGL 资源，重复挂载会先销毁旧实例。下载为可离线打开的独立 HTML，要求浏览器启用 WebGL；无 WebGL 时显示明确提示。无图片、字体或外部网络依赖。</p>
      </section>

    </main>
  </div>
</template>
