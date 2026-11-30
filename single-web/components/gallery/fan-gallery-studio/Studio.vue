<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
import ParameterRange from './ParameterRange.vue';
import { numericControls, presets, imageLibrary, defaultItems } from './controls.js';

useStudioRuntime([
  {
    "src": "dist/fan-gallery.js"
  },
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "app.js", "type": "module"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Fan Gallery" category="画廊" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>FAN GALLERY · 扇形画廊</span><span class="tag">悬停 / 弹性让位</span></div>
        <div class="title-row"><h1>Fan Gallery<span class="title-period">.</span></h1></div>
        <p class="intro-copy">把每一张，展开来看。<span>图片沿曲线铺陈，指尖经过，轻盈抬起。</span></p>
      </section>
      <section class="workspace" aria-label="扇形画廊工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="fan-gallery" data-library-fan-gallery></div></div>
          </div>
          <CodePanel filename="fan-gallery.html" technology="React · CSS · Spring" note="组件代码同步当前参数" detail="React 与图片已内嵌" />
        </div>
        <aside class="settings" id="controls" aria-label="扇形画廊参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">拖动滑块或直接输入数值。预设保留卡宽，可搭配任意入场；选择预设或入场方式后重播。</p>
          <fieldset class="fan-control-group">
            <legend><h3>动效 · Motion</h3></legend>
            <div class="fan-control-fields">
              <div class="select-control" title="六种预设保留当前卡宽，不改变卡片数量、入场方式和播放设置。"><label for="preset">动效预设</label><select id="preset"><option v-for="preset in presets" :key="preset.value" :value="preset.value">{{ preset.label }}</option><option id="custom-preset" value="custom" disabled hidden>自定义 · Custom</option></select></div>
              <div class="select-control"><label for="count">卡片数量</label><select id="count"><option v-for="count in 15" :key="count" :value="count" :selected="count === 5">{{ count }} 张</option></select></div>
              <div class="select-control"><label for="entrance">入场方式</label><select id="entrance"><option value="stack">色卡展开 · Stack spread</option><option value="deal">弧线发牌 · Deal</option><option value="rise">下方升起 · Rise</option><option value="flip">侧面翻转 · Flip</option><option value="circular">圆弧扫入 · Circular sweep</option><option value="deck">整叠展开 · Deck unfold</option></select></div>
              <div class="select-control"><label for="stackFrom">前方叠放侧</label><select id="stackFrom"><option value="left">左侧在前</option><option value="right">右侧在前</option></select></div>
              <ParameterRange v-for="control in numericControls.filter(control => control.group === 'motion')" :key="control.key" :control="control" />
            </div>
            <p id="fan-fit-note" class="fan-control-note" role="status"></p>
          </fieldset>
          <fieldset class="fan-control-group">
            <legend><h3>播放 · Playback</h3></legend>
            <div class="fan-control-fields">
              <div class="select-control"><label for="trigger">播放触发</label><select id="trigger"><option value="auto">挂载时入场</option><option value="scroll" selected>滚动进入</option><option value="manual">手动播放</option><option value="hover">悬停 / 聚焦</option></select></div>
              <div class="toggle-row" data-scroll-control><label for="separateScroll">分别设置滚动方向</label><input id="separateScroll" type="checkbox"></div>
              <ParameterRange v-for="control in numericControls.filter(control => control.group === 'playback')" :key="control.key" :control="control" data-scroll-control :hidden="control.key === 'viewportStartUp'" />
              <div class="toggle-row" data-scroll-control><label for="once">仅滚动入场一次</label><input id="once" type="checkbox" checked></div>
            </div>
            <p class="fan-control-note">滚动设置从视口顶部量起；按住入场线滑块查看辅助线。关闭独立方向时，向上入场线为 100% 减去向下入场线。</p>
          </fieldset>
          <fieldset class="fan-control-group">
            <legend><h3>外观 · Appearance</h3></legend>
            <div class="fan-control-fields"><ParameterRange v-for="control in numericControls.filter(control => control.group === 'appearance')" :key="control.key" :control="control" /></div>
          </fieldset>
          <fieldset class="fan-control-group">
            <legend><h3>图片 · Content</h3></legend>
            <p class="fan-control-note">从公共图片库选择路径，点击“应用图片”后生效。改变数量时以中间卡片为基准保留图片，新增槽位复用默认图片。</p>
            <div class="fan-control-fields fan-image-fields">
              <div v-for="index in 15" :key="index" class="select-control fan-image-row" :hidden="index > 5"><label :for="'image-' + index">图片 {{ index }}</label><input :id="'image-' + index" type="text" list="fan-image-options" :value="defaultItems[(index - 1) % 5].src" autocomplete="off" spellcheck="false"></div>
            </div>
            <datalist id="fan-image-options"><option v-for="image in imageLibrary" :key="image.src" :value="image.src">{{ image.alt }}</option></datalist>
            <p id="fan-image-status" class="fan-control-note" role="status" aria-live="polite"></p>
            <div class="settings-actions"><button id="apply-images" class="library-button" data-variant="secondary" type="button">应用图片</button><button id="reset-images" class="library-button" data-variant="ghost" type="button">重置图片</button></div>
          </fieldset>
          <div class="settings-actions"><button id="replay" class="library-button" data-variant="secondary" type="button">重新入场</button></div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一条曲线，五个视角<span>每张图片都有自己的弹簧</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / FAN</div><h3>对称铺陈</h3><p>等尺寸卡片的中心沿对称曲线分布，外侧逐渐下落并向外倾斜。间距以卡宽为单位，左侧默认叠在前方。</p></article>
          <article><div class="principle-top">02 / SPACE</div><h3>整侧让位</h3><p>指针进入固定的横向槽位，卡片抬起、转正、置顶。两侧各自整体滑开，按每张旋转卡片的实际边缘计算留白。</p></article>
          <article><div class="principle-top">03 / ARRIVE</div><h3>六种抵达</h3><p>色卡展开、弧线发牌、下方升起、侧面翻转、圆弧扫入与整叠到达。时长、弹性与逐张延迟分别可调。</p></article>
        </div>
      </section>
      <DownloadGuide title="把扇形画廊，带进你的项目" description="当前参数与同一组本地图片同步交付，附 React 原组件与静态示例。" />
      <section class="integration-notes"><h2>交互与接入</h2>
        <p>鼠标按卡片静止位置的横向槽位选择；触屏轻触选择卡片，轻触外侧或取消操作可清除。Tab 聚焦，左右方向键切换，Home / End 直达两端，Escape 收回。可选 items.href 将卡片变成真实链接。移出后保留键盘焦点，失焦或窗口失去焦点时清除临时交互。</p>
        <p>默认 trigger 为 scroll，viewportStart 为 75%，once 为 true。可选择挂载入场、滚动、手动或悬停触发；独立设置上下滚动入场线，按住滑块可查看视口辅助线。普通数值实时更新，选择预设或入场方式后主动重播，不加入闲置循环。预设保持当前卡宽，支持 1–15 张图片；图片编辑需点击应用。减少动态效果时直接终态。重置恢复默认参数和五张默认图片、清除选择，保留主题和页签。</p>
        <p>React 项目从 <code>./components/fan-gallery</code> 导入 <code>FanGallery</code>，传入 items 和参数，组件自动引入 CSS。静态页面引入 <code>dist/fan-gallery.css</code> 与 <code>dist/fan-gallery.js</code>，调用 <code>LibraryFanGallery.mount(element, config, items)</code>；返回 update、play、replay、finish、reset、getConfig 和 destroy。多实例独立，移除前调用 destroy；重复挂载先清理旧实例。</p>
        <p>复制代码排除公共导航与工作台；图片、React 运行时和许可内嵌，可接入已有页面。下载包内 index.html 可离线打开，Example.tsx 为本次参数的 React 用法。修改源码后运行 npm install、npm run build，静态部署无需构建。图片来自仓库 assets/images，仅供界面演示。</p>
      </section>
    </main>
  </div>
  <div id="fan-viewport-guides" class="fan-viewport-guides" aria-hidden="true" hidden>
    <div class="fan-viewport-guide" data-guide="down"><span>向下滚动 <b></b></span></div>
    <div class="fan-viewport-guide" data-guide="up"><span>向上滚动 <b></b></span></div>
  </div>
</template>
