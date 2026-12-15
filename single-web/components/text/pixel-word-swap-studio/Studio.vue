<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  {
    "src": "effect.js"
  },
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "../../../../assets/studio-controls.js"
  },
  {
    "src": "app.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar">
      <StudioBreadcrumbs title="Pixel Word Swap" category="文字" />
    </header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="像素换词工作台" data-monochrome>
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="pixel-word-swap" class="library-pixel-word-swap" data-appearance="light">
                <button class="library-pixel-word-swap-title" type="button" aria-label="Create any image you imagine，切换下一个词">
                  <span class="library-pixel-word-swap-sizer" aria-hidden="true">Create any campaign you imagine</span>
                  <canvas class="library-pixel-word-swap-canvas" aria-hidden="true"></canvas>
                </button>
              </div>
            </div>
          </div>
          <CodePanel filename="pixel-word-swap.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 Canvas 2D · JavaScript" />
        </div>
        <SettingsPanel aria-label="像素换词参数">
          <section class="intro">
            <div class="eyebrow"><span>PIXEL WORD SWAP · 像素换词</span><span class="tag">像素马赛克</span></div>
            <div class="title-row"><h1>Pixel Word Swap<span class="title-period">.</span></h1></div>
            <p class="intro-copy">换一个词，句子跟着让位。<span>关键词在像素马赛克中替换，前后文字随词宽平滑移动，落在同一行中心。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">默认自动轮换，每个词停留后经像素马赛克换到下一个；悬停标题、点击、轻触或 Enter／空格立即换词。</p>
          <div class="range-control"><label for="prefix">前缀</label><input id="prefix" type="text" value="Create any" maxlength="60"></div>
          <div class="range-control"><label for="words">轮换词组（逗号分隔）</label><input id="words" type="text" value="image, audio, video, campaign, movie" maxlength="500" aria-describedby="words-help"></div>
          <div class="range-control"><label for="suffix">后缀</label><input id="suffix" type="text" value="you imagine" maxlength="60"></div>
          <p id="words-help">最多 12 个词，每个 40 个字符；留空时保留上次内容。</p>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="24" max="96" step="1" value="32"></div>
          <div class="range-control"><label for="hold">停留时长<output id="hold-output" for="hold">1300<span>ms</span></output></label><input id="hold" type="range" min="400" max="4000" step="50" value="1300"></div>
          <div class="range-control"><label for="duration">切换时长<output id="duration-output" for="duration">650<span>ms</span></output></label><input id="duration" type="range" min="200" max="1600" step="10" value="650"></div>
          <div class="range-control"><label for="pixel">最大像素块（占字号）<output id="pixel-output" for="pixel">12.5<span>%</span></output></label><input id="pixel" type="range" min="4" max="25" step="0.5" value="12.5"></div>
          <div class="toggle-row"><label for="autoplay">自动轮换</label><input id="autoplay" type="checkbox" checked></div>

        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一个词，三段节奏<span>Hold · Pixelate · Reflow</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / HOLD</div><h3>停留与触发</h3><p>页面打开后先停在首个词，每个词停留 1300ms 再切换。悬停标题、点击或 Enter／空格立即换词，之后重新计算停留。关闭自动轮换后，只在悬停期间循环。</p></article>
          <article><div class="principle-top">02 / PIXELATE</div><h3>马赛克换词</h3><p>650ms 内像素块按正弦曲线从 1px 增至字号的 12.5%，再回到清晰；在最粗的中点替换单词。词槽先按块缩小采样，再关闭平滑放大。</p></article>
          <article><div class="principle-top">03 / REFLOW</div><h3>句子让位</h3><p>词槽宽度以 easeInOutCubic 在新旧词宽之间过渡，每行重新居中，前后文字随之平移。换行按最长词预留，切换时不跳行。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>页面和索引封面打开后自动轮换：每个词停留 1300ms，再用 650ms 经像素马赛克换到下一个词。鼠标或触控笔悬停标题、点击、轻触或 Enter／空格立即换到下一个词，切换进行中连续操作最多排队一次，之后重新计算停留。关闭“自动轮换”后保持静止，只在悬停期间循环，移出后完成当前切换再停住。系统开启“减少动态效果”时直接换词，不显示马赛克。失焦、页面隐藏或切到代码页签时暂停计时，返回后继续。窄容器按最长词预留宽度自动换行。</p>
        <p>将交付结构放入目标页面，引入一次样式和脚本，再调用 <code>LibraryPixelWordSwap.mount(root, config)</code>。传入 <code>autoplay: false</code> 可关闭自动轮换。返回 <code>next()</code>、<code>play()</code>、<code>pause()</code>、<code>update(config)</code>、<code>reset()</code>、<code>refresh()</code> 和 <code>destroy()</code>；支持多实例独立运行，移除实例前请销毁，以清理事件、观察器、计时器与动画帧。文字绘制在 Canvas 2D 上，按钮保留完整句子作为可访问名称。原生 HTML、CSS、JavaScript，无第三方运行库；标题使用仓库内 Source Serif 4（SIL OFL 1.1），交付内嵌同一字体及许可。中文词组使用系统衬线字体回退。</p>
        <p hidden data-reference-source>将交付结构放入目标页面，引入一次样式和脚本，再调用 <code>LibraryPixelWordSwap.mount(root, config)</code>。传入 <code>autoplay: false</code> 可关闭自动轮换。返回 <code>next()</code>、<code>play()</code>、<code>pause()</code>、<code>update(config)</code>、<code>reset()</code>、<code>refresh()</code> 和 <code>destroy()</code>；支持多实例独立运行，移除实例前请销毁，以清理事件、观察器、计时器与动画帧。文字绘制在 Canvas 2D 上，按钮保留完整句子作为可访问名称。原生 HTML、CSS、JavaScript，无第三方运行库；标题使用仓库内 Source Serif 4（SIL OFL 1.1）替代原站商用字体，交付内嵌同一字体及许可。中文词组使用系统衬线字体回退。</p>
      </section>
    </main>
  </div>
</template>
