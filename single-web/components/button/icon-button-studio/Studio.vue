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
    "src": "../../../../assets/button-runtime.js"
  },
  {
    "src": "../../../../assets/copy-springs.js"
  },
  {
    "src": "../../../../assets/delivery.js"
  },
  {
    "src": "app.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar">
      <StudioBreadcrumbs title="Icon Button" category="按钮" /><span
        class="topbar-note"><span class="tiny-dot"></span> A little motion goes a long way.</span>
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>INTERACTION STUDY — 002</span><span class="tag">鼠标交互 · hover / press</span></div>
        <div class="title-row">
          <h1>Icon Button<span class="title-period">.</span></h1>
        </div>
        <p class="intro-copy">从一个圆，展开一次交互。<span>底色扩散、箭头穿梭，让每一次经过都有回应。</span></p>
      </section>
      <section id="playground" class="workspace" aria-label="图标按钮交互工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field" id="field"><button class="icon-cta library-icon-button" id="icon-cta" type="button"><span
                  class="icon-fill" aria-hidden="true"></span><span class="cta-label">Get started</span><span
                  class="arrow-window" aria-hidden="true"><span class="arrow-track"><svg viewBox="0 0 24 24">
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg><svg viewBox="0 0 24 24">
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg></span></span></button></div>
          </div>
          <CodePanel filename="icon-button.html" technology="HTML · CSS · JavaScript" note="参数与下方设置实时同步" detail="原生实现 · 字体内嵌" />
        </div>
        <aside class="settings" aria-label="动效参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">调一调节奏，找到喜欢的回应。</p>
          <div class="preset-group" role="group" aria-label="动效预设"><button data-preset="default" class="selected"
              aria-pressed="true">默认</button><button data-preset="soft" aria-pressed="false">舒缓</button><button
              data-preset="snappy" aria-pressed="false">利落</button></div>
          <div class="range-control "><label for="duration">动效时长<output id="duration-output"
                for="duration">500<span>ms</span></output></label><input type="range" id="duration" min="200" max="1000"
              step="10" value="500">
            <div class="range-labels"><span>利落</span><span>舒缓</span></div>
          </div>
          <div class="range-control "><label for="arrowDelay">箭头延迟<output id="arrowDelay-output"
                for="arrowDelay">30<span>ms</span></output></label><input type="range" id="arrowDelay" min="0" max="250"
              step="10" value="30">
            <div class="range-labels"><span>同时</span><span>错落</span></div>
          </div>
          <div class="range-control "><label for="iconSize">圆形大小<output id="iconSize-output"
                for="iconSize">42<span>px</span></output></label><input type="range" id="iconSize" min="30" max="50"
              step="1" value="42"></div>
          <div class="range-control "><label for="arrowTravel">箭头位移<output id="arrowTravel-output"
                for="arrowTravel">40<span>px</span></output></label><input type="range" id="arrowTravel" min="24"
              max="64" step="1" value="40"></div>
          <div class="range-control corner-control"><label for="cornerRadius">按钮圆角<output id="cornerRadius-output"
                for="cornerRadius">32<span>px</span></output></label><input type="range" id="cornerRadius" min="0"
              max="32" step="1" value="32"></div>
          <div class="easing-control"><label for="easing">缓动曲线</label><select id="easing">
              <option value="smooth">柔和减速</option>
              <option value="ease">标准缓动</option>
              <option value="spring">轻微回弹</option>
            </select></div>
          <div class="settings-foot"><span></span> 所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles" id="principles">
        <div class="section-heading">
          <h2>一次经过，三层变化<span>The anatomy of a hover</span></h2><span class="section-index">01 — 03</span>
        </div>
        <div class="principle-grid">
          <article>
            <div class="principle-top"><span>01 / EXPAND</span><img class="principle-art design-icon"
                src="../../../../assets/icons/principle-approach.svg" width="55" alt=""></div>
            <h3>圆形，展开成底色</h3>
            <p>从右侧图标圆心出发，底色自然扩散，<br>铺满整个按钮。</p>
          </article>
          <article>
            <div class="principle-top"><span>02 / PASS</span><img class="principle-art design-icon"
                src="../../../../assets/icons/principle-follow.svg" width="55" height="30" alt=""></div>
            <h3>箭头，轻轻穿过</h3>
            <p>原有箭头向右移出，新箭头从左进入，<br>在细节里表达前进。</p>
          </article>
          <article>
            <div class="principle-top"><span>03 / RETURN</span><img class="principle-art design-icon"
                src="../../../../assets/icons/principle-release.svg" width="55" height="30" alt=""></div>
            <h3>离开，收回到一个圆</h3>
            <p>鼠标移开，底色收回，箭头复位，<br>安静等待下一次经过。</p>
          </article>
        </div>
      </section>
      <DownloadGuide id="guide" title="把这个细节，带进你的作品" description="复制或下载代码文档，交给 Agent 或取出代码接入已有页面，或下载可直接打开的示例。提示词可用于辅助改编，精确效果以代码为准。" />
    </main>
  </div>
  
  <div class="toast" id="toast" role="status" aria-live="polite"><img class="library-icon design-icon"
      data-library-icon="check" src="../../../../assets/icons/check.svg" width="14" height="14" alt=""><span></span></div>
</template>
