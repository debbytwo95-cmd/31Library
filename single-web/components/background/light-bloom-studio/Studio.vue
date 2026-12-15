<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['rise','光照延伸',0,100,79,'%'], ['spread','光照扩散',0,100,72,'%'],
  ['speed','呼吸与漂移速度',0,200,100,'%'], ['hover','跟随与提亮强度',0,200,114,'%'],
  ['count','光束数量',1,60,17,'束'], ['amount','光束浓度',0,100,70,'%'],
  ['drift','光束漂移',0,200,79,'%'], ['grain','颗粒',0,100,12,'%'],
  ['vignette','暗角',0,100,25,'%']
];
useStudioRuntime([
  { "src":"effect.js" }, { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" }, { "src":"../../../../assets/lab-workbench.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Light Bloom" category="背景" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" data-category="background" aria-label="边缘光晕工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
            <StageThemes default-theme="dark" />
            <div class="field"><div id="light-bloom" class="library-light-bloom" role="group" aria-label="边缘光晕：移动指针，触屏按住移动，键盘按住 Enter 或空格"><canvas aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="light-bloom.html" technology="HTML · CSS · JavaScript · WebGL" note="当前参数与配色同步交付" detail="无需第三方运行库" />
        </div>
        <SettingsPanel aria-label="边缘光晕参数">
          <section class="intro"><div class="eyebrow"><span>LIGHT BLOOM · 边缘光晕</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Light Bloom</h1></div><p class="intro-copy">让光，从边缘升起。<span>柔和紫色光晕与细腻光束，随真实指针呼吸、漂移。</span></p></section>
          <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL</span></SettingsHeading>
          <div class="bloom-controls">
            <div class="bloom-control"><label for="variant">光照模式</label><select id="variant"><option value="shafts">光束 Shafts</option><option value="bloom">柔光 Bloom</option></select></div>
            <div class="bloom-control"><label for="direction">出光边缘</label><select id="direction"><option value="bottom">底部</option><option value="top">顶部</option><option value="left">左侧</option><option value="right">右侧</option></select></div>
            <div v-for="[key,label,min,max,value,unit] in ranges" :key="key" class="bloom-control"><label :for="key">{{ label }}<output :id="key+'-value'" :for="key">{{ value }} {{ unit }}</output><input :id="key" type="range" :min="min" :max="max" step="1" :value="value"></label></div>
            <div class="bloom-control"><label for="background">背景色</label><input id="background" type="color" value="#000000"></div>
            <div class="bloom-control"><label for="baseColor">基础色</label><input id="baseColor" type="color" value="#6b2bf5"></div>
            <div class="bloom-control"><label for="accentColor">高光色</label><input id="accentColor" type="color" value="#efe6ff"></div>
          </div>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>使用 WebGL 片元着色器：光源位于所选边缘之外，以指数距离衰减形成光晕，通过两层一维噪声调制光束；基础色过渡到高光色，叠加静态颗粒与暗角。默认使用深色黑底，浅色模式可切换为白色背景，参数可在调试面板中实时修改。</p>
        <p hidden data-reference-source>根据用户提供的 Originkit Light Bloom React / TypeScript 源码适配，保留原 WebGL 片元着色器：光源位于所选边缘之外，以指数距离衰减形成光晕，通过两层一维噪声调制光束；基础色过渡到高光色，叠加静态颗粒与暗角。默认使用参考中的深色黑底，浅色模式可切换为白色背景；其余默认参数沿用参考。未附公开来源链接。</p>
        <p>鼠标进入后光源沿边缘跟随并提亮，呼吸与光束漂移默认自动播放，无需鼠标进入；移出后约 1.3 秒内光源居中、提亮恢复，背景继续流动。上下出光时跟随横向位置，左右出光时跟随纵向位置。触屏与笔按住移动，松手或取消复位，允许页面纵向滚动；键盘聚焦后按住 Enter 或空格从中心激活，松开复位。聚焦本身不触发。失焦、页面隐藏和重置清除交互；减少动态效果时关闭时间变化及缓动，保留即时光源定位与提亮并停止自动播放。画面离开视口或页面隐藏时暂停绘制，重新可见后恢复；重置暂停播放，点击“实时预览”可恢复。</p>
        <p>延伸、扩散、浓度、颗粒、暗角为百分比；速度 100% 表示着色器时间每秒推进 2，漂移为时间倍率的百分比，光束数量为噪声采样频率。跟随强度最高 100% 达到指针位置，超过部分继续增强亮度；提亮增量为强度乘 0.25。指针与亮度的指数跟随速率分别为 8/s、5/s，DPR 最高 2。柔光模式不使用光束数量、浓度和漂移参数。</p>
        <p>复制结构、引入一次隔离 CSS 与脚本，调用 <code>mountLightBloom(root, config)</code>。实例通过 <code>root.libraryComponent</code> 提供 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>play()</code>、<code>pause()</code>、<code>destroy()</code>；reset 清除交互并暂停播放，play 恢复；工作台重置同时恢复默认参数并保留主题与页签。重复挂载先清理旧实例，多实例独立；销毁释放事件、观察器、动画帧和 WebGL 资源。下载为可离线打开的独立 HTML，浏览器须支持 WebGL，不依赖图片、字体或外部网络。</p>
      </section>

    </main>
  </div>
</template>
