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
    "src": "assets/gsap.min.js"
  },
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
      <StudioBreadcrumbs title="Curve Fill Button" category="按钮" /><span class="topbar-note">A little motion goes a long way.</span>
    </header>
    <main>
      <section class="intro">
        <div class="eyebrow"><span>CURVE FILL BUTTON · 曲线填充按钮</span><span class="tag">鼠标交互 · hover / press</span></div>
        <div class="title-row">
          <h1>Curve Fill Button<span class="title-period">.</span></h1>
        </div>
        <p class="intro-copy">从你经过的方向，填入一抹颜色。<span>弧线顺势推进，离开时沿指针方向退场。</span></p>
      </section>
      <section id="playground" class="workspace" aria-label="曲线填充按钮工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field" id="field"><button id="curve-cta" class="library-curve-button" data-appearance="light"
                type="button"><span class="curve-label">Get started</span><svg class="curve-svg" viewBox="0 0 100 100"
                  preserveAspectRatio="none" aria-hidden="true">
                  <path class="curve-path" d="M 0 100 V 100 Q 50 100 100 100 V 100 z" />
                </svg></button></div>
          </div>
          <CodePanel filename="curve-fill-button.html" technology="HTML · CSS · JavaScript" note="参数与下方设置实时同步" detail="GSAP 3.15 · 字体内嵌" />
        </div>
        <aside class="settings" aria-label="动效参数">
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">保留弧线的柔软，调出合适的节奏。</p>
          <div class="preset-group" role="group" aria-label="动效预设"><button data-preset="default" class="selected"
              aria-pressed="true">原版</button><button data-preset="soft" aria-pressed="false">舒缓</button><button
              data-preset="snappy" aria-pressed="false">利落</button></div>
          <div class="range-control"><label for="duration">动效时长<output id="duration-output"
                for="duration">500<span>ms</span></output></label><input type="range" id="duration" min="150" max="1200"
              step="10" value="500">
            <div class="range-labels"><span>利落</span><span>舒缓</span></div>
          </div>
          <div class="range-control"><label for="cornerRadius">按钮圆角<output id="cornerRadius-output"
                for="cornerRadius">24<span>px</span></output></label><input type="range" id="cornerRadius" min="0"
              max="24" step="1" value="24"></div>
          <div class="select-control"><label for="direction">方向感知</label><select id="direction">
              <option value="all">四个方向</option>
              <option value="vertical">仅上下</option>
              <option value="horizontal">仅左右</option>
            </select></div>
          <div class="select-control"><label for="easing">缓动曲线</label><select id="easing">
              <option value="power3.out">原版 · 四次减速</option>
              <option value="power2.out">三次减速</option>
              <option value="power1.inOut">柔和进出</option>
            </select></div>
          <label class="color-control" for="fillColor">填充颜色<input type="color" id="fillColor" value="#525252"></label>
          <div class="settings-foot"><span></span>所有参数实时生效</div>
        </aside>
      </section>
      <section class="principles" id="principles">
        <div class="section-heading">
          <h2>方向，决定填充的起点<span>The anatomy of a curve</span></h2>
        </div>
        <div class="principle-grid">
          <article>
            <div class="principle-top"><span>01 / DIRECTION</span></div>
            <h3>从经过的边缘进入</h3>
            <p>比较指针到四条边的距离，<br>以最近的边缘作为填充起点。</p>
          </article>
          <article>
            <div class="principle-top"><span>02 / CURVE</span></div>
            <h3>让边界带一点弧度</h3>
            <p>SVG 二次贝塞尔曲线随路径推进，<br>沿用原版的曲率与减速节奏。</p>
          </article>
          <article>
            <div class="principle-top"><span>03 / RETURN</span></div>
            <h3>沿离开的方向退场</h3>
            <p>离开时重新判断方向，弧线顺势退出，<br>回到安静的深色胶囊。</p>
          </article>
        </div>
      </section>
      <DownloadGuide title="把这个细节，带进你的作品" description="复制或下载代码文档，交给 Agent 或取出代码接入已有页面，或下载可直接打开的示例。三个入口均同步当前参数。" />
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>鼠标从四个方向移入或离开；键盘 Tab 聚焦展开，Enter / 空格激活；触屏按住展开、松手收回。触屏不模拟悬停。系统减少动态效果时直接切换填充状态。</p>
        <p>复制结构、样式和脚本后即可使用，GSAP 3.15.0 与 Inter Semibold 字体已内嵌。多个实例独立运行；重置调用
          <code>root.libraryComponent.reset()</code>，移除前调用 <code>root.libraryComponent.destroy()</code>。示例保存后可直接打开。</p>
      </section>
    </main>
  </div>
</template>
