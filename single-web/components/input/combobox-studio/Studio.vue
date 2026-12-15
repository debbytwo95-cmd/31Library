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
    <header class="topbar"><StudioBreadcrumbs title="Combobox" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="组合搜索框工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field" data-side="bottom"><div id="combobox" class="library-combobox" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="combobox.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="弹簧高亮 · 行内补全 · 图标与字体内嵌" />
          </div>
          <SettingsPanel aria-label="组合搜索框参数">
            <section class="intro">
              <div class="eyebrow"><span>COMBOBOX · 组合搜索框</span><span class="tag">输入交互 · input</span></div>
              <div class="title-row"><h1>Combobox<span class="title-period">.</span></h1></div>
              <p class="intro-copy">边输入，边补全。<span>高亮随指针与方向键滑动，多选收成标签，找不到就当场新建。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击或聚焦输入框展开列表；Tab 或 → 接受行内补全，Enter 选择，Escape 收起。</p>
            <div class="select-control"><label for="source">数据来源</label><select id="source"><option value="options">本地选项</option><option value="async">异步搜索</option></select></div>
            <label class="toggle-control" for="multiple"><span>多选</span><input id="multiple" type="checkbox"><span class="toggle-track"></span></label>
            <label class="toggle-control" for="autocomplete"><span>行内补全</span><input id="autocomplete" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="creatable"><span>允许新建</span><input id="creatable" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="trigger"><span>显示按钮</span><input id="trigger" type="checkbox" checked><span class="toggle-track"></span></label>
            <div class="select-control"><label for="side">展开方向</label><select id="side"><option value="bottom">下方</option><option value="top">上方</option></select></div>
            <label class="toggle-control" for="disabled"><span>禁用</span><input id="disabled" type="checkbox"><span class="toggle-track"></span></label>
            <div class="range-control" id="debounce-control" hidden><label for="debounce">搜索防抖<output id="debounce-output" for="debounce">200<span>ms</span></output></label><input id="debounce" type="range" min="0" max="1000" step="50" value="200"></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">320<span>px</span></output></label><input id="width" type="range" min="240" max="480" step="10" value="320"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>每一次输入，都有回应<span>Search in motion</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / COMPLETE</div><h3>行内补全</h3><p>输入与选项开头匹配时，以浅色文字补齐最佳结果，Tab 或 → 接受；列表同时过滤并加粗匹配片段，没有完全一致的选项时出现「Create」行。</p></article>
          <article><div class="principle-top">02 / GLIDE</div><h3>弹簧高亮</h3><p>同一块底色随指针和方向键在选项间滑动；面板从字段边缘弹出，高度随结果数量平滑伸缩，勾选标记沿笔画描出。</p></article>
          <article><div class="principle-top">03 / GATHER</div><h3>标签与异步</h3><p>多选时选中项收成光标前的标签，Backspace 依次移除。异步搜索防抖后才发请求，旧请求被中止，新结果到达前保留并淡化旧结果。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击、轻触或键盘聚焦输入框展开列表。↑↓ 移动高亮，PageUp／PageDown 跳过五项，Ctrl+Home／End 到首末项；Enter 选择，Escape 收起并恢复已选文字，失焦同样收起。单选选中后填入名称并收起；多选保持展开，再次选择取消勾选。空间不足时自动翻转到另一侧，面板最高 296px 并随可用空间收缩。禁用时整体变淡、忽略输入。</p>
        <p>本地选项按 Frameworks、Languages 分组，异步搜索模拟人员检索：空输入显示前五位建议，输入后等待防抖时长，再经约 420ms 返回同时匹配姓名或部门的结果；首次加载显示脉动骨架。新建项追加到当前数据源，可在同一会话中再次搜索。选项左侧的品牌图标与标签移除按钮的关闭图标均来自仓库 <code>assets/icons/</code>（品牌图标取自 Simple Icons，CC0；关闭图标取自 Untitled UI Icons，MIT），以 currentColor 单色跟随明暗；某个图标缺失时位置保持空白，保留可访问名称与点击区域。</p>
        <p>放置容器并引入隔离样式与脚本，调用 <code>LibraryCombobox.mount(root, config)</code>；config 可包含 <code>source</code>、<code>multiple</code>、<code>autocomplete</code>、<code>creatable</code>、<code>trigger</code>（是否显示右侧展开按钮）、<code>side</code>、<code>disabled</code>、<code>debounce</code>、<code>width</code>、<code>defaultValue</code>、<code>icons</code>，以及 <code>onChange(value)</code>、<code>onSearch(query, signal)</code>、<code>onCreate(query)</code>。实例提供 <code>update</code>、<code>open</code>、<code>close</code>、<code>setValue</code>、<code>getValue</code>、<code>reset</code>、<code>settle</code>、<code>inspect</code>、<code>getConfig</code> 和 <code>destroy</code>，并派发 <code>combobox:change</code>、<code>combobox:open</code>、<code>combobox:close</code>。移除前销毁实例，清理监听、请求、尺寸观察器及动画。</p>
        <p>使用 Vue 3 + Vite 工作台，独立运行时为原生 DOM 弹簧，无 React、Tailwind 或 Motion 依赖。字体使用 Inter 400／600。封面移入时聚焦并展开，真实点击可选择，移出复位；无自动演示或模拟输入。</p>
        <p hidden data-reference-source>参考 uibrik Combobox（Pro）公开实时预览，源码未公开；依据实际交互、DOM 结构与逐帧取样的运动曲线独立实现，适配 Vue 3 + Vite 工作台，独立运行时为原生 DOM 弹簧，无 React、Tailwind 或 Motion 依赖。Geist 字体按仓库规范改用 Inter 400／600。封面移入时聚焦并展开，真实点击可选择，移出复位；无自动演示或模拟输入。</p>
      </section>
    </main>
  </div>
</template>
