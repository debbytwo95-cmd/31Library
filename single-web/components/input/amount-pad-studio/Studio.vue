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
    <header class="topbar"><StudioBreadcrumbs title="Amount Pad" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="金额输入工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="amount-pad" class="library-amount-pad" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="amount-pad.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="逐字弹簧 · 自动适配宽度" />
          </div>
          <SettingsPanel aria-label="金额输入参数">
            <section class="intro">
              <div class="eyebrow"><span>AMOUNT PAD · 金额输入</span><span class="tag">输入交互 · input</span></div>
              <div class="title-row"><h1>Amount Pad<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让每一位数字，轻轻落定。<span>千分位随金额滑动，超出限额的数字弹离。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击金额后输入；Backspace 删除，Escape 清空。</p>
            <div class="text-control"><label for="currency">货币前缀<input id="currency" type="text" maxlength="12" value="$"></label></div>
            <div class="text-control"><label for="max">金额上限<input id="max" type="number" min="0" max="999999999999" step="any" value="100000"></label></div>
            <div class="range-control"><label for="decimals">小数位数<output id="decimals-output" for="decimals">2</output></label><input id="decimals" type="range" min="0" max="6" step="1" value="2"></div>
            <div class="range-control"><label for="size">初始字号<output id="size-output" for="size">64<span>px</span></output></label><input id="size" type="range" min="24" max="120" step="1" value="64"></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">420<span>px</span></output></label><input id="width" type="range" min="180" max="720" step="10" value="420"></div>
            <div class="text-control"><label for="label">可访问名称<input id="label" type="text" maxlength="60" value="Amount"></label></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>金额的每一步，都看得见<span>Amount in motion</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / LAND</div><h3>逐位落定</h3><p>新增数字从上方带着轻微模糊落入，千分位逗号沿原分组平滑滑动；小数点后显示尚待填写的浅色数位。</p></article>
          <article><div class="principle-top">02 / FIT</div><h3>自动缩放</h3><p>金额增长时测量完整排版宽度，通过弹簧缩放适应容器；删除后自然恢复原始字号。</p></article>
          <article><div class="principle-top">03 / LIMIT</div><h3>温和拒绝</h3><p>超限数字变红、短暂停留后落下，原金额轻微抖动并保留。Escape 清空时，已有数字从右侧依次下落。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击或轻触金额区域聚焦真实输入框，支持键盘、手机数字键盘与粘贴替换。仅从末尾输入或删除，不提供中间光标编辑。最多 12 位整数；小数位数和上限实时生效。失焦或触屏取消时结束临时动画，保留输入；减少动态效果时保留拒绝反馈、取消位移和弹性，无自动演示。</p>
        <p>放置容器并引入隔离样式与脚本，调用 <code>LibraryAmountPad.mount(root, config)</code>。实例提供 <code>update</code>、<code>setValue</code>、<code>press</code>、<code>paste</code>、<code>clear</code>、<code>reset</code>、<code>settle</code>、<code>inspect</code> 和 <code>destroy</code>。通过 <code>onChange(value, amount)</code> 或 <code>amount-pad:change</code> 读取原始字符串和数值；移除前销毁实例，清理监听、尺寸观察器及动画。</p>
        <p>使用 Vue 3 + Vite 工作台，独立运行时为原生 DOM 弹簧，无 React、Tailwind 或 Motion 依赖。封面只聚焦真实输入，移出复位，不模拟键入。代码文档内嵌 Inter 字体与许可，同页多实例独立。</p>
        <p hidden data-reference-source>根据用户提供的 uibrik React 源码适配 Vue 3 + Vite 工作台，独立运行时为原生 DOM 弹簧，无 React、Tailwind 或 Motion 依赖。原站暂不可访问，未核对实时预览；运动阶段及默认参数依据附件。封面只聚焦真实输入，移出复位，不模拟键入。代码文档内嵌 Inter 字体与许可，同页多实例独立。</p>
      </section>
    </main>
  </div>
</template>
