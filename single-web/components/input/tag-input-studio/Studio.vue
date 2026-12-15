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
    <header class="topbar"><StudioBreadcrumbs title="Tag Input" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="标签输入工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="tag-input" class="library-tag-input" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="tag-input.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与标签" detail="文字飞入 · 弹簧布局 · 离线字体与图标" />
          </div>
          <SettingsPanel aria-label="标签输入参数">
            <section class="intro">
              <div class="eyebrow"><span>TAG INPUT · 标签输入</span><span class="tag">输入交互 · input</span></div>
              <div class="title-row"><h1>Tag Input<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让文字，落成标签。<span>输入、粘贴与移除之间，文字飞入胶囊，间距与行高平滑跟随。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">Enter 或分隔符完成标签。空输入时按一次 Backspace 选中，再按一次移除。</p>
            <div class="text-control"><label for="placeholder">占位文字</label><input id="placeholder" type="text" value="Add a tag" maxlength="80"></div>
            <div class="range-control"><label for="max">标签上限<output id="max-output" for="max">8<span>个</span></output></label><input id="max" type="range" min="1" max="20" step="1" value="8"></div>
            <div class="range-control"><label for="duration">布局时长<output id="duration-output" for="duration">0.35<span>s</span></output></label><input id="duration" type="range" min="0.1" max="1" step="0.05" value="0.35"></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">440<span>px</span></output></label><input id="width" type="range" min="240" max="640" step="10" value="440"></div>
            <div class="select-control"><label for="delimiters">完成分隔符</label><select id="delimiters"><option value=",">逗号</option><option value=";">分号</option><option value=",;">逗号与分号</option></select></div>
            <label class="toggle-control" for="ignoreCase"><span>忽略大小写</span><input id="ignoreCase" type="checkbox" checked><span class="toggle-track"></span></label>
            <label class="toggle-control" for="disabled"><span>禁用</span><input id="disabled" type="checkbox"><span class="toggle-track"></span></label>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>输入的每一步，都连贯<span>Words become tags</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / TRANSFER</div><h3>文字飞入</h3><p>透明输入框下的镜像绘制文字，提交时从原位置平滑移到标签内；胶囊底色从 85% 放大包住文字，删除按钮一同显现。</p></article>
          <article><div class="principle-top">02 / REFLOW</div><h3>布局跟随</h3><p>标签和输入框以无回弹弹簧滑向新位置；折行时外框缓动到新高度。移除项在 160ms 内缩至 80%、淡出并模糊，其余项立即开始补位。</p></article>
          <article><div class="principle-top">03 / NUDGE</div><h3>重复轻推</h3><p>已存在的标签不重复添加，以 300ms 的轻微左右位移回应。支持逗号、分号、换行和制表符分隔的批量粘贴。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击或轻触字段空白处聚焦，Enter、所选分隔符或失焦提交非空文字；中文输入法确认候选时不提交。空输入 Backspace 先选中最后一项，再次按下移除；光标在开头时 ← 逐项选择，→ 向后移动直至回到输入框，Delete 移除选中项，Escape 取消选择。关闭按钮可点击或轻触，键盘通过输入框选择及移除标签。达到上限后输入框只读，仍可移除已有标签；调低上限不删除已有数据。</p>
        <p>使用 Vue 3 + Vite，独立运行时采用原生 DOM、Web Animations API 与 ResizeObserver，无 React、Tailwind 或 Motion 运行依赖。提供镜像文字、无回弹布局、缩小退出与重复轻推，字体使用 Inter 400／600。关闭图标使用公共 <code>assets/icons/x-close.svg</code>，缺失时保留可点击空位及可访问名称。无自动输入、自动演示或闲置循环，系统减少动态效果时直接落定。</p>
        <p hidden data-reference-source>参考用户提供的 uibrik Tag Input 源码与公开实时预览，适配 Vue 3 + Vite，独立运行时使用原生 DOM、Web Animations API 与 ResizeObserver，无 React、Tailwind 或 Motion 运行依赖。保留镜像文字、无回弹布局、缩小退出与重复轻推，字体按仓库规范使用 Inter 400／600。关闭图标使用公共 assets/icons/x-close.svg，缺失时保留可点击空位及可访问名称。无自动输入、自动演示或闲置循环，系统减少动态效果时直接落定。</p>
        <p>放置 <code>.library-tag-input</code>，引入一次隔离样式与脚本，调用 <code>LibraryTagInput.mount(root, config)</code>。支持 <code>defaultValue</code>、<code>value</code> 与 <code>onChange(tags)</code> 受控模式、<code>transform(text)</code> 返回字符串或 null、<code>placeholder</code>、<code>max</code>、<code>duration</code>（秒）、<code>delimiters</code>、<code>ignoreCase</code>、<code>disabled</code>、<code>label</code>、<code>width</code>（px）、<code>closeIcon</code>。value 存在时通过回调接收候选值并用 update({value}) 更新。派发 <code>tag-input:change</code>，事件 detail.value 为新数组。</p>
        <p>实例提供 <code>update</code>、<code>setValue</code>、<code>getValue</code>、<code>getConfig</code>、<code>reset</code>、<code>settle</code>、<code>inspect</code> 与 <code>destroy</code>。Vue 在 onMounted 挂载，onBeforeUnmount 销毁；destroy 清理所有事件、观察器、动画与节点，可重新挂载，多实例独立。代码文档与提示词使用点击时的参数、标签和主题，离线文档内嵌 Inter 字体、OFL 许可与关闭图标。</p>
      </section>
    </main>
  </div>
</template>
