<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { "src": "color-math.js" },
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Color Picker" category="输入" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="颜色选择器工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div class="picker-seat"><div id="color-picker" class="library-color-picker" data-appearance="light"></div></div></div>
          </div>
          <CodePanel filename="color-picker.html" technology="HTML · CSS · JavaScript" note="颜色、色板、主题与参数同步交付" detail="原生颜色数学与弹簧动画" />
        </div>
        <SettingsPanel aria-label="颜色选择器参数">
          <section class="intro">
            <div class="eyebrow"><span>COLOR PICKER · 颜色选择器</span><span class="tag">按压 · 拖拽 · 输入</span></div>
            <div class="title-row"><h1>Color Picker<span class="title-period">.</span></h1></div>
            <p class="intro-copy">从一枚色块，展开色彩的可能。<span>拖动取色，切换表达，留下你的配色。</span></p>
          </section>
          <SettingsHeading />
          <p class="settings-intro">设置起始颜色、对比背景与展开节奏；预览内的选色和色板也会同步到交付。</p>
          <div class="text-control"><label for="pickerLabel">色块标签</label><input id="pickerLabel" type="text" value="Accent" maxlength="24"></div>
          <div class="text-control"><label for="pickerValue">当前颜色</label><input id="pickerValue" type="text" value="#2F6BFF" spellcheck="false"></div>
          <div class="text-control"><label for="pickerBackground">对比背景</label><input id="pickerBackground" type="color" value="#ffffff"></div>
          <div class="select-control"><label for="pickerFormat">初始格式</label><select id="pickerFormat"><option value="hex">Hex</option><option value="rgb">RGB</option><option value="hsl">HSL</option><option value="oklch">OKLCH</option></select></div>
          <div class="range-control"><label for="motionMs">展开节奏<output id="motionMs-output" for="motionMs">420<span>ms</span></output></label><input id="motionMs" type="range" min="180" max="800" step="20" value="420"></div>
          <div class="range-control"><label for="maxSwatches">色板上限<output id="maxSwatches-output" for="maxSwatches">7<span>枚</span></output></label><input id="maxSwatches" type="range" min="1" max="7" step="1" value="7"></div>
          <p class="picker-setting-status" role="status" id="picker-setting-status"></p>
          <div class="settings-note">真实操作触发 · 不自动演示</div>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一枚色块，一个完整工具<span>Pick · express · save</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / EXPAND</div><h3>从色块长出</h3><p>点击后，面板以裁切弹簧从色块所在位置展开，阴影沿面板轮廓生长。点击外部、完成或 Escape 收回原处。</p></article>
          <article><div class="principle-top">02 / EXPRESS</div><h3>颜色换一种表达</h3><p>拖动二维色域、色相和透明度；Hex、RGB、HSL 与 OKLCH 之间文字逐字变形，对比度随颜色平滑计数。</p></article>
          <article><div class="principle-top">03 / COLLECT</div><h3>保留你的色板</h3><p>保存当前颜色，拖动或用 Alt 加左右键排序；Delete 删除。超过上限移除最旧色块，减少动态效果时保留操作与淡入淡出。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>支持鼠标、触屏和键盘。方向键调整滑块，Shift 或 PageUp／PageDown 加大步长，Home／End 到边界。Enter 应用输入，第一次 Escape 丢弃草稿，再按关闭。色板方向键移动焦点，Alt 加方向键排序，Delete／Backspace 删除。色板只在当前实例内保存，不跨刷新持久化。</p>
        <p>屏幕取色仅在支持 EyeDropper API 的安全环境出现，点击“取色”后由系统取色器处理，Escape 取消；其余浏览器仍可使用完整色域和文本输入。对比度将前景透明度叠加到指定的不透明背景上，AA／AAA 按普通文字阈值，AA large 按大字阈值。</p>
        <p>使用 Vue 3 + Vite 外框、独立 DOM 与物理弹簧运行时。图标采用仓库 <code>check.svg</code> 与 <code>plus-03.svg</code>；添加按钮显示十字图标，取色操作保留文字。导出内嵌 Inter 字体、许可与图标，无需外部运行库或网络资源。</p>
        <p hidden data-reference-source>参考 <a href="https://uiarc.dev/components/color-picker" target="_blank" rel="noreferrer">Arc UI Color picker</a>，将 React 与 Motion 的运动机制适配为 Vue 3 + Vite 外框、独立 DOM 与物理弹簧运行时。使用仓库 check.svg 与 plus-03.svg；添加按钮显示十字图标，取色操作保留文字。导出内嵌 Inter 字体、许可与图标，无需外部运行库或网络资源。</p>
        <p>放入交付结构，引入一次样式与颜色数学脚本、效果脚本，然后调用 <code>LibraryColorPicker.mount(root, config)</code>。容器右侧与下方应留出约 304 × 400px 空间。支持 <code>update(config)</code>、<code>snapshot()</code>、<code>reset()</code> 与 <code>destroy()</code>，移除前销毁实例。监听实例上的 <code>colorchange</code> 可取得大写 Hex、当前格式与色板。默认关闭；仅真实操作打开。多实例独立，取消、失焦、隐藏及销毁会释放交互与动画资源。</p>
      </section>
    </main>
  </div>
</template>
