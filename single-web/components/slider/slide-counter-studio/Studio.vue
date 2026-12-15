<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/studio-controls.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Slide Counter" category="滑块" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="幻灯计数器工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="slide-counter" class="library-slide-counter" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="slide-counter.html" technology="HTML · CSS · JavaScript" note="同步当前页码与参数" detail="双边弹簧 · 逐位滚动" />
          </div>
          <SettingsPanel aria-label="幻灯计数器参数">
            <section class="intro">
              <div class="eyebrow"><span>SLIDE COUNTER · 幻灯计数器</span><span class="tag">拖动交互 · drag</span></div>
              <div class="title-row"><h1>Slide Counter<span class="title-period">.</span></h1></div>
              <p class="intro-copy">一条细线，翻到下一页。<span>前沿先行，后沿追上；数字逐位滚动，在轻微回弹后落定。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <div class="range-control"><label for="total">幻灯总数<output id="total-output" for="total">9<span>页</span></output></label><input id="total" type="range" min="2" max="24" step="1" value="9"></div>
            <div class="range-control"><label for="initial">初始页码<output id="initial-output" for="initial">2<span>页</span></output></label><input id="initial" type="range" min="1" max="9" step="1" value="2"></div>
            <div class="select-control"><label for="tone">滑块配色</label><select id="tone"><option value="auto">Auto · 跟随主题</option><option value="butter">Butter · 奶油黄</option><option value="ink">Ink · 墨色</option><option value="white">White · 白色</option></select></div>
            <div class="range-control"><label for="speed">运动速度<output id="speed-output" for="speed">1<span>×</span></output></label><input id="speed" type="range" min="0.5" max="2" step="0.1" value="1"></div>
            <div class="range-control"><label for="width">组件宽度<output id="width-output" for="width">460<span>px</span></output></label><input id="width" type="range" min="260" max="680" step="10" value="460"></div>
            <p class="settings-note">点按或拖动轨道选页；方向键与圆形按钮循环翻页，Home／End 直达首尾。白色滑块适合深色主题。</p>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>点击、轻触或拖动细线选择页码。左右圆形按钮支持 Enter／空格；聚焦轨道后使用方向键循环翻页，Home／End 直达首尾。数字补齐两位，十位比个位晚 70ms；默认速度下滚动 620ms。滑块两条边分别由弹簧驱动，前沿更快，后沿拉长后跟进。组件初始静止，无自动翻页。</p>
        <p>总数为 2–24 页，初始页码限制在总数内，宽度为 260–680px 并随容器收缩，速度为 0.5–2 倍。Auto 配色跟随主题，也可指定奶油黄、墨色或白色。修改参数静态同步，不触发翻页动画；重置恢复 9 页、第 2 页、460px、1 倍与 Auto 配色。减少动态效果时直接换页；Escape、触控取消、窗口失焦或页面隐藏结束拖动并落定，保留已选页码。</p>
        <p>放置 <code>.library-slide-counter</code> 容器，引入 <code>effect.css</code> 与 <code>effect.js</code>，调用 <code>LibrarySlideCounter.mount(root, config)</code>。使用 <code>onChange({ value, total })</code> 或 <code>slide-counter:change</code> 事件关联幻灯内容；此计数器自身不包含图片轮播。可调用 <code>go(page)</code>、<code>update(patch)</code>、<code>reset()</code>、<code>settle()</code>、<code>getConfig()</code>、<code>getState()</code> 与 <code>destroy()</code>。外部静态定位可用 <code>go(page, { animate: false })</code>。Vue 在 onMounted 挂载，onBeforeUnmount 销毁；多实例独立，重复挂载自动释放旧实例。</p>
        <p>原生 DOM、Web Animations API 与 requestAnimationFrame，无第三方运行依赖。数字使用 Inter Regular 12.5px。箭头使用公共 chevron-down.svg 旋转；独立代码内嵌同一图标、Inter 字体及许可，可离线运行。</p>
        <p hidden data-reference-source>参考 Tobia Donadon Construct Design 的 Slide counter：https://www.tobiadonadon.com/projects/construct/design?kind=component&amp;block=slide-counter。完整 React 源码为付费内容，未获取；根据真实预览、可见 CSS 及公开两边弹簧片段独立实现。前沿刚度 420、后沿 150、阻尼比 0.72，数字 620ms cubic-bezier(.3,1.35,.5,1) 与十位 70ms 延迟。按仓库规范适配浅色封面与 Inter 数字，未继承自动演示。</p>
      </section>
    </main>
  </div>
</template>
