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
    <header class="topbar"><StudioBreadcrumbs title="Radio Group" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="弹簧单选组工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="radio-group" class="library-radio-group" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="radio-group.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与选择" detail="原生单选框 · 临界阻尼弹簧" />
          </div>
          <SettingsPanel aria-label="弹簧单选组参数">
            <section class="intro">
              <div class="eyebrow"><span>RADIO GROUP · 弹簧单选组</span><span class="tag">单选交互 · input</span></div>
              <div class="title-row"><h1>Radio Group<span class="title-period">.</span></h1></div>
              <p class="intro-copy">选择，轻盈地落位。<span>一个选中框在选项间滑行，圆点随之收放。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">鼠标经过或点击选项，也可使用方向键；文案与尺寸实时更新。</p>
            <div class="text-control"><label for="label">组标题<input id="label" type="text" maxlength="120" value="Review mode"></label></div>
            <div class="text-control"><label for="name">表单字段名<input id="name" type="text" maxlength="100" placeholder="留空自动生成"></label></div>
            <div class="text-control radio-editor"><label for="options">选项内容<textarea id="options" spellcheck="false" aria-describedby="options-help">focused | Focused review | One reviewer at a time.
open | Open review | Everyone can comment together.
async | Async review | Reviewers leave notes when they can.</textarea></label><p id="options-help">每行「值 | 标题 | 描述」，2–6 项，描述可留空，值不可重复。无效草稿保留上次预览。</p></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">384<span>px</span></output></label><input id="width" type="range" min="240" max="640" step="4" value="384"></div>
            <div class="range-control"><label for="padding">行内边距<output id="padding-output" for="padding">12<span>px</span></output></label><input id="padding" type="range" min="8" max="24" step="1" value="12"></div>
            <div class="range-control"><label for="gap">行间距<output id="gap-output" for="gap">8<span>px</span></output></label><input id="gap" type="range" min="4" max="20" step="1" value="8"></div>
            <div class="range-control"><label for="radius">行圆角<output id="radius-output" for="radius">14<span>px</span></output></label><input id="radius" type="range" min="0" max="28" step="1" value="14"></div>
            <div class="range-control"><label for="duration">选中框感知时长<output id="duration-output" for="duration">300<span>ms</span></output></label><input id="duration" type="range" min="100" max="900" step="10" value="300"></div>
            <div class="range-control"><label for="dotDuration">圆点感知时长<output id="dotDuration-output" for="dotDuration">200<span>ms</span></output></label><input id="dotDuration" type="range" min="100" max="600" step="10" value="200"></div>
            <div class="color-control"><label for="accent">浅色主题选中色<input id="accent" type="color" value="#18181c"></label></div>
            <div class="color-control"><label for="darkAccent">深色主题选中色<input id="darkAccent" type="color" value="#ffffff"></label></div>
            <label class="check-control" for="disabled"><span>禁用选择</span><input id="disabled" type="checkbox"></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一个选中框，明确的选择<span>One shared highlight</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / CHOOSE</div><h3>原生单选</h3><p>fieldset、legend 和 label 包裹原生 radio。Tab 进入当前项，方向键循环选择，空格确认，字段名参与表单提交。</p></article>
          <article><div class="principle-top">02 / GLIDE</div><h3>平滑衔接</h3><p>选中框沿行位置滑动，圆点从 0.4 倍放至原大；临界阻尼不越过目标，连续切换保留当前位置与速度。</p></article>
          <article><div class="principle-top">03 / SETTLE</div><h3>即时适配</h3><p>长描述自然换行，ResizeObserver 重新测量时即时定位。减少动态效果时直接落位，静止后不保留动画帧。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>使用 Vue 3 工作台和独立原生 DOM 运行时，无第三方运行依赖。默认 Review mode 提供三组选项；Inter 使用仓库 400／600 字重。单选标记属于控件本体，无图片和图标依赖，无自动演示。</p>
        <p hidden data-reference-source>参考 Arc UI 的 Radio Group 公开源码，适配为 Vue 3 工作台和独立原生 DOM 运行时，无第三方运行依赖。保留默认 Review mode 的三组选项；Inter 使用仓库 400／600 字重。单选标记属于控件本体，无图片和图标依赖，无自动演示。</p>
        <p>引入隔离样式与脚本，调用 <code>LibraryRadioGroup.mount(root, config)</code>。config 包含 label、options、value 与可选 name；不传 name 时自动生成实例独有的名称。提供 <code>update(config)</code>、<code>select(value)</code>、<code>reset()</code>、<code>settle()</code>、<code>getConfig()</code>、<code>inspect()</code> 和 <code>destroy()</code>，选择请求派发 <code>radio-group:change</code>，detail.value 为目标值。</p>
        <p>传入 <code>onValueChange(value)</code> 即为受控模式，由宿主回调 <code>update({ value })</code> 确认；省略回调时内部维护选择。鼠标经过或点击、原生方向键与空格、触屏轻触均走相同选择流程，沿用封面的弹簧切换。触屏取消不提交，失焦停稳，表单 reset 恢复挂载初值。销毁清理事件、尺寸观察器和动画，重挂载先销毁旧实例。</p>
        <p>重置恢复默认参数和首项，保留主题与页签。复制代码文档、复制提示词使用当前选项、选择、主题和参数；文档内嵌 Inter 字体及 OFL 许可，可离线运行。封面真实悬停切换对应行，移出立即复位。</p>
      </section>
    </main>
  </div>
</template>
