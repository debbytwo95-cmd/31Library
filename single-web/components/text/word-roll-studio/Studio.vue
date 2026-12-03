<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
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
      <StudioBreadcrumbs title="Word Roll" category="文字" />
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>WORD ROLL · 单词滚动</span><span class="tag">自动轮换</span></div>
        <div class="title-row"><h1>Word Roll<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让一句话，有更多可能。<span>单词逐字向上滚动，宽度轻轻舒展，落在同一条基线上。</span></p>
      </section>
      <section class="workspace" aria-label="单词滚动工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="word-roll" class="library-word-roll" data-appearance="light">
                <button class="library-word-roll-line" type="button" aria-label="Built for designers，切换下一个词组">
                  <span class="library-word-roll-lead" aria-hidden="true">Built for</span>
                  <span class="library-word-roll-slot" aria-hidden="true"></span>
                </button>
              </div>
            </div>
          </div>
          <CodePanel filename="word-roll.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="单词滚动参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">词组自动循环轮换，点击可立即切换；可调整间隔与逐字弹簧节奏。</p>
          <div class="range-control"><label for="prefix">固定前缀</label><input id="prefix" type="text" value="Built for" maxlength="40"></div>
          <div class="range-control"><label for="words">轮换词组（逗号分隔）</label><input id="words" type="text" value="designers, founders, makers, teams" maxlength="500" aria-describedby="words-help"></div>
          <p id="words-help">最多 12 个词组，每组 40 个字符；留空时保留上次内容。</p>
          <div class="range-control"><label for="interval">轮换间隔<output id="interval-output" for="interval">2400<span>ms</span></output></label><input id="interval" type="range" min="1200" max="6000" step="100" value="2400"></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="24" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="stagger">逐字错峰<output id="stagger-output" for="stagger">28<span>ms</span></output></label><input id="stagger" type="range" min="0" max="70" step="1" value="28"></div>
          <div class="range-control"><label for="stiffness">文字弹簧刚度<output id="stiffness-output" for="stiffness">420</output></label><input id="stiffness" type="range" min="160" max="700" step="10" value="420"></div>
          <div class="range-control"><label for="damping">文字弹簧阻尼<output id="damping-output" for="damping">26</output></label><input id="damping" type="range" min="16" max="40" step="1" value="26"></div>
          <div class="settings-foot">所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>一个词，三段运动<span>Letter by letter</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / OUT</div><h3>逐字离场</h3><p>旧词的字母依次向上离开，透明度随位移减弱；前缀保持在同一条基线上。</p></article>
          <article><div class="principle-top">02 / IN</div><h3>错峰进入</h3><p>新词从下方进入，60ms 后逐字启程。每个字母有独立弹簧，形成轻微回弹和层次。</p></article>
          <article><div class="principle-top">03 / FIT</div><h3>宽度随行</h3><p>文字槽以 320 / 30 的弹簧伸缩，整句始终居中。默认每 2400ms 自动轮换，运动结束后停止动画帧，等待下一次切换。</p></article>
        </div>
      </section>
      <DownloadGuide title="把文字滚动，带进你的项目" description="复制独立组件代码、下载可运行 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>页面打开后自动循环轮换词组，默认间隔 2400ms，支持点击、轻触或 Enter／空格立即切换下一词组，手动切换后重新计算完整轮换间隔。系统开启“减少动态效果”时按相同间隔直接切换。索引封面在真实悬停时循环轮换，移出后静止复位。调整参数或重置后回到第一个词，再按当前间隔继续轮换。窄屏按最长词组缩小整句，保持单行。</p>
        <p>将交付结构放入目标页面，引入一次样式和脚本，再调用 <code>LibraryWordRoll.mount(root, config)</code>。支持多实例独立运行，以及 <code>next()</code>、<code>update(config)</code>、<code>reset()</code>、<code>play()</code>、<code>pause()</code> 和 <code>destroy()</code>；移除实例前请销毁。失焦、页面隐藏或切到代码页签时暂停轮换，返回预览后继续；销毁时清理计时器。原生 HTML、CSS、JavaScript，无第三方运行库；预览使用仓库 Inter 字体，交付内嵌相同字体及许可。中文使用系统字体回退。</p>
      </section>
    </main>
  </div>
</template>
