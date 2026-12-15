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
  { src:'../../../../assets/studio-controls.js' },
  { src:'../../../../assets/copy-springs.js' },
  { src:'../../../../assets/delivery.js' },
  { src:'app.js' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Type Fighter" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="飞入手写输入工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="type-fighter" class="library-type-fighter" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="type-fighter.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与输入内容" detail="彗星飞入 · 逐笔手写" />
          </div>
          <SettingsPanel aria-label="飞入手写输入参数">
            <section class="intro">
              <div class="eyebrow"><span>TYPE FIGHTER · 飞入手写输入</span><span class="tag">输入交互 · input</span></div>
              <div class="title-row"><h1>Type Fighter<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让每一个字符，都带着动作落笔。<span>飞入的字母与火花，或一笔一笔写下的心情。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击输入框开始输入，支持选区编辑与粘贴。</p>
            <div class="text-control"><label for="mode">输入模式<select id="mode"><option value="comet">Comet · 彗星飞入</option><option value="cursive">Cursive · 逐笔手写</option></select></label></div>
            <div class="text-control"><label for="placeholder">占位文字<input id="placeholder" type="text" maxlength="100" value="Type something"></label></div>
            <div class="range-control" data-comet-control><label for="flyDuration">飞入时长<output id="flyDuration-output" for="flyDuration">0.3<span>s</span></output></label><input id="flyDuration" type="range" min="0.1" max="1.2" step="0.05" value="0.3"></div>
            <div class="range-control" data-comet-control><label for="sparkCount">落点火花<output id="sparkCount-output" for="sparkCount">14<span>个</span></output></label><input id="sparkCount" type="range" min="0" max="40" step="1" value="14"></div>
            <div class="range-control" data-cursive-control hidden><label for="penSpeed">书写速度<output id="penSpeed-output" for="penSpeed">380<span>px/s</span></output></label><input id="penSpeed" type="range" min="80" max="1000" step="10" value="380"></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">420<span>px</span></output></label><input id="width" type="range" min="180" max="720" step="10" value="420"></div>
            <div class="text-control"><label for="label">可访问名称<input id="label" type="text" maxlength="80" value="Message"></label></div>
            <label class="toggle-control" for="disabled"><span>禁用输入</span><input id="disabled" type="checkbox"><span class="toggle-track" aria-hidden="true"></span></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>文字落定之前<span>From key to character</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / COMET</div><h3>从远处飞来</h3><p>新字符带着旋转与轻微模糊，从输入框外飞入自己的位置。落点散开细小火花，字符轻弹后停稳；继续输入可以让多个字符同时飞行。</p></article>
          <article><div class="principle-top">02 / CURSIVE</div><h3>按笔画写下</h3><p>手写模式将拉丁字母、数字和常用标点转为独立绘制的单线笔画，按路径长度与书写速度依次描出。中文、表情及其他未覆盖字形保留原字，依次横向揭示，每字至少 160ms。</p></article>
          <article><div class="principle-top">03 / INPUT</div><h3>真实的输入</h3><p>底层始终是原生文本输入框，保留光标、选区、方向键、删除、撤销与粘贴。中文合成期间显示拼音与候选，确认文字后按当前模式触发一次，支持中文词组和中英混输；失焦、取消与减少动态效果让文字直接落定。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击或轻触输入框，使用实体键盘或手机键盘输入。长文本随光标水平滚动；手写模式按可见笔画位置定位鼠标及触屏选区。模式与参数切换保留内容，重置清空并恢复默认参数，主题与页签保留。默认无自动演示与模拟输入。</p>
        <p>引入一次 <code>effect.css</code> 与 <code>effect.js</code>，调用 <code>LibraryTypeFighter.mount(root, config)</code>。通过 <code>onChange(value)</code> 或 <code>type-fighter:change</code> 的 <code>detail.value</code> 获取文本；实例提供 <code>update</code>、<code>setValue</code>、<code>getValue</code>、<code>getConfig</code>、<code>reset</code>、<code>settle</code>、<code>inspect</code> 和 <code>destroy</code>。Vue 挂载时初始化、卸载前销毁；多实例互不影响。</p>
        <p>工作台使用 Vue 3 + Vite，效果使用原生 DOM、SVG 路径与 requestAnimationFrame，无 React、Tailwind 或 Motion 依赖。交付内嵌 Inter 400/600 字体与许可；中文与未覆盖字形使用目标系统字体。</p>
        <p hidden data-reference-source>参考 uibrik Type Fighter 公开演示与参数说明独立实现，未获取 Pro 源码。工作台使用 Vue 3 + Vite，效果使用原生 DOM、SVG 路径与 requestAnimationFrame，无 React、Tailwind 或 Motion 依赖。手写字形是重新绘制的近似，不保证与原站逐笔一致。交付内嵌 Inter 400/600 字体与许可；中文与未覆盖字形使用目标系统字体。</p>
      </section>
    </main>
  </div>
</template>
