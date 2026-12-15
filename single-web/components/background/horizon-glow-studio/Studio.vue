<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
// [id, label, min, max, default, unit, step]
const ranges = [
  ['rest','静置亮度',0,100,41,'%',1],['follow','跟随速度',2,100,25,'%',1],
  ['beamScale','光源大小',0,150,95,'%',1],['beamCurve','光源衰减',0,200,75,'%',1],
  ['nebulaBrightness','星云亮度',0,100,38,'%',1],['nebulaCurve','星云衰减',0,200,29,'%',1],['nebulaScale','星云密度',0,100,65,'%',1],
  ['nebulaAmplitude','星云起伏',0,100,75,'%',1],['nebulaSize','星云范围',0,100,50,'%',1],['nebulaSpeed','星云流速',0,100,20,'%',1],
  ['flareThickness','光晕厚度',0,200,120,'%',1],['flareCurve','光晕衰减',0,200,125,'%',1],['flareLength','光晕长度',0,150,55,'%',1],['flareOpacity','光晕强度',0,100,40,'%',1],
  ['horizon','地平线位置',40,95,77.7,'%',0.1],['horizonWidth','地平线宽度',100,400,152.9,'%',0.1]
];
const colors = [['stop0','底色','#00070f'],['stop1','渐变 18%','#002651'],['stop2','渐变 37%','#00478c'],['stop3','渐变 54%','#006dd3'],['stop4','渐变 70%','#459aff'],['stop5','渐变 85%','#9cc7ff'],['stop6','光源核心','#e8f2ff']];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Horizon Glow" category="背景" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace lab-workspace" data-category="background" aria-label="地平线辉光工作台">
          <div class="demo-column">
            <StudioToolbar replay />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
              <StageThemes default-theme="dark" />
              <div class="field"><div id="horizon-glow" class="library-horizon-glow" role="group" aria-label="地平线辉光：指针越靠近地平线中央，光源、星云与光晕越亮"><!-- 画布由独立运行时管理 --></div></div>
            </div>
            <CodePanel filename="horizon-glow.html" technology="HTML · CSS · JavaScript · WebGL2" note="当前参数与主题同步交付" detail="无需第三方运行库，可离线复用" />
          </div>
          <SettingsPanel aria-label="地平线辉光参数">
            <section class="intro"><div class="eyebrow"><span>HORIZON GLOW · 地平线辉光</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Horizon Glow</h1></div><p class="intro-copy">靠近一点，天就亮了。<span>光源藏在地平线后，随指针靠近升起，星云与横向光晕一同被点亮。</span></p></section>
            <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL2</span></SettingsHeading>
            <div class="horizon-controls">
              <div v-for="item in ranges" :key="item[0]" class="horizon-control"><label :for="item[0]">{{ item[1] }}<output :id="item[0]+'-value'" :for="item[0]" :data-unit="item[5]">{{ item[4] }} {{ item[5] }}</output><input :id="item[0]" type="range" :min="item[2]" :max="item[3]" :step="item[6]" :value="item[4]"></label></div>
              <div class="horizon-control"><label for="autoplay">星云持续流动<input id="autoplay" type="checkbox" checked></label></div>
              <div v-for="item in colors" :key="item[0]" class="horizon-control"><label :for="item[0]">{{ item[1] }}</label><input :id="item[0]" type="color" :value="item[2]"></div>
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>把指针移向画面下方中央，光会从地平线后升起；移远则逐渐暗下。触屏按住并拖动，松手后回到静置状态。指针与光源的距离除以画面对角线，得到 0–1 的接近度，再按三条不同的衰减曲线分别驱动光源大小、星云亮度和光晕厚度：星云最先亮起，光源随后，横向光晕只在贴近时铺开。</p>
        <p>画面由一次 WebGL2 绘制完成：点光按距离倒数衰减；星云沿视线步进 40 次，累积三层旋转噪声；一个宽 152.9%、宽高比 2.74 的黑色椭圆遮住下半部分，形成微微弯曲的地平线；横向光晕以滤色方式叠加 40%。最后把整幅画面的明度映射到 7 段蓝色渐变，因此更换渐变颜色即可得到新的色调。</p>
        <p>「静置亮度」是没有指针时的接近度，默认 41%，相当于指针停在画面左上角；调参时想一直看清光源，可先把它调高。「跟随速度」表示每帧走完剩余距离的比例。「衰减」越大，光越集中在地平线附近。关闭「星云持续流动」后，星云只在指针停留时流动。重置会回到静置状态并暂停，指针再次进入或点击实时预览后继续。页面隐藏或离开视口时暂停；减少动态效果时星云静止，光照直接到位。</p>
        <p>放置 <code>.library-horizon-glow</code> 容器，引入隔离 CSS 与运行时，调用 <code>mountHorizonGlow(root, config)</code>。实例提供 <code>update(config)</code>、<code>getConfig()</code>、<code>getLight()</code>、<code>reset()</code>、<code>replay()</code>、<code>play()</code>、<code>pause()</code> 和 <code>destroy()</code>；重新挂载前会先销毁旧实例，多个实例互不影响。需要 WebGL2，不依赖图片或网络。标题等内容可放在容器上方，并设置 <code>pointer-events:none</code>，以免挡住指针。</p>
      </section>
    </main>
  </div>
</template>
