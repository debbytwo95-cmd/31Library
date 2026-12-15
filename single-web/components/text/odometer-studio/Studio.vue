<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "../../../../assets/studio-controls.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Odometer" category="文字" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="里程表数字工作台" data-monochrome>
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="odometer" class="library-odometer" data-appearance="light"></div></div>
          </div>
          <CodePanel filename="odometer.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="逐位弹簧 · 原生运行时" />
        </div>
        <SettingsPanel aria-label="里程表数字参数">
          <section class="intro">
            <div class="eyebrow"><span>ODOMETER · 里程表数字</span><span class="tag">逐位弹簧</span></div>
            <div class="title-row"><h1>Odometer<span class="title-period">.</span></h1></div>
            <p class="intro-copy">每一次变化，都有自己的节奏。<span>数字沿浅鼓面滚动，进位依次向左传递，位宽随数值轻轻舒展。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">点击数字增加一次。修改参数后静止显示初始值，等待下一次操作。</p>
          <div class="range-control"><label for="startValue">初始数值</label><input id="startValue" type="number" min="0" max="999999" step="1" value="48210"></div>
          <div class="range-control"><label for="step">单次增量</label><input id="step" type="number" min="1" max="999999" step="1" value="128"></div>
          <div class="range-control"><label for="prefix">数值前缀</label><input id="prefix" type="text" maxlength="6" value="$"></div>
          <div class="range-control"><label for="group">千位分隔</label><input id="group" type="checkbox" checked></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="20" max="96" step="1" value="32"></div>
          <div class="range-control"><label for="stiffness">滚动弹簧刚度<output id="stiffness-output" for="stiffness">280</output></label><input id="stiffness" type="range" min="100" max="700" step="10" value="280"></div>
          <div class="range-control"><label for="damping">滚动弹簧阻尼<output id="damping-output" for="damping">22</output></label><input id="damping" type="range" min="12" max="50" step="1" value="22"></div>
          <div class="range-control"><label for="stagger">高位错峰<output id="stagger-output" for="stagger">70<span>ms</span></output></label><input id="stagger" type="range" min="0" max="180" step="5" value="70"></div>
          <div class="range-control"><label for="blur">速度模糊<output id="blur-output" for="blur">1<span>倍</span></output></label><input id="blur" type="range" min="0" max="2" step="0.1" value="1"></div>

        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>数字里的机械节奏<span>Digit by digit</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / ROLL</div><h3>独立鼓面</h3><p>每位数字使用独立弹簧，沿浅鼓面的正弦轨迹上下滚动；余弦压缩与透明度塑造弧面，速度决定纵向模糊。</p></article>
          <article><div class="principle-top">02 / CARRY</div><h3>向左传递</h3><p>个位先启动，高位按错峰间隔依次跟随。连续点击重定向当前运动，大跨度变化按整圈折算，避免无限滚动。</p></article>
          <article><div class="principle-top">03 / FIT</div><h3>展开与收拢</h3><p>新增高位与千分符随宽度弹簧展开，减少位数时收拢；整组数字始终居中。停稳后停止动画帧，等待真实操作。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>点击、轻触数字或在按钮聚焦后按 Enter／空格，增加一次数值。数值范围 0–999999，超过上限回到初始数值；不自动计数。索引封面仅在真实鼠标移入时增加一次，移出静止复位。参数变化与重置恢复初始数值；重置保留主题与预览／代码页签。失焦、页面隐藏或操作取消时结束当前过渡，减少动态效果时直接显示目标数值。窄容器自动缩小字号。</p>
        <p>原生 HTML、CSS 与 JavaScript 接入 Vue 3 + Vite 工作台，无新增第三方依赖。默认不自动增长；文字默认 32px，可调至 96px。组件本身无需图片或图标，交付内嵌仓库 Inter Semibold 字体及许可。</p>
        <p hidden data-reference-source>原生 HTML、CSS 与 JavaScript 接入 Vue 3 + Vite 工作台，无新增第三方依赖。参考用户提供的 DesignBookmark Odometer 源码，按仓库规范移除自动增长；文字默认 32px，可调至 96px。组件本身无需图片或图标，下载内嵌仓库 Inter Semibold 字体及许可。</p>
        <p>放置 <code>.library-odometer</code> 容器、引入一次样式与运行时，再调用 <code>LibraryOdometer.mount(root, config)</code>。返回 <code>set(value, instant)</code>、<code>next()</code>、<code>update(config)</code>、<code>reset()</code>、<code>finish()</code> 与 <code>destroy()</code>；<code>value</code> 读取当前目标数值。支持多实例独立操作。移除或重新挂载前调用 <code>destroy()</code>，清理事件、动画帧、尺寸观察器和实例滤镜。</p>
      </section>
    </main>
  </div>
</template>
