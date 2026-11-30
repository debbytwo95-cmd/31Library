<script setup>
import StudioToolbar from '../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../src/components/StageThemes.vue';
import CodePanel from '../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../src/components/StudioBreadcrumbs.vue';
import { useSite } from '../../../src/site-context.js';
import { useStudioRuntime } from '../../../src/composables/useStudioRuntime.js';

// Brand graphics come only from files that actually exist in assets/icons/. The glob is resolved at
// build time, so a missing file creates no reference and its card keeps an empty logo area.
const available = Object.keys(import.meta.glob('../../../assets/icons/brand-*.{svg,png}'));
const site = useSite();
// Light / blue / dark follow the card schemes; each brand uses its own supplied file, brand-<id>.svg or .png.
const brands = [['formance', 'Formance', 'light'], ['xata', 'Xata', 'blue'], ['postqued', 'Postqued', 'dark']].map(([id, name, scheme], index) => {
  const file = available.find(path => path.endsWith('/brand-' + id + '.svg')) || available.find(path => path.endsWith('/brand-' + id + '.png'));
  return { id, name, scheme, index: String(index + 1).padStart(2, '0'), logo: file ? site.href(file.replace('../../../', '')) : undefined };
});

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
</script>

<template>
<div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Brand Signals" /></header>
    <main>
      <section class="intro"><div class="eyebrow"><span class="tag">技术实现 · Canvas 2D</span></div><div class="title-row"><h1>Brand Signals</h1></div><p class="intro-copy">规则短竖线组成品牌图形，指针进入时，一道噪声信号自上而下流过；检测框框住附近的高亮区域，并放大当前画面。</p></section>
      <section class="workspace lab-workspace" aria-label="Brand Signals 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage brand-signals-stage" id="preview-panel" data-theme="light" role="tabpanel" aria-labelledby="preview-tab">
            <StageThemes />
            <div class="field">
              <div id="brand-signals" class="library-brand-signals" role="group" aria-label="品牌信号：Formance、Xata、Postqued 竖线图形，指针进入触发信号流与局部检测">
                <div class="brand-signals-row">
                  <figure v-for="brand in brands" :key="brand.id" class="brand-signal" :data-brand="brand.id" :data-scheme="brand.scheme" :data-logo="brand.logo">
                    <canvas class="brand-signal-canvas" aria-hidden="true"></canvas>
                    <p class="brand-signal-note">图形待补充</p>
                    <figcaption class="brand-signal-caption"><strong>{{ brand.name }}</strong><span>{{ brand.index }}</span></figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </div>
          <CodePanel filename="Brand Signals" technology="HTML · CSS · JavaScript" note="代码同步当前参数 · Canvas 2D，无第三方依赖" detail="" />
        </div>
        <aside class="settings" aria-label="品牌信号参数">
          <SettingsHeading title="信号参数" />
          <p id="logo-status" class="brand-signals-status" role="status">正在读取品牌图形…</p>
          <label for="duration">流动时长<output id="duration-value" for="duration"></output><input id="duration" type="range" min="0.6" max="2.4" step="0.05" value="1.15"></label>
          <label for="intensity">噪声强度<output id="intensity-value" for="intensity"></output><input id="intensity" type="range" min="0" max="1.6" step="0.05" value="1"></label>
          <label for="zoom">放大倍率<output id="zoom-value" for="zoom"></output><input id="zoom" type="range" min="1.2" max="2.4" step="0.05" value="1.55"></label>
          <label for="boxes">检测框数量<output id="boxes-value" for="boxes"></output><input id="boxes" type="range" min="1" max="3" step="1" value="3"></label>
          <label for="links">区域连线<input id="links" type="checkbox" checked></label>
        </aside>
      </section>
      <section class="integration-notes"><h2>原理与使用</h2><p>每个品牌图形在载入时栅格化一次：先按墨迹裁去留白，再按原比例放入卡片中上部，以 9 × 6 子采样测出 56 列 × 112 行网格中每个单元的覆盖率与纵向覆盖范围，保存为亮度表。每个单元对应一段短竖线，横向位置固定；线宽严格分为横向间距的 0.055、0.13、0.25、0.43 倍四档。细线用平头，同列相接时连成连续骨架；两档粗线用圆头并在单元内留出间隙，形成局部信号节点。边缘单元按实际覆盖范围截短、降低亮度，保留轮廓细节。绘制时按线宽与亮度分组，每组合并为一条路径批量描边。</p><p>每次指针真实进入卡片，都会以新的噪声种子播放一次约 1.15 秒的信号流：一条带状包络从图形上方移到下方，连续二维噪声同时向下漂移，只改变竖线的线宽档位、亮度和透明度，结束后回到静止画面。检测框只读取原始亮度表：指针先量化为 2 × 3 个单元的区块，区块变化时才在图形有效区域内重新寻找靠近指针、互不重叠的高亮区域。最多三个框，约 0.22 秒由小展开，移动时平滑滑向新位置，并以细线相连。框内裁切后按当前帧重绘竖线，放大约 1.55 倍，并适度加粗、提亮。移出后，框、标签、连线与放大内容淡出。</p><p>静止时不运行动画循环。鼠标移入、移动会更新画面；触屏按下时触发信号流和检测，拖动可移动检测框，松手或取消后复位，纵向滑动仍可滚动页面。键盘不模拟指针。窗口失焦、页面隐藏或切到代码页签时立即复位；系统减少动态效果时不播放信号流，检测框直接出现。画布按设备像素比绘制，并跟随容器尺寸变化。</p><p>三张卡片依次为 Formance（浅灰底、深灰竖线、蓝色检测框）、Xata（深靛蓝至亮蓝底、浅蓝竖线、黄色检测框）、Postqued（近黑底、红色竖线、白色检测框）。品牌图形只读取 <code>assets/icons/</code> 中实际存在的 <code>brand-formance.svg</code>、<code>brand-xata.svg</code>、<code>brand-postqued.svg</code>（也可使用同名 PNG），保持原文件不变。缺少文件时，卡片保留图形空间并标注“图形待补充”，不绘制替代图形；补充文件后刷新即可采样。复制或下载时，已有图形以 data URI 内嵌。多个实例互不影响，可通过 <code>root.libraryComponent.update({...})</code> 调参，<code>update({ logos: { formance: url } })</code> 指定图形，<code>reset()</code> 恢复默认，移除前调用 <code>destroy()</code>。本效果根据需求说明实现，未参考原作源码；品牌名称与图形归各自权利人所有。</p></section>
      <DownloadGuide title="带进你的项目" description="复制组件代码接入已有页面，或下载包含当前参数的独立示例；已补充的品牌图形随代码内嵌。" />
    </main>
  </div>
</template>
