<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import DownloadGuide from '../../../../src/components/DownloadGuide.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { src: 'effect.js' },
  { src: '../../../../assets/copy-springs.js' },
  { src: '../../../../assets/delivery.js' },
  { src: 'app.js' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Smoky Text" category="文字" /></header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>SMOKY TEXT · 烟雾文字</span><span class="tag">自动播放 / 悬停</span></div>
        <div class="title-row"><h1>Smoky Text<span class="title-period">.</span></h1></div>
        <p class="intro-copy">让文字，从烟里聚拢。<span>每个字母像一团散开的烟斜着飘来，在写字的过程中收成清晰的字形。</span></p>
      </section>
      <section class="workspace" aria-label="烟雾文字工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="smoky-text" class="library-smoky-text" data-appearance="light">
                <button class="library-smoky-text-trigger" type="button" aria-label="SMOKY TEXT，重新播放烟雾文字">
                  <span class="library-smoky-text-content" aria-hidden="true">SMOKY TEXT</span>
                </button>
              </div>
            </div>
          </div>
          <CodePanel filename="smoky-text.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="CSS 关键帧 · 原生 JavaScript" />
        </div>
        <aside class="settings" aria-label="烟雾文字参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">打开页面自动播放一次；悬停或点击文字可再次播放，调整参数后保持静止。</p>
          <div class="range-control"><label for="text">展示文字</label><input id="text" type="text" maxlength="300" value="SMOKY TEXT"></div>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="160" step="1" value="32"></div>
          <div class="range-control"><label for="intensity">烟雾浓度<output id="intensity-output" for="intensity">10</output></label><input id="intensity" type="range" min="1" max="20" step="1" value="10"></div>
          <div class="range-control"><label for="duration">动画总时长<output id="duration-output" for="duration">2<span>s</span></output></label><input id="duration" type="range" min="0.3" max="10" step="0.1" value="2"></div>
          <div class="range-control"><label for="delay">触发后延迟<output id="delay-output" for="delay">0<span>s</span></output></label><input id="delay" type="range" min="0" max="5" step="0.1" value="0"></div>
          <div class="range-control"><label for="position">起烟方向</label><select id="position"><option value="bottomLeft">左下角吹入</option><option value="topLeft">左上角吹入</option></select></div>
          <div class="range-control"><label for="animationMode">动画模式</label><select id="animationMode"><option value="singleLine">整段逐字</option><option value="inPlace">原地聚拢</option></select></div>
          <div class="range-control"><label for="color">烟雾颜色</label><input id="color" type="color" value="#3f3f46"></div>
          <div class="settings-foot">文字保持单行；窄容器下自动缩小字号以完整显示</div>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading"><h2>烟雾如何聚成字形<span>阴影、变换与错峰</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / DEPART</div><h3>整块烟团出发</h3><p>每个字母从左下或左上方向外偏 8–15rem，旋转 40° 并斜切、缩小，多层文字阴影快速收束成一片模糊的烟。</p></article>
          <article><div class="principle-top">02 / SETTLE</div><h3>收束为清晰字形</h3><p>透明度与变换在起始帧建立，40% 处烟团达到最大模糊，随后逐步变锐，结束时只剩清晰的文字。</p></article>
          <article><div class="principle-top">03 / STAGGER</div><h3>错峰依次抵达</h3><p>整段逐字按顺序错开延迟；原地聚拢则所有字母同时从放大烟团压缩到位。</p></article>
        </div>
      </section>
      <DownloadGuide title="把烟雾文字，带进你的项目" description="复制独立组件代码、下载可离线打开的 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>打开详情页时自动播放一次，完成后保留清晰文字。鼠标进入文字、点击文字，或键盘 Tab 聚焦文字后按 Enter／空格可再次播放，触屏轻触同样有效。移出文字不会打断正在进行的聚拢；取消、失焦或页面隐藏时立即恢复完整文字。参数、主题与页签切换不会自动重播，重置恢复默认参数并回到清晰静止状态，保留主题与当前页签。索引封面保持悬停触发、移出复位。</p>
        <p>放置交付结构，引入一次 CSS 和脚本，调用 <code>LibrarySmokyText.mount(root, config)</code>。实例提供 <code>play()</code>、<code>reset()</code>、<code>update(config)</code> 和 <code>destroy()</code>；重复挂载会先清理旧实例，移除容器前调用 destroy 释放关键帧、观察器和事件。</p>
        <p>Vue 工作台与独立交付共用同一套 CSS 关键帧与原生 JavaScript，无第三方运行库。默认文字 “SMOKY TEXT”，字号 32px、浓度 10、动画总时长 2s、触发后延迟 0s，从左下角吹入并以整段逐字方式聚拢。逐字模式将总时长等分为单字动画与最大错峰，原地模式使用完整时长同时聚拢。系统开启减少动态效果时直接显示清晰文字。交付内嵌 Inter 字体与许可，中文使用系统字体回退，下载的单文件 HTML 可直接打开。</p>
      </section>
    </main>
  </div>
</template>
