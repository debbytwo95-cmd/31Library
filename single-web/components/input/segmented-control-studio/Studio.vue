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
    <header class="topbar"><StudioBreadcrumbs title="Segmented Control" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="分段控件工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="segmented-control" class="library-segmented-control" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="segmented-control.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与选择" detail="受控选择 · 无回弹弹簧" />
          </div>
          <SettingsPanel aria-label="分段控件参数">
            <section class="intro">
              <div class="eyebrow"><span>SEGMENTED CONTROL · 分段控件</span><span class="tag">视图切换 · input</span></div>
              <div class="title-row"><h1>Segmented Control<span class="title-period">.</span></h1></div>
              <p class="intro-copy">轻轻一滑，切换视角。<span>一个胶囊在相关选项间平滑落位。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击选择；方向键循环切换，Home / End 直达首尾。</p>
            <div class="text-control"><label for="label">无障碍名称<input id="label" type="text" maxlength="120" value="Project view"></label></div>
            <div class="text-control segment-editor"><label for="options">选项内容<textarea id="options" spellcheck="false" aria-describedby="options-help">Review | Review
Activity | Activity
Files | Files</textarea></label><p id="options-help">每行「值 | 文案 | 附加文字」，2–5 项，第三列可留空，值不可重复。无效草稿保留上次预览。</p></div>
            <label class="check-control" for="fullWidth"><span>等宽填满</span><input id="fullWidth" type="checkbox"></label>
            <div class="range-control"><label for="width">填满时宽度<output id="width-output" for="width">360<span>px</span></output></label><input id="width" type="range" min="160" max="720" step="4" value="360"></div>
            <div class="range-control"><label for="height">选项高度<output id="height-output" for="height">32<span>px</span></output></label><input id="height" type="range" min="28" max="56" step="1" value="32"></div>
            <div class="range-control"><label for="padding">水平内边距<output id="padding-output" for="padding">12<span>px</span></output></label><input id="padding" type="range" min="8" max="28" step="1" value="12"></div>
            <div class="range-control"><label for="radius">外框圆角<output id="radius-output" for="radius">14<span>px</span></output></label><input id="radius" type="range" min="4" max="28" step="1" value="14"></div>
            <div class="range-control"><label for="duration">弹簧感知时长<output id="duration-output" for="duration">300<span>ms</span></output></label><input id="duration" type="range" min="100" max="900" step="10" value="300"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一个胶囊，清晰的切换<span>A shared selection</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / CHOOSE</div><h3>明确选择</h3><p>适用于 2–5 个相关视图或模式，点击后立即应用。鼠标经过和聚焦只通知意图，不改变选择。</p></article>
          <article><div class="principle-top">02 / GLIDE</div><h3>连续滑动</h3><p>选中胶囊的位置与宽度同步变化，无回弹弹簧保留连续操作中的速度；文字不缩放，也不切换字重。</p></article>
          <article><div class="principle-top">03 / FIT</div><h3>自然适配</h3><p>选项保持单行，空间不足时可横向滚动，边缘渐隐提示余下内容；减少动态效果时直接落位。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>Vue 3 工作台接入独立 HTML / CSS / JavaScript 运行时，无第三方运行依赖，无图片或图标依赖。默认 Review、Activity、Files 三个选项，Inter 600、13px。代码文档内嵌字体及 OFL 许可，可离线使用。</p>
        <p hidden data-reference-source>依据 Arc UI Segmented Control 公开 TSX、CSS、motion tokens 与实时预览适配，参考 https://uiarc.dev/components/segmented-control，morph visualDuration 0.3s、bounce 0。</p>
        <p>引入隔离样式与效果脚本，调用 <code>LibrarySegmentedControl.mount(root, { options, value, label, onValueChange })</code>。每个选项包含 value、label 和可选文本 accessory；回调中调用 <code>update({ value })</code> 确认选择。控件始终受控，宿主可延迟确认或拒绝请求。</p>
        <p>支持 <code>onOptionIntent(value)</code> 预加载通知和 <code>segmented-control:intent</code> 事件；<code>segmented-control:change</code> 代表选择请求。提供 <code>update()</code>、<code>select(value)</code>、<code>reset()</code>、<code>settle()</code>、<code>getConfig()</code>、<code>inspect()</code> 和 <code>destroy()</code>。fullWidth 开启时等分当前宽度，受父容器最大宽度限制；长标签不压缩，仍可滚动。</p>
        <p>Tab 进入当前项，方向键循环切换，Home / End 到首尾，Enter / 空格与触屏轻触选择。触屏取消不提交；失焦停稳，销毁清理事件、观察器和动画。多个实例独立，重挂载先销毁旧实例。封面真实悬停只改变文字反馈，移出清除意图并复位；不添加自动演示。</p>
        <p>重置恢复默认参数和首项，保留演示主题及页签。代码文档和提示词同步当前选择、主题及全部参数。</p>
      </section>
    </main>
  </div>
</template>
