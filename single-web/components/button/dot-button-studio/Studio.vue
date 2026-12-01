<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Dot Button" category="按钮" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>DOT BUTTON · 圆点扩展按钮</span><span class="tag">鼠标交互 · hover / press</span></div>
        <div class="title-row"><h1>Dot Button<span class="title-period">.</span></h1></div>
        <p class="intro-copy">从一个圆点，铺开整个按钮。<span>轻轻经过，底色舒展，文字反色。</span></p>
      </section>
      <section class="workspace" aria-label="圆点扩展按钮工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <button id="dot-cta" class="library-dot-button" type="button" data-appearance="light"><span class="library-dot-label">Button</span><span class="library-dot-fill" aria-hidden="true"></span></button>
            </div>
          </div>
          <CodePanel filename="dot-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="圆点扩展按钮参数">
          <SettingsHeading />
          <p class="settings-intro">调整圆点尺寸、展开节奏与按钮配色。</p>
          <label for="label">按钮文字</label><input id="label" type="text" maxlength="80" value="Button">
          <div class="range-control"><label for="dotSize">圆点直径<output id="dotSize-output" for="dotSize">7<span>px</span></output></label><input id="dotSize" type="range" min="2" max="16" step="1" value="7"></div>
          <div class="range-control"><label for="enterMs">展开时长<output id="enterMs-output" for="enterMs">400<span>ms</span></output></label><input id="enterMs" type="range" min="0" max="1500" step="50" value="400"></div>
          <div class="range-control"><label for="leaveMs">收回时长<output id="leaveMs-output" for="leaveMs">300<span>ms</span></output></label><input id="leaveMs" type="range" min="0" max="1500" step="50" value="300"></div>
          <label for="lightColor">浅色</label><input id="lightColor" type="color" value="#f2f2f2">
          <label for="darkColor">深色</label><input id="darkColor" type="color" value="#333333">
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一个圆点，两种状态<span>Dot &amp; expansion</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / REST</div><h3>右侧圆点</h3><p>胶囊高 43px，默认圆点直径 7px、距右边 16px。初始静止，不循环演示。</p></article>
          <article><div class="principle-top">02 / EXPAND</div><h3>铺开与反色</h3><p>真实悬停时，圆点扩展为整颗胶囊，文字右移 5px 并反色；400ms 缓出，按钮外框保持稳定。</p></article>
          <article><div class="principle-top">03 / RETURN</div><h3>收回原位</h3><p>移出后用 300ms 收回圆点。触屏按下展开、松开收回；键盘聚焦展开，失焦或取消时复位。</p></article>
        </div>
      </section>
      <DownloadGuide title="把圆点动效，带进你的项目" description="复制独立组件代码、下载离线 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>引入一次交付样式与脚本，为每个按钮调用 <code>LibraryDotButton.mount(button, config)</code>。实例提供 <code>update(config)</code>、<code>reset()</code>、<code>destroy()</code>。业务动作通过按钮自己的 click 事件接入；演示按钮不跳转。鼠标、Tab、Enter／空格与触屏均可操作；减少动态效果时直接切换颜色与形状，不位移文字。取消、失焦、离页会清理临时状态。下载内嵌 Inter 字体及许可，可直接离线打开。</p>
      </section>
    </main>
  </div>
</template>
