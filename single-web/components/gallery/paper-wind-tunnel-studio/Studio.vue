<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
// [group, [id, label, min, max, default, unit, step]...]; percentages follow the original layer panels.
const groups = [
  ['运动', [['speed','动画速度',0,100,50,'%',1],['flySpeed','飞行速度',0,100,40,'%',1]]],
  ['纸片', [['cardCount','纸片数量',8,24,16,'张',1],['cardSize','纸片尺寸',0,100,82,'%',1],['bend','卷曲',0,100,72,'%',1],['flutter','边缘抖动',0,100,35,'%',1],
    ['tumble','翻转',0,100,45,'%',1],['shading','折面明暗',0,100,73,'%',1],['fan','对角展开',0,100,100,'%',1]]],
  ['风洞', [['radius','风洞半径',0,100,75,'%',1],['scatter','散布',0,100,64,'%',1],['depth','纵深',0,100,55,'%',1],['swirl','旋绕',0,100,41,'%',1],
    ['windStrength','风力',0,100,45,'%',1],['windScale','阵风尺度',0,100,40,'%',1],['gustSpeed','阵风速度',0,100,50,'%',1]]],
  ['指针气流', [['trackMouse','指针影响',0,100,100,'%',1],['pushStrength','推力',0,100,60,'%',1],['trailRadius','气流半径',0,100,33,'%',1],
    ['trailDecay','气流持续',0,100,66,'%',1],['mouseDepth','作用纵深',0,100,50,'%',1]]],
  ['镜头', [['aberration','径向色散',0,100,78,'%',1],
    ['aberrationRadius','色散清晰区',0,100,69,'%',1],['refraction','画框折射',0,100,60,'%',1],['dispersion','折射色散',0,100,50,'%',1]]]
];
const colors = [['background','背景色','#ffffff'],['backColor','纸背色','#ffffff']];
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'../../../../assets/lab-workbench.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Paper Wind Tunnel" category="画廊" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace lab-workspace" data-category="gallery" aria-label="纸片风洞工作台">
          <div class="demo-column">
            <StudioToolbar replay />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes default-theme="light" />
              <div class="field"><div id="paper-tunnel" class="library-paper-tunnel" role="group" aria-label="纸片风洞：照片纸片从远处飞向镜头，指针扫过时推动纸片"><!-- 画布由独立运行时管理 --></div></div>
            </div>
            <CodePanel filename="paper-wind-tunnel.html" technology="HTML · CSS · JavaScript · WebGL2" note="当前参数、主题与图片同步交付" detail="无需第三方运行库，图片内嵌" />
          </div>
          <SettingsPanel aria-label="纸片风洞参数">
            <section class="intro"><div class="eyebrow"><span>PAPER WIND TUNNEL · 纸片风洞</span><span class="tag">悬停 / 拖动</span></div><div class="title-row"><h1>Paper Wind Tunnel</h1></div><p class="intro-copy">让照片乘风而来。<span>纸片从远处沿风洞飞向镜头，卷曲、翻转并随风抖动；指针扫过会留下持续的气流，把附近的纸片吹开。</span></p></section>
            <SettingsHeading title="调试你的参数"><span class="settings-state" id="state">WebGL2</span></SettingsHeading>
            <div class="tunnel-controls">
              <div class="toggle-row"><label for="autoplay">持续飞行</label><input id="autoplay" type="checkbox" checked></div>
              <template v-for="[group, items] in groups" :key="group">
                <p class="control-group">{{ group }}</p>
                <div v-for="item in items" :key="item[0]" class="range-control"><label :for="item[0]">{{ item[1] }}<output :id="item[0]+'-value'" :for="item[0]" :data-unit="item[5]">{{ item[4] }} {{ item[5] }}</output></label><input :id="item[0]" type="range" :min="item[2]" :max="item[3]" :step="item[6]" :value="item[4]"></div>
              </template>
              <div v-for="item in colors" :key="item[0]" class="range-control"><label :for="item[0]">{{ item[1] }}</label><input :id="item[0]" type="color" :value="item[2]"></div>
            </div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2>
        <p>画面由下至上依次为纯色背景、纸片风洞、径向色散和画框折射，每层是一次 WebGL2 绘制。16 张纸片在 128×80 的半浮点气流场上方飞行：每张纸为 10×10 网格，从纵深远处沿环形轨道飞向镜头，开头 10% 的行程淡入，结尾以抖动遮罩淡出；共享的三维值噪声风场让相邻纸片一起漂移、翻转，纸面按圆柱弧长卷曲并在边缘抖动，正面贴照片，背面为纸背色，叠加环绕光与高光。</p>
        <p>八张照片循环分配给纸片，宽高按照片比例保持面积。默认动画速度 50%（时间每帧推进 0.5，按 60 帧／秒计算）、飞行速度 40%，一张纸片约 9 秒完成一次从远到近的行程；风洞半径 75%、散布 64%、纵深 55%、旋绕 41%，风力 45%、阵风尺度 40%、阵风速度 50%，卷曲 72%、边缘抖动 35%、翻转 45%、折面明暗 73%，对角展开 100% 让对角线方向的纸片朝外倾斜而照片保持正向。</p>
        <p>指针移动时，沿本帧的移动线段向气流场注入速度，半径由「气流半径」决定；气流随自身速度平流并扩散，「气流持续」控制速度与累计推力的衰减。纸片按所在屏幕位置读取气流，推力让纸片偏离轨道，速度让纸片倾斜和弯曲；「作用纵深」决定哪一段距离的纸片受影响最大。触屏按住拖动同样产生气流，仍可纵向滚动页面。</p>
        <p>径向色散以画面中心为原点，Blue/Green 模式，中心 69% 范围保持清晰，越靠边缘红、绿、蓝分离越强。画框折射把画布边缘当作玻璃边沿，靠近边框的画面向外折射并带轻微色散。</p>
        <p>详情与交付默认「持续飞行」；关闭后只在指针停留或按住时运动，移出后回到首帧。索引封面只在真实鼠标移入时运动，移出回到首帧。重置恢复参数、清空气流与时间并暂停，指针进入或点击演示工具栏的播放按钮后继续。页面隐藏或离开视口时暂停；减少动态效果时停止飞行和气流，只显示静止画面。</p>
        <p>放置 <code>.library-paper-tunnel</code> 容器，引入一次隔离 CSS 与运行时，调用 <code>mountPaperWindTunnel(root, config, images)</code>，<code>images</code> 为 8 张照片地址。实例提供 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>replay()</code>、<code>play()</code>、<code>pause()</code> 和 <code>destroy()</code>；重新挂载前会先销毁旧实例，多个实例互不影响，销毁时释放事件、观察器、动画帧、帧缓冲、纹理与程序。需要 WebGL2；指针气流还需要 <code>EXT_color_buffer_float</code>，不支持时纸片照常飞行，只省略指针气流。代码文档内嵌照片，可离线运行。照片来自仓库示例图片，版权归原作者。</p>
        <p hidden data-reference-source>依据 Unicorn Studio「IN FOCUS (Remix)」场景的图层顺序与参数重建：Background（#FFFFFF）、Paper Wind Tunnel（自定义三通道：Paper Cards、Composite、Cursor Trail）、Chromatic abb.（Radial、Blue/Green、Blend、Mix radius 69% 反转）与 2D SDF Shape（Viewport，Refraction 60%、Dispersion 50%）。纸片与气流着色器沿用原场景；按用户要求省略原场景中央的 IN FOCUS 文字层，照片改用仓库示例图片。</p>
      </section>
    </main>
  </div>
</template>
