<script setup>
import StudioToolbar from '../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../src/components/StageThemes.vue';
import CodePanel from '../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "../../../assets/copy-springs.js"
  },
  {
    "src": "../../../assets/delivery.js"
  },
  {
    "src": "../../../assets/lab-workbench.js"
  },
  {
    "src": "effect.js"
  },
  {
    "src": "app.js"
  }
]);
const slots = [1, 2, 3, 4];
const shapes = [['logo', '标志'], ['wordmark', '字标'], ['trio', '三形'], ['orb', '球体'], ['rings', '环纹'], ['photo', '花影照片'], ['none', '不使用']];
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Sand Gather" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace" aria-label="Sand Gather 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage sand-stage" id="preview-panel" data-theme="dark" role="tabpanel" aria-labelledby="preview-tab">
            <StageThemes />
            <div class="field"><div id="sand-gather" class="library-sand-gather" data-theme="dark" role="button" tabindex="0" aria-label="沙点成像，持续微浮动，鼠标划过推开沙粒，点击聚成下一幅，拖动旋转，滚轮缩放"><canvas class="gather-points" aria-hidden="true"></canvas><canvas class="gather-marks" aria-hidden="true"></canvas></div></div>
          </div>
          <CodePanel filename="Sand Gather" technology="HTML · CSS · JavaScript" note="代码同步当前参数与图片" detail="" />
        </div>
        <SettingsPanel aria-label="聚沙成像参数">
          <section class="intro"><div class="eyebrow"><span class="tag">技术实现 · WebGL</span></div><div class="title-row"><h1>Sand Gather</h1></div><p class="intro-copy">标志与图形化作数万颗沙点，爆散后聚成下一幅画面，风过处沙粒飘散。</p></section>
          <SettingsHeading title="调试你的参数" />
          <p id="state" role="status">第 1 幅 · 标志</p>
          <div class="lab-actions"><button id="next" type="button">下一幅</button><button id="upload" type="button" aria-describedby="logo-name">上传标志</button><input id="logo-file" class="sand-upload" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" tabindex="-1" aria-hidden="true"></div>
          <span id="logo-name" class="sand-logo-name">当前标志：31Library</span>
          <label v-for="slot in slots" :key="slot" :for="'picture-' + slot">第 {{ slot }} 幅<select :id="'picture-' + slot" :data-slot="slot - 1"><option v-for="[value, name] in shapes" :key="value" :value="value">{{ name }}</option></select></label>
          <label for="logo-text">字标文字<input id="logo-text" type="text" maxlength="24" value="31Library" autocomplete="off"></label>
          <label for="invert">图片反相<input id="invert" type="checkbox"></label>
          <label for="float">浮动幅度<output id="float-value" for="float"></output><input id="float" type="range" min="0" max="2" step="0.01" value="1"></label>
          <label for="blow">吹散力度<output id="blow-value" for="blow"></output><input id="blow" type="range" min="0" max="2" step="0.01" value="1"></label>
          <label for="line">吹散线位置<output id="line-value" for="line"></output><input id="line" type="range" min="-1" max="1" step="0.01" value="0"></label>
          <label for="angle">吹散线角度<output id="angle-value" for="angle"></output><input id="angle" type="range" min="-45" max="45" step="1" value="8"></label>
          <label for="kick">爆散速度<output id="kick-value" for="kick"></output><input id="kick" type="range" min="0.2" max="2" step="0.01" value="1"></label>
          <label for="gather">聚合速度<output id="gather-value" for="gather"></output><input id="gather" type="range" min="0.2" max="2" step="0.01" value="1"></label>
          <label for="depth">画面纵深<output id="depth-value" for="depth"></output><input id="depth" type="range" min="0" max="2" step="0.01" value="1"></label>
          <label for="count">沙点数量<output id="count-value" for="count"></output><input id="count" type="range" min="10000" max="160000" step="1000" value="90000"></label>
          <label for="size">沙点大小<output id="size-value" for="size"></output><input id="size" type="range" min="0.5" max="2.5" step="0.05" value="1"></label>
          <label for="color">沙点颜色<output id="color-value" for="color">#F2F0EA</output><input id="color" type="color" value="#f2f0ea"></label>
          <label for="travel">迁移方式<select id="travel"><option value="swarm">飞散重组</option><option value="melt">就近流动</option></select></label>
          <label for="tracking">追踪框<input id="tracking" type="checkbox" checked></label>
          <label for="links">追踪连线<input id="links" type="checkbox" checked></label>
          <label for="scan">深度扫描<input id="scan" type="checkbox"></label>
          <label for="trails">吹散拖尾<input id="trails" type="checkbox"></label>
          <label for="marks">标尺读数<input id="marks" type="checkbox" checked></label>
          <label for="density">追踪数量<select id="density"><option value="sparse">稀疏</option><option value="dense">密集</option></select></label>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes"><h2>原理与使用</h2><p>每幅画面先绘制到 256×256 画布，按亮度概率采样数万颗沙点；亮度经模糊后作为高度，形成可旋转的纵深点云。WebGL 在顶点着色器中同时保存起点和终点，切换时沙点沿二次曲线先爆散成云再聚成下一幅。画面以 5.6 秒为一次呼吸缓慢起伏，镜头轻微摇摆，静止的沙粒微微搅动；吹散线另一侧的沙粒各有寿命，停留、脱离、随风变稀后回到原位，离线越远越容易被吹走，边界随时间轻微摆动。鼠标划过时留下短暂的尾流，把经过处的沙粒推开。叠加层可分别开关：追踪框切换画面时先跳动寻找，再锁定在分散的沙点上（锁定瞬间放大闪烁），框大小随纵深变化并读出三维坐标，另有几个框跟随正在被吹走的沙粒；追踪连线连接三维距离较近的锁定框，越远越淡；深度扫描每 8 秒让一个平面从前向后穿过画面，被扫到的沙粒变亮变大；吹散拖尾为离开的沙粒画出它片刻前到现在的短线；标尺读数在画面平面四周绘制随旋转缩放的刻度框，并标出画面序号、吹散力度、沙点数量与扫描深度。追踪数量“密集”时框更多更小，只读出纵深。</p><p>详情页按用户要求在无指针时持续微浮动和吹散；页面隐藏、窗口失焦、切到代码或演示区移出视口时暂停。封面初始静止，鼠标移入后开始浮动，移出后立即回到静止画面。点击、轻触或 Enter／空格聚成下一幅，拖动可旋转，松开后回弹；在演示区滚动鼠标滚轮可在 0.6–3 倍之间缩放，到达极限后继续滚动页面，重置恢复原始大小，封面不缩放。四个画面可选标志、字标、三形、球体、环纹或花影照片；“上传标志”支持 PNG、JPG、WebP 和 SVG。透明底标志以形状成沙，实底图片自动判断深色或浅色为主体，必要时打开“图片反相”。浮动幅度为 0 时不呼吸摇摆，吹散力度为 0 时没有沙粒离开。系统设置减少动态效果时保持静止，直接切换画面。</p><p>从代码文档中取出代码后放置容器、引入样式并初始化；标志与照片以 data URI 内嵌，下载的单文件 HTML 可离线打开。多个实例独立运行，通过 <code>root.libraryComponent.update({...})</code> 调参，<code>next()</code> 切换下一幅，<code>reset()</code> 恢复默认并保留主题，移除前调用 <code>destroy()</code>。需要 WebGL；不可用时以 Canvas 2D 绘制静态沙点。</p><p hidden data-reference-source>视觉参考：Gather 聚 Lite（gather.be-of-dao.com）的点云成像、沙粒吹散与追踪读数。画面、标志与图形均为本仓库内容，代码独立实现，属于视觉近似复刻，不代表原作者的技术实现。</p></section>

    </main>
  </div>
</template>
