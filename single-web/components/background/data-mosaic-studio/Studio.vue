<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
const ranges = [
  ['speed','运动速度',0,150,60,'%'],['flow','噪声漂移',0,100,27,'%'],['noiseSpeed','噪声演化',0,100,10,'%'],['partitionSpeed','分块变化',0,100,17,'%'],['dither','蓝噪抖色',0,100,39,'%'],['ditherSpeed','抖色速度',0,100,50,'%'],['scale','色块尺寸',50,200,100,'%'],
  ['entranceDuration','入场时长',0,3000,1500,'ms'],
  ['density','散点密度',0,100,70,'%'],['grain','噪声细节',0,100,80,'%'],['gradient','方块渐变',0,100,90,'%'],
  ['height','光带高度',20,100,66,'%'],['tracking','追踪节点',0,24,8,'个'],
  ['response','鼠标光晕',0,100,35,'%'],['connectionBrightness','连线亮度',0,200,130,'%']
];
const colors = [['background','背景色','#000000'],['color','主体色','#48c9fb'],['highlight','高光色','#ddd3ff']];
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
              <div class="field"><div id="data-mosaic" class="library-data-mosaic" role="group" aria-label="数据马赛克：方块持续运动，鼠标经过浮现光晕；触屏按住或键盘按住 Enter 或空格探测"><!-- 画布由独立运行时管理 --></div></div>
            </div>
            <CodePanel filename="data-mosaic.html" technology="HTML · CSS · JavaScript · WebGL · Canvas" note="当前参数与主题同步交付" detail="无需第三方运行库，可离线复用" />
          </div>
          <SettingsPanel aria-label="数据马赛克参数">
            <section class="intro"><div class="eyebrow"><span>DATA MOSAIC · 数据马赛克</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Data Mosaic</h1></div><p class="intro-copy">让像素，组织成信号。<span>黑底上的青蓝方块持续流动，鼠标光晕与间歇抖动的数据连线轻轻浮现。</span></p></section>
            <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL</span></SettingsHeading>
            <div class="mosaic-controls">
              <div class="mosaic-control"><label for="autoplay">持续运动<input id="autoplay" type="checkbox" checked></label></div>
              <div v-for="item in ranges" :key="item[0]" class="mosaic-control"><label :for="item[0]">{{ item[1] }}<output :id="item[0]+'-value'" :for="item[0]" :data-unit="item[5]">{{ item[4] }} {{ item[5] }}</output><input :id="item[0]" type="range" :min="item[2]" :max="item[3]" step="1" :value="item[4]"></label></div>
              <div class="mosaic-control"><label for="connections">追踪连线<input id="connections" type="checkbox" checked></label></div>
              <div v-for="item in colors" :key="item[0]" class="mosaic-control"><label :for="item[0]">{{ item[1] }}</label><input :id="item[0]" type="color" :value="item[2]"></div>
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>已在原编辑器逐层核对：Noise Fill 为 Perlin，Scale 534%、Skew 79%、Angle 90°、Threshold 90%、Speed 10%、Drift 27%；Mondrian 为 Amount 82%、Curve 98%、Speed 17%；Dither 为 Blue Noise、Threshold 100%、Mix 39%、Speed 50%。本实现将右向运动放在底层噪声采样坐标上，另用确定性的 void-and-cluster 蓝噪阈值图处理亮度。分块、噪声演化与抖色各用自己的时间尺度，形成细碎流动感，已移除额外的扫描亮带。「噪声漂移」「噪声演化」「分块变化」「蓝噪抖色」「抖色速度」分别调节这些行为；显示值参照原图层，内部时间换算为独立推算。</p>
        <p>重新查看模板实时预览，并对10秒录屏抽取81帧，成熟阶段的相邻画面测得向右运动约60–70px/s（原宽1152px）。以实测亮度分布、颗粒对比、数据带高度及亮块尺寸联合校准，采用错相阶跃与连续漂移混合的矩形分区，叠加块内渐变、两层 Perlin 纹理及蓝噪抖色；再以第二次GPU绘制计算真实颗粒轮廓。默认追踪8个信号网格，依据实际GPU亮度及前后采样差值选择目标，节点在网格内缓动至信号重心，短时保持活跃节点。标签表示区域信号覆盖率的线性尺度，连接相邻点并限制距离。原始工程JSON及GLSL未取得，参数换算属于独立重建。</p>
        <p>鼠标经过浮现小范围的柔和青蓝光晕，移出后光晕收回，背景继续流动；触屏或笔按住、键盘按住 Enter 或空格也能探测，释放或取消只清除探针，允许纵向滚动。关闭「持续运动」后仅真实操作期间运动。封面使用相同黑底与图层，保持移入运动、移出静止。重置清除时间与交互并暂停，点击实时预览或进入画面可继续。页面隐藏或画面离开视口暂停绘制，可见后按原有状态恢复；减少动态效果时冻结位移、闪烁和连线抖动，只保留即时光晕。</p>
        <p>速度 60% 对应每秒推进 1 个着色器时间单位，分区变化、噪声演化、漂移和抖色分别由独立参数控制；入场时长单位为毫秒，设为 0 可关闭。工具栏重播重新执行入场。色块尺寸以 1100×650 为基准，其余百分比按对应强度或容器高度计算；追踪节点为实际可见区域的数量上限，最多 24 个。预览、封面与代码交付共用运行时；封面只关闭自动运行与一次入场，保留移入运动、移出静帧。追踪数值使用紧凑等宽字体，交付保留内嵌字体及许可，无图片或第三方网络依赖，需要 WebGL。</p>
        <p>放置 <code>.library-data-mosaic</code> 容器，引入一次隔离 CSS 和运行时，调用 <code>mountDataMosaic(root, config)</code>。实例提供 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>play()</code>、<code>pause()</code> 和 <code>destroy()</code>；重挂载先销毁旧实例，多实例独立。销毁释放画布、WebGL 资源、事件、尺寸与可见性观察器和动画帧；上下文恢复后重新初始化。</p>
      </section>
    </main>
  </div>
</template>
