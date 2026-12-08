<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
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
    <header class="topbar"><StudioBreadcrumbs title="Glyph Corona" category="背景" /></header>
    <main>
      <section class="intro"><div class="eyebrow"><span>GLYPH CORONA · 字符光冕</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Glyph Corona</h1></div><p class="intro-copy">光从标志背后溢出。<span>每一束光，都被印成一行等宽字符。</span></p></section>
      <section class="workspace lab-workspace" data-category="background" aria-label="字符光冕工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
            <div class="field"><div id="corona" class="library-glyph-corona" role="group" aria-label="字符光冕：移动指针让字符闪烁，点击发出字符涟漪；键盘聚焦后按 Enter 或空格从中心发出涟漪"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="glyph-corona.html" technology="HTML · CSS · JavaScript · WebGL" note="当前参数、标志与配色同步交付" detail="无需第三方运行库" />
        </div>
        <aside class="settings" aria-label="字符光冕参数">
          <SettingsHeading title="调试你的光冕"><span class="settings-state" id="state">WebGL</span></SettingsHeading>
          <div class="lab-actions" role="group" aria-label="播放与标志"><button id="opening" type="button">播放开场</button><button id="upload" type="button" aria-describedby="mark-file">上传标志</button><input id="mark-file" class="corona-upload" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" tabindex="-1" aria-hidden="true"></div>
          <p class="corona-file" id="mark-name" role="status">标志：31Library 站点图标</p>
          <div class="select-control"><label for="mark">标志形状</label><select id="mark"><option value="image">图片标志</option><option value="circle">圆形</option><option value="ring">圆环</option><option value="diamond">菱形</option><option value="none">无标志</option></select></div>
          <div class="toggle-row"><label for="knockout">浅色部分镂空</label><input id="knockout" type="checkbox" checked></div>
          <div class="range-control"><label for="markSize">标志高度<output id="markSize-value" for="markSize"></output></label><input id="markSize" type="range" min="0.1" max="0.4" step="0.01" value="0.2"></div>
          <div class="range-control"><label for="cell">字符行高<output id="cell-value" for="cell"></output></label><input id="cell" type="range" min="8" max="24" step="1" value="12"></div>
          <div class="range-control"><label for="reach">光束长度<output id="reach-value" for="reach"></output></label><input id="reach" type="range" min="0.3" max="1.5" step="0.01" value="0.75"></div>
          <div class="range-control"><label for="shadow">标志遮挡<output id="shadow-value" for="shadow"></output></label><input id="shadow" type="range" min="0" max="2.5" step="0.01" value="1.48"></div>
          <div class="range-control"><label for="motes">漂浮字符<output id="motes-value" for="motes"></output></label><input id="motes" type="range" min="0" max="0.06" step="0.001" value="0.016"></div>
          <div class="range-control"><label for="brightness">整体亮度<output id="brightness-value" for="brightness"></output></label><input id="brightness" type="range" min="0.4" max="1.6" step="0.01" value="1"></div>
          <div class="range-control"><label for="seed">构图种子<output id="seed-value" for="seed"></output></label><input id="seed" type="range" min="0" max="999" step="1" value="916"></div>
          <div class="toggle-row"><label for="animate">光线流转</label><input id="animate" type="checkbox" checked></div>
          <div class="range-control"><label for="speed">流转速度<output id="speed-value" for="speed"></output></label><input id="speed" type="range" min="0.2" max="3" step="0.1" value="1"></div>
          <div class="toggle-row"><label for="interactive">指针交互</label><input id="interactive" type="checkbox" checked></div>
          <div class="range-control"><label for="phrase">漂浮短语<span>大写字母、数字与 @.+#*&lt;&gt;[]=_-/|\: ，最多 32 字</span></label><input id="phrase" type="text" maxlength="32" spellcheck="false" autocomplete="off" value="31LIBRARY  LIGHT FIELD  "></div>
          <div class="range-control"><label for="background">背景色</label><input id="background" type="color" value="#000000"></div>
          <div class="range-control"><label for="ink">字符色</label><input id="ink" type="color" value="#ffffff"></div>
        </aside>
      </section>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>使用原生 WebGL 1 的两遍着色器，无第三方依赖。第一遍在四分之一分辨率上生成光：从中心向外的方向上叠加三层不同频率的值噪声（主体、细丝、发丝），长度随方向起伏，并以一个缓慢转动的扇形加强一侧；每个像素沿着回到中心的路径采样 20 次标志的柔化遮罩，穿过标志越多越暗，于是标志后方拖出清晰的光隙阴影。第二遍把画面切成等宽字符格，按格中心的光强决定点号亮度，亮处偶尔浮出漂浮短语或数字；标志轮廓外留出整格的空白边距，标志本身是近黑的面加一圈随光增强的发丝描边。</p>
        <p>图片标志默认使用仓库的 31Library 站点图标（<code>assets/icons/site-logo.png</code>），“浅色部分镂空”把图标中的白色数字从标志中挖出，只留发丝描边；也可选圆形、圆环、菱形、无标志，或上传 PNG／JPG／WebP／SVG（缩放到 512px 后以 data URI 保存）。标志轮廓由 1024px 遮罩计算精确距离场得到。字符图集用系统等宽字体绘制，不需要额外字体文件。</p>
        <p>详情默认开启“光线流转”：从开场结束后的画面起，光束持续缓慢旋转演化，少量字符偶尔重新翻动；关闭后停在当前画面。点击“播放开场”时，字符从标志向外逐圈翻动并落定为点号。鼠标移动时指针附近的字符在 1.1 秒内闪烁衰减；点击从落点发出一圈 2.2 秒内扩散消失的字符涟漪。触屏按下发出涟漪，按住滑动留下拖尾，纵向滑动仍可滚动页面；键盘聚焦后按 Enter 或空格从中心发出涟漪。封面初始静止，指针移入时流转，移出回到静止画面。重置恢复默认参数（含光线流转开启）并清除拖尾与涟漪。减少动态效果时不播放开场与流转、不发出涟漪，保留指针附近的字符闪烁。</p>
        <p>放置组件结构，引入一次隔离 CSS 与脚本，调用 <code>mountGlyphCorona(root, config)</code>；通过 <code>root.libraryComponent</code> 的 <code>update(config)</code>、<code>play(true)</code>、<code>open()</code>、<code>reset()</code>、<code>getConfig()</code>、<code>destroy()</code> 管理实例。多实例独立；<code>reset()</code> 回到开场结束的画面并保留流转设置，<code>play(false)</code> 停止流转；未流转且无交互余波时、离开视口或页面隐藏时不逐帧绘制。销毁释放事件、观察器、动画帧与 WebGL 资源。需要 WebGL；导出的标志图片以 data URI 内嵌，可离线打开。</p>
      </section>
      <DownloadGuide title="把字符光冕，带进你的项目" description="复制或下载代码文档、下载离线 HTML，或复制包含当前参数、标志与配色的提示词。" />
    </main>
  </div>
</template>
