<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['size','标志画幅',20,82,76,'%'],['lines','灯丝行数',8,48,20,'行'],['thickness','灯丝基准粗细',0,100,78,'%'],
  ['taper','粗细渐变强度',0,100,77,'%'],['entryDuration','入场时长',400,4000,2560,'ms'],['rowStagger','逐节错峰',0,100,82,'%'],
  ['heat','热光强度',20,180,60,'%'],['glow','辉光强度',0,150,78,'%'],['streak','横向拖光',0,100,38,'%'],['ambient','环境投光',0,200,100,'%'],['grain','颗粒强度',0,50,18,'%'],
  ['distortion','热浪扭曲',0,100,35,'%'],['speed','升温波动速度',20,200,100,'%']
];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Heater Logo" category="背景" /></header>
    <main><div class="studio-viewport">
      <section class="workspace lab-workspace" data-category="background" aria-label="热光标志工作台">
        <div class="demo-column"><StudioToolbar replay />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
            <StageThemes default-theme="dark" /><div class="field"><div id="heater" class="library-heater-logo" role="group" aria-label="热光标志：鼠标移入升温；触屏或键盘按住 Enter、空格升温，松开冷却"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="heater-logo.html" technology="HTML · CSS · JavaScript · WebGL" note="当前参数、主题与标志同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="热光标志参数">
          <section class="intro"><div class="eyebrow"><span>HEATER LOGO · 热光标志</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Heater Logo</h1></div><p class="intro-copy">把标志点亮成一组温热灯丝。<span>横向栅格、橙红光晕与细微热浪，在真实操作时升温。</span></p></section>
          <SettingsHeading><span class="settings-state" id="state">WebGL · 静止</span></SettingsHeading>
          <div class="heater-controls">
            <div v-for="[key,label,min,max,value,unit] in ranges" :key="key" class="range-control"><label :for="key">{{ label }}<output :id="key+'-value'" :for="key">{{ value }} {{ unit }}</output></label><input :id="key" type="range" :min="min" :max="max" step="1" :value="value"></div>
            <div class="range-control"><label for="color">热光颜色</label><input id="color" type="color" value="#f16a39"></div>
          </div>
        </SettingsPanel>
      </section></div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>默认使用 20 行灯丝、基准粗细 78%、渐变强度 77%、0° 竖向渐变、热光强度 60% 与光晕 78%。灯丝沿标志高度连续变细，间隙逐渐加宽；标志使用 31Library 站点图标，可调节粗细、入场时序和热光，并通过鼠标、触屏或键盘触发升温。</p>
        <p hidden data-reference-source>已对照 Aryna Livadari 的 Unicorn Studio「Electric Heater Mark」图层控制项和片元着色器，采用原参考的 20 行、基准粗细 78%、渐变强度 77%、0° 竖向渐变、热光强度 60% 与光晕 78%。灯丝沿标志高度连续变细，间隙逐渐加宽；粗细与入场时序沿用参考公式，标志采用已确认的 31Library 站点图标，鼠标升温与输入映射为工作台适配。</p>
        <p>详情加载标志后播放一次 2560ms 入场，可点演示工具栏右侧的播放按钮，按当前参数从头重播。默认每节间隔约 62.53ms，先以目标宽度 14% 的暗红细丝点燃，在前 160ms 内短暂闪烁，再用 220ms 长到完整粗细；约 1.44 秒全部长齐，整体热光从约 0.49 秒起持续升温到 2.56 秒。顶部与底部行中心的灯丝分别占行距约 90.11% 和 30.13%。光晕随整体热量平滑增强，结束后静止。封面初始完整静止，真实移入播放入场，移出复位。触屏与键盘按住升温，松开或取消冷却；失焦、隐藏、重置清除动画，减少动态效果时直接显示完整标志。</p>
        <p hidden data-reference-source>详情加载标志后播放一次 2560ms 入场，可点演示工具栏右侧的播放按钮，按当前参数从头重播。默认每节间隔约 62.53ms，先以目标宽度 14% 的暗红细丝点燃，在前 160ms 内短暂闪烁，再用 220ms 长到完整粗细；约 1.44 秒全部长齐，整体热光从约 0.49 秒起持续升温到 2.56 秒。顶部与底部行中心的灯丝分别占行距约 90.11% 和 30.13%，来自原参考粗细混合公式。光晕随整体热量平滑增强。原参考的闲置循环不继承，结束后静止。封面初始完整静止，真实移入播放入场，移出复位。触屏与键盘按住升温，松开或取消冷却；失焦、隐藏、重置清除动画，减少动态效果时直接显示完整标志。</p>
        <p>光晕投影分三层计算：以 6 个方向、两圈半径采样标志轮廓，得到红橙色辉光；向左右各采样 6 次，形成横向拖光，默认长度控制值 38%；背后叠加 <code>#1a0402</code> 暗红环境投光，宽、高扩散尺度分别为标志的 1.25 倍和 2.25 倍。三层随整体升温曲线增强，保留轮廓外扩散与内部镂空的映光，不做逐行硬裁切。辉光、拖光和环境投光可分别调节，封面、预览与导出共用同一着色器。</p>
        <p hidden data-reference-source>光晕投影按原参考分三层计算：以 6 个方向、两圈半径采样标志轮廓，得到红橙色辉光；向左右各采样 6 次，形成横向拖光，默认长度控制值 38%；背后叠加 <code>#1a0402</code> 暗红环境投光，宽、高扩散尺度分别为标志的 1.25 倍和 2.25 倍。三层随整体升温曲线增强，保留轮廓外扩散与内部镂空的映光，不做逐行硬裁切。辉光、拖光和环境投光可分别调节，封面、预览与导出共用同一着色器。</p>
        <p>原生 WebGL 1，无第三方依赖。先放置专属结构、引入隔离 CSS 和脚本，再调用 <code>mountHeaterLogo(root, config)</code>；标志采用暗色实体、浅色镂空的图片遮罩。通过 <code>root.libraryComponent</code> 调用 <code>update(config)</code>、<code>getConfig()</code>、<code>open()</code>、<code>reset()</code>、<code>destroy()</code>。<code>entrance:false</code> 可关闭首次入场，<code>open()</code> 从头重播，<code>reset()</code> 取消入场并显示完整静止画面。多实例独立，销毁释放事件、观察器、动画与 GPU 资源。代码文档内嵌同一标志，可离线运行，浏览器需支持 WebGL。重置恢复参数并保留主题与页签。</p>
      </section>
    </main>
  </div>
</template>
