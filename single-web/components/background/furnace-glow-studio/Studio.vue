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
  ['flow','整体流速',0,300,100,'%',1],['glow','槽光强度',0,200,100,'%',1],
  ['fogDensity','雾气浓度',0,100,49,'%',1],['fogTurbulence','雾气翻涌',0,100,76,'%',1],['fogScale','雾气纹理',10,100,59,'%',1],['fogRadius','雾气范围',0,100,55,'%',1],
  ['fogDiffusion','光线漫射',0,100,50,'%',1],['fogLuminance','雾中亮度',0,100,32,'%',1],['fogScatter','雾气散射',0,100,28,'%',1],['fogSpeed','雾气流速',0,100,50,'%',1],
  ['coreThickness','中央光厚度',0,100,23,'%',1],['coreLength','中央光长度',5,100,41.4,'%',0.1],
  ['leftThickness','右行光厚度',0,60,13,'%',1],['leftLength','右行光长度',4,60,14.6,'%',0.1],['leftSpeed','右行光速度',0,100,21,'%',1],
  ['rightThickness','左行光厚度',0,60,3,'%',1],['rightLength','左行光长度',4,60,22.4,'%',0.1],['rightSpeed','左行光速度',0,100,15,'%',1],
  ['dots','像素点强度',0,100,100,'%',1],['dotPitch','像素点间距',4,24,8,'',1],['dotSpeed','像素点流速',0,100,25,'%',1],
  ['titleSize','文字大小',12,120,37,'',1],['titleSpacing','文字间距',0,160,105,'',1],['titleY','文字高度',5,75,43.8,'%',0.1]
];
const colors = [['glowColor','槽光颜色','#f6342b'],['fogColor','雾气颜色','#ff8285'],['beamColor','流光颜色','#ff5458'],['dotLight','像素点浅色','#ffaaa5'],['dotDeep','像素点深色','#ae0020'],['titleColor','文字颜色','#ffffff'],['background','背景颜色','#000000']];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Furnace Glow" category="背景" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace lab-workspace" data-category="background" aria-label="熔炉辉光工作台">
          <div class="demo-column">
            <StudioToolbar replay />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="dark">
              <StageThemes default-theme="dark" />
              <div class="field"><div id="furnace-glow" class="library-furnace-glow" role="img" aria-label="熔炉辉光：红色槽形光上流过两道光脉冲，雾气在中央缓慢翻涌"><!-- 画布由独立运行时管理 --></div></div>
            </div>
            <CodePanel filename="furnace-glow.html" technology="HTML · CSS · JavaScript · WebGL2" note="当前参数与主题同步交付" detail="内嵌 Inter 字体，无需第三方运行库" />
          </div>
          <SettingsPanel aria-label="熔炉辉光参数">
            <section class="intro"><div class="eyebrow"><span>FURNACE GLOW · 熔炉辉光</span><span class="tag">悬停 / 按压</span></div><div class="title-row"><h1>Furnace Glow</h1></div><p class="intro-copy">炉膛未熄，光还在走。<span>红色光槽托起翻涌的薄雾，两道光脉冲沿地线对向流过，像素微粒随之明灭。</span></p></section>
            <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL2</span></SettingsHeading>
            <div class="furnace-controls">
              <div class="furnace-control"><label for="title">画面文字<input id="title" type="text" maxlength="24" spellcheck="false" autocomplete="off" value="FURNACE"></label></div>
              <div class="furnace-control"><label for="autoplay">持续流动<input id="autoplay" type="checkbox" checked></label></div>
              <div v-for="item in ranges" :key="item[0]" class="furnace-control"><label :for="item[0]">{{ item[1] }}<output :id="item[0]+'-value'" :for="item[0]" :data-unit="item[5]">{{ item[4] }} {{ item[5] }}</output><input :id="item[0]" type="range" :min="item[2]" :max="item[3]" :step="item[6]" :value="item[4]"></label></div>
              <div v-for="item in colors" :key="item[0]" class="furnace-control"><label :for="item[0]">{{ item[1] }}</label><input :id="item[0]" type="color" :value="item[2]"></div>
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>画面默认持续流动：中央的雾气缓慢翻涌，一道粉白光脉冲沿地线从左向右经过，另一道更细的从右向左，两侧的像素点随噪声明灭。关闭「持续流动」后，只有指针停留或按住时才会运动，移开后在约半秒内缓停。重置会回到首帧并暂停，指针再次进入或点击实时预览后继续。</p>
        <p>光槽由 26 个柔光核和 18 根弯曲光丝叠加，再按 1 − exp(−光量) 曝光，所以亮处会自然过渡到粉白。它只在尺寸、强度或颜色变化时重绘一次。雾气是六层旋转的点噪声，浓度决定光线漫射的半径：光槽沿四个方向依次模糊，加上染色、散射和细颗粒后叠回原图。三道横向流光按距离倒数衰减，并用 tanh 压缩高光。像素点以点光（Pin light）方式与画面混合，暗处提亮，亮处压暗。</p>
        <p>光槽两侧的立壁始终贴住画面边缘，画面变宽时只拉长地面，因此可以放进任意比例的容器。文字位于光槽后方，靠近两侧会被光槽的暗部遮住而变淡；清空「画面文字」即可去掉文字。「像素点间距」「文字大小」和「文字间距」以画面高度 1230 为基准，随容器等比缩放。</p>
        <p>放置 <code>.library-furnace-glow</code> 容器，引入隔离 CSS 与运行时，调用 <code>mountFurnaceGlow(root, config)</code>。实例提供 <code>update(config)</code>、<code>getConfig()</code>、<code>getPulses()</code>、<code>seek(seconds)</code>、<code>reset()</code>、<code>replay()</code>、<code>play()</code>、<code>pause()</code> 和 <code>destroy()</code>；重新挂载前会先销毁旧实例，多个实例互不影响。需要 WebGL2，不依赖图片或网络。页面隐藏或离开视口时暂停，减少动态效果时保持静止。文字使用 Inter（SIL OFL 1.1），交付代码已内嵌字体与许可。</p>
      </section>
    </main>
  </div>
</template>
