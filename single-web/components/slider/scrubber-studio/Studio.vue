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
    "src": "app.js"
  }
]);
</script>

<template>
<div class="main-shell">
    <header class="topbar">
      <StudioBreadcrumbs title="Scrubber" category="滑块" />
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>SCRUBBER · 数值拖动滑块</span><span class="tag">指针与键盘 · hover / press / drag / input</span>
        </div>
        <div class="title-row">
          <h1>Scrubber<span class="title-period">.</span></h1>
        </div>
        <p class="intro-copy">把数值，放在指尖。<span>刻度轻轻铺开，手柄随真实操作弹性显现。</span></p>
      </section>
      <section class="workspace" aria-label="数值拖动滑块工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field">
              <div id="scrubber" class="library-scrubber" data-appearance="light" role="slider" tabindex="0"
                aria-label="Value" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0.5"
                aria-orientation="horizontal">
                <span class="library-scrubber-fill" aria-hidden="true"></span>
                <span class="library-scrubber-ticks" aria-hidden="true"></span>
                <span class="library-scrubber-thumb-position" aria-hidden="true"><span
                    class="library-scrubber-thumb"></span></span>
                <span class="library-scrubber-label" aria-hidden="true">Value</span>
                <span class="library-scrubber-value" aria-hidden="true">0.50</span>
              </div>
            </div>
          </div>
          <CodePanel filename="scrubber.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · JavaScript" />
        </div>
        <aside class="settings" aria-label="滑块参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">范围决定边界，步长决定精度；小数位只影响显示，刻度只提供视觉参考。</p>
          <div class="range-control"><label for="label">控件名称</label><input id="label" type="text" maxlength="32"
              value="Value"></div>
          <div class="range-control"><label for="value">当前数值 <output id="value-output"
                for="value">0.50</output></label><input id="value" type="range" min="0" max="1" step="0.01" value="0.5">
          </div>
          <div class="range-control"><label for="min">最小值</label><input id="min" type="number" min="-1000000"
              max="1000000" step="any" value="0" aria-describedby="parameter-status"></div>
          <div class="range-control"><label for="max">最大值</label><input id="max" type="number" min="-1000000"
              max="1000000" step="any" value="1" aria-describedby="parameter-status"></div>
          <div class="range-control"><label for="step">数值步长</label><input id="step" type="number" min="0.000001"
              max="1000000" step="any" value="0.01" aria-describedby="parameter-status"></div>
          <div class="range-control"><label for="decimals">显示小数位 <output id="decimals-output"
                for="decimals">2</output></label><input id="decimals" type="range" min="0" max="6" step="1" value="2">
          </div>
          <div class="range-control"><label for="ticks">内部刻度 <output id="ticks-output"
                for="ticks">9</output></label><input id="ticks" type="range" min="0" max="30" step="1" value="9"></div>
          <div class="range-control"><label for="width">控件宽度 <output id="width-output" for="width">320
                px</output></label><input id="width" type="range" min="200" max="480" step="10" value="320"></div>
          <p id="parameter-status" class="settings-status" role="status"></p>
        </aside>
      </section>
      <section class="principles">
        <div class="section-heading">
          <h2>一条轨道，三层反馈<span>A value at your fingertips</span></h2>
        </div>
        <div class="principle-grid">
          <article>
            <div class="principle-top">01 / MAP</div>
            <h3>位置映射数值</h3>
            <p>点击或拖动轨道，将横向位置映射到数值范围，再按步长吸附。边缘始终能到达最小值和最大值。</p>
          </article>
          <article>
            <div class="principle-top">02 / REVEAL</div>
            <h3>弹性显现</h3>
            <p>悬停或拖动时，4 × 22 px 的手柄从 70% 展开，透明度随弹簧变化。离开后收拢，静止时不计算动画。</p>
          </article>
          <article>
            <div class="principle-top">03 / READ</div>
            <h3>即时读数</h3>
            <p>填充和数值跟随操作，刻度均匀分布。方向键逐步调整，Home／End 到达范围两端。</p>
          </article>
        </div>
      </section>
      <DownloadGuide title="把这条滑块，带进你的项目" description="复制独立组件代码、下载可运行 HTML，或复制包含当前参数的提示词。" />
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>支持鼠标点击、拖动、触屏和触笔。Tab 聚焦后，方向键按步长调整，Home／End 到达首尾；手柄展开提供键盘聚焦反馈，操作时不显示外描边。触屏不模拟悬停；取消、失焦和切换后台会清理临时状态。开启“减少动态效果”时立即更新。</p>
        <p>放置组件 HTML、引入隔离样式，再调用 <code>LibraryScrubber.mount(root, config)</code>。配置支持
          <code>label / min / max / step / decimals / ticks / width / value</code> 和
          <code>onValueChange(value)</code>。返回实例提供
          <code>value</code>、<code>setValue(value)</code>、<code>update(config)</code>、<code>settle()</code>、<code>reset()</code>、<code>destroy()</code>；多实例独立，移除前调用
          <code>destroy()</code>。程序配置更新不触发数值回调，<code>setValue</code> 默认触发。</p>
        <p>无第三方运行库；下载示例内嵌 Inter 字体与 OFL 许可，可直接打开。重置恢复默认参数及 0.50，保留主题与预览／代码页签。工作台通过 HTTP 访问以读取交付资源。</p>
        
      </section>
    </main>
  </div>
</template>
