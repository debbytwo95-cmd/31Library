<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{ src:'effect.js' }, { src:'../../../../assets/copy-springs.js' }, { src:'../../../../assets/delivery.js' }, { src:'app.js' }]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Gradient Section" category="区块转场" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="渐变区块转场工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="gradient-section" class="library-gradient-section" role="region" aria-label="渐变区块，向下滚动查看下一节" tabindex="0"></div></div>
            </div>
            <CodePanel filename="gradient-section.html" technology="HTML · CSS · Canvas 2D" note="区块代码同步当前参数" detail="原生滚动 · 柔边曲面" />
          </div>
          <SettingsPanel aria-label="渐变区块参数">
            <section class="intro">
              <div class="eyebrow"><span>GRADIENT SECTION · 渐变区块转场</span><span class="tag">滚动 / 点击</span></div>
              <div class="title-row"><h1>Gradient Section<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让内容，穿过一道柔光。<span>苔绿曲面随滚动扫过两个区块，反向滚动即刻回溯。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">在左侧区块内滚动，或点击 Next chapter。封面移入展开，移出复位。</p>
            <div v-for="item in [{id:'curve',label:'曲面弧度',min:0,max:100,value:65,unit:'%'},{id:'softness',label:'柔边宽度',min:3,max:40,value:18,unit:'%'},{id:'distance',label:'滚动距离',min:100,max:400,value:200,unit:'%'},{id:'inertia',label:'滚动惯性',min:0,max:400,value:160,unit:'ms'},{id:'elasticity',label:'拉伸幅度',min:0,max:100,value:70,unit:'%'},{id:'recovery',label:'尾部回收',min:200,max:1400,value:720,unit:'ms'}]" :key="item.id" class="range-control">
              <label :for="item.id">{{ item.label }}<output :id="item.id + '-output'" :for="item.id">{{ item.value }}<span>{{ item.unit }}</span></output></label>
              <input :id="item.id" type="range" :min="item.min" :max="item.max" step="1" :value="item.value">
            </div>
            <div v-for="item in [{id:'glow',label:'光晕颜色',value:'#64775a'},{id:'paper',label:'区块底色',value:'#f0f1eb'},{id:'ink',label:'曲面深色',value:'#121312'}]" :key="item.id" class="range-control"><label :for="item.id">{{ item.label }}</label><input :id="item.id" type="color" :value="item.value"></div>
            <div v-for="item in [{id:'first',label:'首节标题',value:'Autumn on'},{id:'firstSub',label:'首节副标题',value:'the high moor'},{id:'second',label:'末节标题',value:'Home by'},{id:'secondSub',label:'末节副标题',value:'Sunday supper'}]" :key="item.id" class="range-control"><label :for="item.id">{{ item.label }}</label><input :id="item.id" type="text" :value="item.value" maxlength="80"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>曲面连接两个区块<span>真实滚动决定转场进度</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / SCROLL</div><h3>内容与进度同步</h3><p>原生滚动容器内固定一屏画面。滚轮、触屏纵向滑动、聚焦后方向键与 Page Up／Down 均可前后浏览，按钮可抵达另一节。</p></article>
          <article><div class="principle-top">02 / GRADIENT</div><h3>中间拉长，两侧跟随</h3><p>曲面的两侧与中间分别响应滚动，形成真实的轮廓拉伸，弧度和宽度一起变化。绿色柔边随形变贴合，反向滚动会改变拉扯方向。</p></article>
          <article><div class="principle-top">03 / REST</div><h3>长尾慢慢回收</h3><p>末段先保留被拉长的宽弧，再柔和变浅、展平。尾弧与上沿独立缓慢回收，避免突然缩尖或提前退走；收稳后停止绘制，重置立即恢复首节。</p></article>
        </div>
      </section>
      <section class="integration-notes"><h2>使用与接入</h2>
        <p hidden data-reference-source>参考 Julian Fella 的 <a href="https://visualexplorer.app/p/one-of-my-favorite-animations-from-our-new-annnima-6c7ef6" target="_blank" rel="noopener">Gradient Section Transition</a> 循环视频，独立实现可见的曲面、绿色柔光与明暗转场。视频无法确认原始触发方式，本站采用真实滚动驱动，不继承循环演示，未使用原始源码。</p>
        <p>基于 Vue 3 + Vite 工作台，预览、封面与交付共用独立 Canvas 2D 运行时，无新增依赖、图片或图标。标题使用系统 Georgia 衬线字体，辅助文字内嵌 Inter 与许可。深色主题切换工作台底色，区块配色由三个颜色参数控制。</p>
        <p>放置带 <code>library-gradient-section</code> 类的容器，引入样式和脚本后调用 <code>LibraryGradientSection.mount(root, config)</code>。可通过 <code>update()</code>、<code>reset()</code>、<code>go(true|false)</code> 和 <code>destroy()</code> 控制实例。多实例独立，重复挂载自动清理；销毁释放滚动监听、尺寸观察及待绘制帧。交付 HTML 可离线运行。</p>
      </section>
    </main>
  </div>
</template>
