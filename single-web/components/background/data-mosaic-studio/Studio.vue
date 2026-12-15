<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
// [id, label, min, max, default, unit, step]; values follow the template's Design panel percentages.
const ranges = [
  ['speed','整体速度',0,200,100,'%',1],
  ['noiseScale','噪声缩放',0,800,534,'%',1],['noiseDrift','噪声漂移',0,100,27,'%',1],['noiseSpeed','噪声速度',0,100,10,'%',1],['threshold','噪声阈值',0,100,90,'%',1],
  ['mondrianAmount','分块强度',0,100,82,'%',1],['mondrianCurve','分块曲线',0,100,98,'%',1],['mondrianSpeed','分块速度',0,100,17,'%',1],
  ['ditherMix','抖色混合',0,100,39,'%',1],['ditherSpeed','抖色速度',0,100,50,'%',1],
  ['glowRadius','光晕半径',0,100,18.6,'%',0.1],['glowMix','光晕强度',0,100,27,'%',1],
  ['bandPosition','光带位置',0,100,32,'%',1],['bandRadius','光带高度',0,100,38.4,'%',0.1],
  ['blobCount','追踪数量',0,16,8,'个',1],['blobThreshold','追踪阈值',0,100,55,'%',1],['connectionDistance','连线距离',10,150,50,'%',1],
  ['outlineThickness','轮廓粗细',0,100,39,'%',1],['outlineOpacity','轮廓强度',0,100,67,'%',1]
];
const colors = [['background','边缘色','#000000'],['color','主体色','#48c9fb'],['glow','光晕色','#05a6ec'],['highlight','追踪色','#ddd3ff'],['outline','轮廓色','#00a7da']];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Data Mosaic" category="背景" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace lab-workspace" data-category="background" aria-label="数据马赛克工作台">
          <div class="demo-column">
            <StudioToolbar replay />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
              <StageThemes default-theme="dark" />
              <div class="field"><div id="data-mosaic" class="library-data-mosaic" role="group" aria-label="数据马赛克：噪声分块持续向右流动，光晕跟随鼠标或触点"><!-- 画布由独立运行时管理 --></div></div>
            </div>
            <CodePanel filename="data-mosaic.html" technology="HTML · CSS · JavaScript · WebGL2" note="当前参数与主题同步交付" detail="无需第三方运行库，可离线复用" />
          </div>
          <SettingsPanel aria-label="数据马赛克参数">
            <section class="intro"><div class="eyebrow"><span>DATA MOSAIC · 数据马赛克</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Data Mosaic</h1></div><p class="intro-copy">让像素，组织成信号。<span>青蓝噪声被多层网格切成方块并向右流动，蓝噪抖色、运动追踪与轮廓叠加，光晕跟随指针。</span></p></section>
            <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL2</span></SettingsHeading>
            <div class="mosaic-controls">
              <div class="mosaic-control"><label for="autoplay">持续运动<input id="autoplay" type="checkbox" checked></label></div>
              <div v-for="item in ranges" :key="item[0]" class="mosaic-control"><label :for="item[0]">{{ item[1] }}<output :id="item[0]+'-value'" :for="item[0]" :data-unit="item[5]">{{ item[4] }} {{ item[5] }}</output><input :id="item[0]" type="range" :min="item[2]" :max="item[3]" :step="item[6]" :value="item[4]"></label></div>
              <div class="mosaic-control"><label for="connections">追踪连线<input id="connections" type="checkbox" checked></label></div>
              <div class="mosaic-control"><label for="labels">尺寸标签<input id="labels" type="checkbox" checked></label></div>
              <div v-for="item in colors" :key="item[0]" class="mosaic-control"><label :for="item[0]">{{ item[1] }}</label><input :id="item[0]" type="color" :value="item[2]"></div>
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>效果由下至上包含 Noise Fill、Circle、Mondrian、Dither、Vignette、Blob Tracking 与 Outline，每层都是一次 WebGL2 全屏绘制，下一层读取上一层的结果。Noise Fill 使用三维 Perlin 噪声，Scale 534%、Skew 79%、Angle 90°、Threshold 90%，颜色在 #48c9fb 与黑色之间按余弦插值并经 S 形曲线压缩；Drift 27% 让采样空间沿旋转后的轴移动，画面因此持续向右流动。Mondrian 以 16 层不同尺寸、带偏移的像素网格对 UV 加权平均，把细噪声切成大小不一、共享边界的矩形，网格偏移随时间缓慢摆动。</p>
        <p hidden data-reference-source>效果依据 Unicorn Studio「Automations」模板的图层顺序重建，由下至上为 Noise Fill、Circle、Mondrian、Dither、Vignette、Blob Tracking 与 Outline，每层都是一次 WebGL2 全屏绘制，下一层读取上一层的结果。Noise Fill 使用三维 Perlin 噪声，Scale 534%、Skew 79%、Angle 90°、Threshold 90%，颜色在 #48c9fb 与黑色之间按余弦插值并经 S 形曲线压缩；Drift 27% 让采样空间沿旋转后的轴移动，画面因此持续向右流动。Mondrian 以 16 层不同尺寸、带偏移的像素网格对 UV 加权平均，把细噪声切成大小不一、共享边界的矩形，网格偏移随时间缓慢摆动。</p>
        <p>Dither 用 64×64 蓝噪阈值把颜色量化为一级，再以 39% 混回原图，阈值相位按 Speed 50% 每两帧旋转一次。Vignette 的 Skew 为 0，只按纵向距离变暗，形成位于画面上部 32% 处、高度 38.4% 的光带。Circle 以 Add 混合 27% 的 #05a6ec 光晕，跟随指针，每帧移动剩余距离的 1/8。Blob Tracking 在四分之一分辨率下比较前后帧亮度，取 8×8 网格的运动重心并保存在 16 个槽位中，绘制方点、点线环形连接和尺寸数值；Outline 用 Sobel 检测亮度边缘，以 Overlay 方式叠加 67% 的 #00a7da。</p>
        <p>各层时间与原运行时一致：每帧按该层速度推进，换算为每秒 60 帧。「整体速度」同时缩放所有层的时钟，其余百分比与原面板数值对应。光晕、轮廓、追踪的配色可单独调整；浅色主题只改变暗角颜色。关闭「持续运动」后，只在真实指针停留期间运动，移出后回到首帧。重置会清空时间、追踪状态和指针位置并暂停，指针进入或点击实时预览后继续。页面隐藏或离开视口时暂停；减少动态效果时冻结时钟，只保留光晕跟随。</p>
        <p>放置 <code>.library-data-mosaic</code> 容器，引入一次隔离 CSS 和运行时，调用 <code>mountDataMosaic(root, config)</code>。实例提供 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>replay()</code>、<code>play()</code>、<code>pause()</code>、<code>getTrackers()</code> 和 <code>destroy()</code>；重新挂载前会先销毁旧实例，多个实例互不影响。蓝噪阈值图与数字距离场字库在本地生成，无图片或网络依赖。需要 WebGL2；追踪层还需要浮点渲染目标，不支持时只省略追踪标记。</p>
      </section>
    </main>
  </div>
</template>
