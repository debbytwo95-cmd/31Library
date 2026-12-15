<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { src:'effect.js' },
  { src:'../../../../assets/copy-springs.js' },
  { src:'../../../../assets/delivery.js' },
  { src:'../../../../assets/studio-controls.js' },
  { src:'app.js' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Plucked Underline" category="文字" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="拨弦下划线工作台" data-monochrome>
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><nav id="plucked-underline" class="library-plucked-underline" data-appearance="light" aria-label="拨弦链接示例"></nav></div>
          </div>
          <CodePanel filename="plucked-underline.html" technology="HTML · CSS · JavaScript · SVG" note="组件代码同步当前参数" detail="CSS linear() · 宽度决定振动时长" />
        </div>
        <SettingsPanel aria-label="拨弦下划线参数">
          <section class="intro">
            <div class="eyebrow"><span>PLUCKED UNDERLINE · 拨弦下划线</span><span class="tag">悬停交互</span></div>
            <div class="title-row"><h1>Plucked Underline<span class="title-period">.</span></h1></div>
            <p class="intro-copy">轻轻经过，拨动一根弦。<span>短链接清脆，长链接低缓；文字不动，弦线余振。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <div class="range-control"><label for="words">链接文字（逗号分隔）</label><input id="words" type="text" value="Bio, Work, Notes, Archive, Projects, Get in touch" maxlength="500" aria-describedby="links-help"></div>
          <div class="range-control"><label for="hrefs">链接地址（逗号分隔）</label><input id="hrefs" type="text" value="#bio, #work, #notes, #archive, #projects, #contact" maxlength="2400" aria-describedby="links-help"></div>
          <p class="settings-help" id="links-help">最多 12 个链接，每项 40 字；地址按顺序对应。工作台点击只显示选择结果，复制和下载保留真实链接行为。</p>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="msPerPixel">每像素振动时长<output id="msPerPixel-output" for="msPerPixel">13<span>ms/px</span></output></label><input id="msPerPixel" type="range" min="5" max="22" step="1" value="13"></div>
          <div class="range-control"><label for="depthLimit">弯曲深度上限<output id="depthLimit-output" for="depthLimit">5<span>px</span></output></label><input id="depthLimit" type="range" min="2" max="8" step="0.5" value="5"></div>
          <div class="range-control"><label for="strokeWidth">弦线粗细<output id="strokeWidth-output" for="strokeWidth">1.5<span>px</span></output></label><input id="strokeWidth" type="range" min="0.5" max="3" step="0.5" value="1.5"></div>
          <div class="range-control"><label for="gap">链接间距<output id="gap-output" for="gap">4<span>px</span></output></label><input id="gap" type="range" min="0" max="32" step="1" value="4"></div>

          <p id="selection-status" class="settings-note" aria-live="polite"></p>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>每一个链接，都有自己的音长<span>Pluck, ring, settle</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / PLUCK</div><h3>从经过处展开</h3><p>鼠标进入后，首次真实移动才触发。拨弦点限制在宽度的 15%–85%，裁切窗口从该点向两侧打开；滚动到静止指针下不会误触发。</p></article>
          <article><div class="principle-top">02 / RING</div><h3>长弦振得更慢</h3><p>宽度乘以每像素时长，限制在 400–1200ms；弯曲深度从宽度 ÷ 18 得出。固定贝塞尔路径仅缩放纵轴，以 linear() 衰减曲线越过平直位置并往返。</p></article>
          <article><div class="principle-top">03 / SETTLE</div><h3>收起仍有余振</h3><p>移出后用 110ms 收起下划线，余振在收拢期间继续。键盘聚焦立即显示平直线；触屏与笔在按下时拨弦，振动结束后停留 400ms 再收起。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>默认不自动演示。鼠标每次进入后只拨弦一次，退出再进入可重拨；触屏或笔按下拨弦，点击仍遵循原生链接。工作台为方便调参拦截跳转并在参数区显示选择结果。Tab 显示焦点环和平直下划线，Enter 激活原生链接。触屏取消、窗口失焦、离页和重置清除临时状态；系统减少动态效果时立即显隐，不播放振荡。</p>
        <p>放置 <code>nav.library-plucked-underline</code>，引入一次隔离样式和脚本，再调用 <code>LibraryPluckedUnderline.mount(root, config)</code>。实例提供 <code>update(config)</code>、<code>reset()</code>、<code>inspect()</code>、<code>destroy()</code>；支持多实例，移除容器前销毁以清理监听、ResizeObserver、触屏计时器和 CSS 过渡。设置自己的 href；需要当前页指示时在对应链接添加 <code>aria-current="page"</code>。</p>
        <p>采用宽度调音、固定路径与 CSS linear() 振荡、真实移动判定和触屏收起机制；文字默认 32px 与 Inter Semibold。原生 HTML、CSS、JavaScript、SVG，无第三方运行库；工作台通过 Vue 3 + Vite 挂载。需要支持 CSS linear()、clip-path 与 ResizeObserver 的现代浏览器；交付内嵌相同字体及许可，可离线运行。</p>
        <p hidden data-reference-source>参考来源：<a href="https://microinteractions.dev/plucked-underline/#implementation" target="_blank" rel="noreferrer">Microinteractions · Plucked underline</a>。保留原站的宽度调音、固定路径与 CSS linear() 振荡、真实移动判定和触屏收起机制；按文字分类规范改为默认 32px 与 Inter Semibold。原生 HTML、CSS、JavaScript、SVG 无第三方运行库；工作台通过 Vue 3 + Vite 挂载。需要支持 CSS linear()、clip-path 与 ResizeObserver 的现代浏览器；交付内嵌相同字体及许可，可离线运行。</p>
      </section>
    </main>
  </div>
</template>
