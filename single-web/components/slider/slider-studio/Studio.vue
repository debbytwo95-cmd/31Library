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
    <header class="topbar"><StudioBreadcrumbs title="Slider" category="滑块" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="惯性滑块工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="slider" class="library-slider" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="slider.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前值、参数与主题" detail="原生 DOM · 临界阻尼弹簧" />
          </div>
          <SettingsPanel aria-label="惯性滑块参数">
            <section class="intro">
              <div class="eyebrow"><span>SLIDER · 惯性滑块</span><span class="tag">拖拽交互 · drag</span></div>
              <div class="title-row"><h1>Slider<span class="title-period">.</span></h1></div>
              <p class="intro-copy">跟随指尖，停在恰好的位置。<span>从一个数值到一段区间，松手时轻轻归位。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">拖动圆点、点击轨道，或聚焦后用方向键调节。</p>
            <div class="select-control"><label for="mode">选择模式</label><select id="mode"><option value="range" selected>预算区间</option><option value="single">单值音量</option></select></div>
            <div class="text-control"><label for="label">标签<input id="label" type="text" maxlength="30" value="Budget"></label></div>
            <div class="text-control"><label for="min">最小值<input id="min" type="number" value="0" step="any"></label></div>
            <div class="text-control"><label for="max">最大值<input id="max" type="number" value="10000" step="any"></label></div>
            <div class="text-control"><label for="step">步长<input id="step" type="number" min="0.000001" value="500" step="any"></label></div>
            <div class="text-control"><label for="largeStep">大步长<input id="largeStep" type="number" min="0" value="1000" step="any"></label></div>
            <div class="text-control"><label for="lowerValue">数值／区间下限<input id="lowerValue" type="number" value="2000" step="any"></label></div>
            <div class="text-control" id="upper-control"><label for="upperValue">区间上限<input id="upperValue" type="number" value="8000" step="any"></label></div>
            <div class="range-control"><label for="minStepsBetweenThumbs">最小间隔<output id="minStepsBetweenThumbs-output" for="minStepsBetweenThumbs">1<span>步</span></output></label><input id="minStepsBetweenThumbs" type="range" min="0" max="10" step="1" value="1"></div>
            <div class="text-control"><label for="prefix">数值前缀<input id="prefix" type="text" maxlength="4" value="$"></label></div>
            <div class="text-control"><label for="suffix">数值后缀<input id="suffix" type="text" maxlength="4" value=""></label></div>
            <div class="text-control"><label for="name">表单字段名<input id="name" type="text" maxlength="30" value=""></label></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">420<span>px</span></output></label><input id="width" type="range" min="220" max="720" step="4" value="420"></div>
            <div class="range-control"><label for="thumbSize">圆点直径<output id="thumbSize-output" for="thumbSize">22<span>px</span></output></label><input id="thumbSize" type="range" min="16" max="36" step="1" value="22"></div>
            <div class="range-control"><label for="trackSize">轨道高度<output id="trackSize-output" for="trackSize">6<span>px</span></output></label><input id="trackSize" type="range" min="2" max="12" step="1" value="6"></div>
            <div class="range-control"><label for="duration">弹簧感知时长<output id="duration-output" for="duration">200<span>ms</span></output></label><input id="duration" type="range" min="100" max="600" step="10" value="200"></div>
            <div class="color-control"><label for="accent">浅色填充<input id="accent" type="color" value="#18181c"></label></div>
            <div class="color-control"><label for="darkAccent">深色填充<input id="darkAccent" type="color" value="#ffffff"></label></div>
            <label class="check-control" for="marks"><span>显示可点击刻度</span><input id="marks" type="checkbox"></label>
            <label class="check-control" for="showValue"><span>显示标题旁数值</span><input id="showValue" type="checkbox" checked></label>
            <label class="check-control" for="disabled"><span>禁用输入</span><input id="disabled" type="checkbox"></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>跟手，也有余韵<span>Move, release, settle</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / FOLLOW</div><h3>指尖下的轨道</h3><p>拖动时圆点一比一跟随指针，轨道点击则平滑追上。越过边界的阻力逐渐增大，最长延伸 9px。</p></article>
          <article><div class="principle-top">02 / RELEASE</div><h3>轻轻吸附</h3><p>松手保留末段速度。步长的视觉距离至少 12px 时，惯性最多多走一步，再回到合法刻度。</p></article>
          <article><div class="principle-top">03 / READOUT</div><h3>读数有方向</h3><p>气泡在操作时浮起，数字按增减方向逐位滚动；位数与分隔符增减时，列宽同步收放。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>支持鼠标、触屏横向拖动和轨道点击，纵向滑动保留页面滚动。Tab 聚焦圆点，方向键按步长，Shift＋方向键及 PageUp／PageDown 按大步长；Home／End 到达允许边界。双圆点不能交叉，重叠时按拖动方向决定操作对象。失焦、取消与卸载清除临时状态；减少动态效果关闭惯性、回弹和数字滚动。无自动演示。</p>
        <p>引入独立 CSS 与脚本，调用 <code>LibrarySlider.mount(root, config)</code>。value 为数值或两项数组；支持格式化函数 format、刻度数组 marks、thumbLabels 和可选表单 name。实例提供 <code>update(config)</code>、<code>setValue(value)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>settle()</code>、<code>inspect()</code>、<code>destroy()</code>。宿主可通过 update 传入外部值；内部输入更新值后派发 <code>slider:change</code>，成功松手或键盘／刻度调值派发 <code>slider:commit</code>，detail.value 包含当前值；对应回调为 onValueChange／onValueCommit。昂贵操作放在 commit。</p>
        <p>独立运行时使用原生 DOM 与临界阻尼弹簧，无第三方运行依赖。文档内嵌 Inter 400／600 和许可，可离线运行，多实例独立。组件背景透明，深色主题应置于深色背景容器。name 非空时生成隐藏表单字段，区间使用两个同名字段；原生表单重置恢复挂载值，禁用时不提交。工作台重置恢复全套默认参数，保留主题与页签。</p>
        <p hidden data-reference-source>参考 Arc UI Slider 的公开 TSX、CSS 与 motion tokens，适配为 Vue 3 工作台和独立 DOM 临界阻尼弹簧，未引入 React／Motion。</p>
      </section>
    </main>
  </div>
</template>
