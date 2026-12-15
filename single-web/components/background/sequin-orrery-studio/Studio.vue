<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['density','光链密度',20,100,1,99,'%'], ['tilt','盘面倾角',5,60,1,10,'°'],
  ['trail','光链弧长',5,180,1,159,'°'], ['scale','构图缩放',10,300,1,72,'%'],
  ['speed','轨道旋转速度',0,100,1,75,'%'], ['hover','指针响应',0,100,1,47,'%'],
  ['x','水平偏移',-100,100,.5,0,'%'], ['y','垂直偏移',-100,100,.5,0,'%'],
  ['angle','构图旋转',-180,180,1,0,'°'], ['centerX','环心 X',-50,100,1,-20,'%'],
  ['centerY','环心 Y',0,100,1,36,'%'], ['horizon','地平线距离',20,300,1,160,'%'],
  ['roll','地平线滚转',-30,30,.1,11.4,'°'], ['rings','环带密度',20,400,1,59,''],
  ['particles','每环光链上限',1,8,1,4,''], ['innerTurns','内环圈数',1,20,1,9,'圈'],
  ['loopS','轨道周期',5,120,1,40,'s'], ['dotSize','光珠半径',.3,12,.1,1.8,'px'],
  ['lineWidth','平滑环线宽',2,40,1,16,'×0.1px'], ['glow','光晕',0,100,1,48,'%'],
  ['ambient','色带亮度',0,200,1,100,'%'], ['dotted','点状环占比',0,100,1,80,'%'],
  ['redRings','红色光链',0,100,1,34,'%'], ['whiteRings','白色光链',0,100,1,60,'%'],
  ['stars','散落光珠',0,100,1,50,'%'], ['twinkle','闪烁强度',0,100,1,69,'%'],
  ['bokeh','散景密度',0,100,1,58,'%'], ['bokehSize','散景尺寸',20,300,1,66,'%'],
  ['bokehTurns','散景周期圈数',1,20,1,3,'圈'], ['exposure','曝光',20,300,1,100,'%'],
  ['grain','颗粒',0,100,1,44,'%'], ['vignette','暗角',0,100,1,100,'%']
];
const colors = [['background','背景色','#ffffff'],['baseColor','基础蓝','#4e74d4'],['accentColor','暖色','#e0552c'],['coreColor','高光','#f2f0f0']];
useStudioRuntime([
  { "src":"effect.js" }, { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" }, { "src":"../../../../assets/lab-workbench.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Sequin Orrery" category="背景" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" data-category="background" aria-label="光珠星环工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light" data-cover-tone="dark">
            <StageThemes />
            <div class="field"><div id="sequin-orrery" class="library-sequin-orrery" role="group" aria-label="光珠星环：移动指针扭转光链，点击扩散冲击波；触屏按住移动，键盘按住 Enter 或空格"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="sequin-orrery.html" technology="HTML · CSS · JavaScript · WebGL2" note="当前参数与配色同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="光珠星环参数">
          <section class="intro"><div class="eyebrow"><span>SEQUIN ORRERY · 光珠星环</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Sequin Orrery</h1></div><p class="intro-copy">沿着光，拨动轨道。<span>透视光珠环带、柔焦散景与指针下的扭转透镜。</span></p></section>
          <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL2</span></SettingsHeading>
          <div class="orrery-controls">
            <div v-for="[key,label,min,max,step,value,unit] in ranges" :key="key" class="orrery-control"><label :for="key">{{ label }}<output :id="key+'-value'" :for="key" :data-unit="unit">{{ value }} {{ unit }}</output><input :id="key" type="range" :min="min" :max="max" :step="step" :value="value"></label></div>
            <div v-for="[key,label,value] in colors" :key="key" class="orrery-control"><label :for="key">{{ label }}</label><input :id="key" type="color" :value="value"></div>
          </div>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>使用 WebGL2 / GLSL ES 3.00 着色器、58 个色带采样点、环表、透视雅可比光珠形状与八层散景。可在浅色背景与海军蓝深色背景之间切换，构图与配色通过调试面板实时调整。</p>
        <p hidden data-reference-source>根据用户提供的 Originkit Sequin Orrery React / TypeScript 源码适配。保留 WebGL2 / GLSL ES 3.00 着色器、58 个色带采样点、环表、透视雅可比光珠形状与八层散景；默认构图采用参考属性控件中的数值，浅色背景符合索引规范，深色可切回参考的海军蓝底。未附原始截图与公开来源链接，复刻依据为源码。</p>
        <p>轨道默认自动旋转，光珠闪烁与散景持续流动，无需鼠标进入。鼠标进入后，指针透镜放大并扭转环带，横向扫动带动旋转；点击产生 1.4 秒冲击波。移出后指针响应衰减并复位，轨道继续旋转。触屏与笔仅按住移动时激活，松手或取消复位，允许纵向滚动；键盘聚焦后按住 Enter 或空格从中心激活并发出冲击波，松开复位，聚焦本身不触发。窗口失焦、隐藏和重置清除临时状态。画面离开视口或页面隐藏时暂停绘制，可见后继续。重置暂停旋转，点击“实时预览”恢复。减少动态效果时冻结轨道、闪烁、散景及冲击波，保留即时透镜与提亮。</p>
        <p>轨道周期以速度 50% 为基准；速度 75% 为 1.5 倍，0% 冻结基础轨道但保留指针反馈。光珠半径及线宽以 1200 × 800 构图为基准并随缩放变化；环心与地平线百分比相对构图高度，位置偏移相对容器宽高。DPR 上限 1.5、像素预算 420 万，并按 GPU 耗时动态降低分辨率。</p>
        <p>放置 <code>.library-sequin-orrery</code> 容器与 canvas，引入一次隔离 CSS 与脚本，调用 <code>mountSequinOrrery(root, config)</code>。实例通过 <code>root.libraryComponent</code> 提供 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>play()</code>、<code>pause()</code>、<code>destroy()</code>。reset 清除交互与时间并暂停旋转，play 恢复旋转，pause 暂停；工作台重置同时恢复默认参数并保留主题和页签。多实例独立，重复挂载清理旧实例；销毁释放事件、观察器、RAF、查询与 GPU 资源。下载为可离线打开的 HTML，需要浏览器支持 WebGL2，无图片、字体、网络或第三方运行库依赖。</p>
      </section>

    </main>
  </div>
</template>
