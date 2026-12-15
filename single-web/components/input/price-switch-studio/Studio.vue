<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src":"effect.js" },
  { "src":"../../../../assets/studio-controls.js" },
  { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Price Switch" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="价格切换工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="price-switch" class="library-price-switch" data-appearance="light" aria-label="价格方案"></div></div>
            </div>
            <CodePanel filename="price-switch.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
          </div>
          <SettingsPanel aria-label="价格切换参数">
            <section class="intro">
              <div class="eyebrow"><span>PRICE SWITCH · 价格切换</span><span class="tag">点击交互 · press</span></div>
              <div class="title-row"><h1>Price Switch<span class="title-period">.</span></h1></div>
              <p class="intro-copy">一滑之间，选好你的方案。<span>免费、月付与年付，在双层胶囊中轻盈切换。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击方案切换，调整文案、尺寸与弹簧节奏。</p>
            <div class="text-control"><label for="freeLabel">免费方案<input id="freeLabel" type="text" maxlength="24" value="Free"></label></div>
            <div class="text-control"><label for="premiumLabel">付费方案<input id="premiumLabel" type="text" maxlength="24" value="Premium"></label></div>
            <div class="text-control"><label for="monthlyLabel">月付文案<input id="monthlyLabel" type="text" maxlength="24" value="Monthly"></label></div>
            <div class="text-control"><label for="annualLabel">年付文案<input id="annualLabel" type="text" maxlength="24" value="Annual"></label></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">492<span>px</span></output></label><input id="width" type="range" min="280" max="720" step="4" value="492"></div>
            <div class="range-control"><label for="height">组件高度<output id="height-output" for="height">56<span>px</span></output></label><input id="height" type="range" min="48" max="80" step="2" value="56"></div>
            <div class="range-control"><label for="duration">弹簧时长<output id="duration-output" for="duration">400<span>ms</span></output></label><input id="duration" type="range" min="150" max="1200" step="10" value="400"></div>
            <div class="range-control"><label for="bounce">回弹量<output id="bounce-output" for="bounce">0.2</output></label><input id="bounce" type="range" min="0" max="0.5" step="0.01" value="0.2"></div>
            <div class="color-control"><label for="background">轨道与周期胶囊<input id="background" type="color" value="#eeeef0"></label></div>
            <div class="color-control"><label for="activeBackground">主胶囊<input id="activeBackground" type="color" value="#18181c"></label></div>
            <div class="color-control"><label for="freeText">免费选中文字<input id="freeText" type="color" value="#ffffff"></label></div>
            <div class="color-control"><label for="paidText">周期选中文字<input id="paidText" type="color" value="#18181c"></label></div>
            <div class="color-control"><label for="inactiveText">未选中文字<input id="inactiveText" type="color" value="#9999a4"></label></div>
            <div class="color-control"><label for="borderColor">边框颜色<input id="borderColor" type="color" value="#e2e2e6"></label></div>
            <div class="range-control"><label for="borderWidth">边框宽度<output id="borderWidth-output" for="borderWidth">1<span>px</span></output></label><input id="borderWidth" type="range" min="0" max="3" step="0.5" value="1"></div>
            <label class="check-control" for="shadow"><span>组件投影</span><input id="shadow" type="checkbox" checked></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>两层胶囊，三种选择<span>Choose your plan</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / FREE</div><h3>免费方案</h3><p>黑色胶囊停在左侧，右侧保留付费标题与两种周期的紧凑预览。</p></article>
          <article><div class="principle-top">02 / UNFOLD</div><h3>展开周期</h3><p>选择 Premium 默认进入年付，标题淡出，周期文字展开到同一行，主胶囊向右滑动。</p></article>
          <article><div class="principle-top">03 / SWITCH</div><h3>弹簧归位</h3><p>浅色胶囊标出月付或年付。连续选择从当前运动位置转向，停止后释放动画帧。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>支持鼠标点击、触屏轻触、Enter／空格；Tab 聚焦当前方案，方向键循环选择，Home／End 到达首尾。触摸取消不提交新选择，窗口失焦时停稳在已选方案；减少动态效果时直接切换。无自动演示。重置恢复默认参数与 Free，保留演示主题和页签。</p>
        <p>放置独立容器、引入隔离样式与脚本，调用 <code>LibraryPriceSwitch.mount(root, config)</code>。实例提供 <code>select(value)</code>、<code>update(config)</code>、<code>reset()</code>、<code>settle()</code>、<code>inspect()</code>、<code>destroy()</code>；value 为 free、monthly、annual。选择变化派发 <code>price-switch:change</code>，detail 包含 value 与 index；也可传入 <code>onChange(value, index)</code>。销毁会清理事件、尺寸观察器和动画，多实例独立。</p>
        <p>独立运行时使用原生 DOM 弹簧实现三种布局状态；独立代码内嵌 Inter 与 OFL 许可，可离线接入。宽度随容器收缩，长文案单行省略，完整方案由可访问名称提供。</p>
        <p hidden data-reference-source>基于参考公开 Framer 模块中的三个布局状态适配为原生 DOM 弹簧，不依赖 React 或 Framer；独立代码内嵌 Inter 与 OFL 许可，可离线接入。宽度随容器收缩，长文案单行省略，完整方案由可访问名称提供。</p>
      </section>
    </main>
  </div>
</template>
