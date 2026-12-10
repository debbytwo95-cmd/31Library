<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['size','标志画幅',20,82,78,'%'],['lines','灯丝行数',8,48,23,'行'],['thickness','顶部灯丝占比',25,95,88,'%'],
  ['taper','底部相对宽度',10,100,28,'%'],['entryDuration','入场时长',400,4000,1600,'ms'],
  ['heat','热光强度',20,180,100,'%'],['glow','光晕扩散',0,150,85,'%'],['grain','颗粒强度',0,50,18,'%'],
  ['distortion','热浪扭曲',0,100,35,'%'],['speed','升温波动速度',20,200,100,'%']
];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Heater Logo" category="背景" /></header>
    <main><div class="studio-viewport">
      <section class="intro"><div class="eyebrow"><span>HEATER LOGO · 热光标志</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Heater Logo</h1></div><p class="intro-copy">把标志点亮成一组温热灯丝。<span>横向栅格、橙红光晕与细微热浪，在真实操作时升温。</span></p></section>
      <section class="workspace lab-workspace" data-category="background" aria-label="热光标志工作台">
        <div class="demo-column"><StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
            <StageThemes default-theme="dark" /><div class="field"><div id="heater" class="library-heater-logo" role="group" aria-label="热光标志：鼠标移入升温；触屏或键盘按住 Enter、空格升温，松开冷却"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="heater-logo.html" technology="HTML · CSS · JavaScript · WebGL" note="当前参数、主题与标志同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="热光标志参数"><SettingsHeading><span class="settings-state" id="state">WebGL · 静止</span></SettingsHeading>
          <div class="lab-actions"><button id="opening" type="button">重播入场</button></div>
          <div class="heater-controls">
            <div v-for="[key,label,min,max,value,unit] in ranges" :key="key" class="range-control"><label :for="key">{{ label }}<output :id="key+'-value'" :for="key">{{ value }} {{ unit }}</output></label><input :id="key" type="range" :min="min" :max="max" step="1" :value="value"></div>
            <div class="range-control"><label for="color">热光颜色</label><input id="color" type="color" value="#ff6529"></div>
          </div>
        </SettingsPanel>
      </section></div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>参考 Aryna Livadari 在 Unicorn Studio 的「Animated logo as heater effect」可见画面及用户补充：横向灯丝从上往下逐渐变细，间隙逐渐加宽；入场时从上往下一节一节亮起。叠加上亮下暖的热光渐变、柔光、向下重影与颗粒；使用仓库 31Library 标志，浅色数字镂空。未取得原始工程参数，具体时长与输入映射为本次适配。</p>
        <p>详情加载标志后播放一次入场，默认 1600ms，随后静止，可点「重播入场」再次播放。各行中心等距，顶部灯丝占每行 88%，底部收窄至顶部的 28%，因此间隙从上往下扩大；每节按行号错峰点亮，未亮部分的光晕也同步遮蔽。封面初始完整静止，真实移入才播放逐节入场，移出取消并恢复完整静止画面。鼠标进入后约 0.8 秒升温，热浪与亮度波动只在操作期间推进；离开后约 1.4 秒冷却复位。触屏按住、键盘 Enter 或空格按住升温，松开或取消冷却，允许纵向滚动。失焦、隐藏、重置立即清除动画；减少动态效果时直接显示完整标志，只保留即时亮度反馈。</p>
        <p>原生 WebGL 1，无第三方依赖。先放置专属结构、引入隔离 CSS 和脚本，再调用 <code>mountHeaterLogo(root, config)</code>；标志采用暗色实体、浅色镂空的图片遮罩。通过 <code>root.libraryComponent</code> 调用 <code>update(config)</code>、<code>getConfig()</code>、<code>open()</code>、<code>reset()</code>、<code>destroy()</code>。<code>entrance:false</code> 可关闭首次入场，<code>open()</code> 从头重播，<code>reset()</code> 取消入场并显示完整静止画面。多实例独立，销毁释放事件、观察器、动画与 GPU 资源。代码文档内嵌同一标志，可离线运行，浏览器需支持 WebGL。重置恢复参数并保留主题与页签。</p>
      </section>
    </main>
  </div>
</template>
