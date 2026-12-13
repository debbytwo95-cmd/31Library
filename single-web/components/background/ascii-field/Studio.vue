<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "../../../../assets/lab-workbench.js"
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
    <header class="topbar">
      <StudioBreadcrumbs title="ASCII
          Field" category="背景" />
    </header>
    <main>
      <div class="studio-viewport">
      <section class="workspace lab-workspace lab-stacked" data-category="background" aria-label="ASCII Field 工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab">
            <div class="field">
              <div class="library-ascii-preview" id="ascii"><canvas aria-label="字符光场，指针移入显示透镜，点击发出字符涟漪"></canvas></div>
            </div>
          </div>
          <CodePanel filename="ASCII Field" technology="HTML · CSS · JavaScript" note="代码同步当前参数" detail="" />
        </div>
        <SettingsPanel aria-label="光场参数">
          <section class="intro">
            <div class="eyebrow"><span class="tag">鼠标交互 · hover / press</span></div>
            <div class="title-row">
              <h1>ASCII Field</h1>
            </div>
            <p class="intro-copy">用字符描绘一片光场：越亮的地方，字形越密。</p>
          </section>
          <SettingsHeading title="调试你的参数"><span id="state" class="settings-state">已暂停 · Canvas 2D</span></SettingsHeading>
          <section class="ascii-image-panel" aria-labelledby="image-heading">
            <div class="ascii-image-heading">
              <h3 id="image-heading">图片转字符</h3>
              <button id="upload-image" class="library-button" type="button" data-variant="secondary" data-size="sm" aria-describedby="image-help">上传图片</button>
            </div>
            <label for="source">画面来源</label>
            <select id="source"><option value="field">生成光场</option><option id="image-mode" value="image" disabled>上传图片</option></select>
            <div id="image-drop" class="ascii-image-drop">
              <img id="image-thumbnail" class="ascii-image-thumbnail" alt="当前上传的图片" hidden>
              <p id="image-name" class="ascii-image-name">选择图片，或将图片拖到这里</p>
              <div class="ascii-image-actions">
                <button id="clear-image" class="library-button" type="button" data-variant="ghost" data-size="sm" disabled>清除图片</button>
              </div>
              <input id="image-file" type="file" accept="image/png,image/jpeg,image/webp" hidden>
              <p id="image-help">PNG、JPG、WebP，最大 10 MB。图片仅在本地处理。</p>
              <p id="image-status" class="ascii-image-status" role="status" aria-live="polite"></p>
            </div>
            <div id="image-adjustments" hidden>
              <label for="imageFit">图片显示</label><select id="imageFit"><option value="contain">完整显示</option><option value="cover">铺满裁切</option></select>
              <label for="imageInvert">暗部字符加密</label><input id="imageInvert" type="checkbox" checked>
              <label for="imageContrast">图片对比度<output id="imageContrast-value" for="imageContrast"></output><input id="imageContrast" type="range" min="0.5" max="3" step="0.05" value="1.3"></label>
              <label for="imageMotion">图片波动<output id="imageMotion-value" for="imageMotion"></output><input id="imageMotion" type="range" min="0" max="1" step="0.01" value="0.15"></label>
            </div>
          </section>
          <div class="ascii-controls">
            <label for="multicolor">多色</label><input id="multicolor" type="checkbox">
            <label for="color" id="color-row">字符颜色</label><input id="color" type="color" value="#3f6bff">
            <label for="custom-background">自定义背景</label><input id="custom-background" type="checkbox">
            <label for="background" id="background-row" hidden>背景颜色</label><input id="background" type="color"
              value="#ffffff" hidden>
            <div id="palette" class="ascii-palette" hidden role="group" aria-label="多色色板，由淡到密"><label for="palette-0">色板
                1 · 最淡</label><input id="palette-0" type="color" data-palette="0" value="#1b2a4a"><label
                for="palette-1">色板 2</label><input id="palette-1" type="color" data-palette="1" value="#2f6df6"><label
                for="palette-2">色板 3</label><input id="palette-2" type="color" data-palette="2" value="#38c6d9"><label
                for="palette-3">色板 4 · 最密</label><input id="palette-3" type="color" data-palette="3" value="#c4f5e4">
            </div>
            <label for="pattern">形态</label><select id="pattern">
              <option value="flow">漂移 flow</option>
              <option value="waves">交错 waves</option>
              <option value="rings">环形 rings</option>
            </select>
            <label for="characters">字符 <span>由稀到密，最多 24 个</span><input id="characters" type="text" maxlength="24"
                spellcheck="false" autocomplete="off" value=" .:-=+*#%@"></label>
            <label for="cellSize">行高<output id="cellSize-value" for="cellSize"></output><input id="cellSize"
                type="range" min="8" max="28" step="1" value="9"></label>
            <label for="scale">形状尺度<output id="scale-value" for="scale"></output><input id="scale" type="range"
                min="0.4" max="3" step="0.05" value="0.4"></label>
            <label for="density">字符覆盖<output id="density-value" for="density"></output><input id="density" type="range"
                min="0" max="1" step="0.01" value="0.7"></label>
            <label for="fade">边缘渐隐<output id="fade-value" for="fade"></output><input id="fade" type="range" min="0"
                max="1" step="0.01" value="0.6"></label>
            <label for="glow">底部辉光<output id="glow-value" for="glow"></output><input id="glow" type="range" min="0"
                max="1" step="0.01" value="0.53"></label>
            <label for="twinkle">闪烁<output id="twinkle-value" for="twinkle"></output><input id="twinkle" type="range"
                min="0" max="1" step="0.01" value="0.23"></label>
            <label for="speed">速度<output id="speed-value" for="speed"></output><input id="speed" type="range" min="0"
                max="3" step="0.1" value="1"></label>
            <label for="seed">构图种子<output id="seed-value" for="seed"></output><input id="seed" type="range" min="0"
                max="99" step="1" value="28"></label>
            <label for="animate">漂移动画</label><input id="animate" type="checkbox" checked>
            <label for="interactive">指针交互</label><input id="interactive" type="checkbox" checked>
            <label for="radius">透镜半径<output id="radius-value" for="radius"></output><input id="radius" type="range"
                min="30" max="260" step="5" value="100"></label>
            <label for="magnify">放大<output id="magnify-value" for="magnify"></output><input id="magnify" type="range"
                min="0" max="1" step="0.01" value="0.6"></label>
            <label for="wake">拖尾<output id="wake-value" for="wake"></output><input id="wake" type="range" min="0"
                max="1" step="0.01" value="0.7"></label>
          </div>
        </SettingsPanel>
      </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用</h2>
        <p>上传 PNG、JPG 或 WebP 图片后，按图片明暗生成字符画，保留原图构图与现有透镜、拖尾和涟漪交互。可选择完整显示或铺满裁切，调节明暗映射、对比度与波动幅度；开启“漂移动画”后字符画轻微波动和闪烁，关闭后保持静止。图片中的人物与物体不会自行产生视频动作。清除图片可返回生成光场；重置会清除图片、恢复默认参数并暂停。</p>
        <p>图片仅在浏览器本地处理，最长边缩至 1280px，不上传服务器。代码文档与下载示例内嵌当前启用的图片，可离线运行；提示词描述同一组图片参数，改编时需提供相同图片。</p>
        <p>按行高把容器切成等宽字符网格。每格采样一个 0–1
          的光场值：漂移形态用两级域扭曲分形噪声拉成弯曲光带，交错形态叠加两组正弦波，环形形态从三个种子中心向外扩散。值经过覆盖阈值和椭圆渐隐，映射为由稀到密的字符与浓淡；高值区域在低分辨率画布上模糊成一层底部辉光，少数格子随机闪烁。
        </p>
        <p>
          指针移入时，半径内的采样坐标向指针收拢，形成放大透镜，光场加密、字形放大，下方叠一层浅色底盘；移动轨迹写入逐渐衰减的拖尾缓冲，拖尾内字符随机打散；点击从落点发出一圈由密集字符组成的散点圆环。触屏按住并移动查看透镜，松手或取消后复位，纵向滑动仍可滚动页面；键盘聚焦光场后按
          Enter 或空格，从中心发出涟漪。字形预先绘制到图集，每帧只做贴图，无第三方依赖。</p>
        <p>
          按当前保存的默认参数开启漂移；关闭漂移动画后，只有真实指针交互期间逐帧绘制，交互余波结束即停止。重置恢复默认外观参数并暂停漂移。从代码文档中取出代码后放置完整容器，容器尺寸即光场尺寸，可在其中叠放内容。多个实例独立；<code>root.libraryComponent.play(true)</code>
          开始漂移，<code>reset()</code> 暂停并清除交互痕迹，移除前调用 <code>destroy()</code>。减少动态效果时不漂移、不发出涟漪。</p>
      </section>

    </main>
  </div>
</template>
