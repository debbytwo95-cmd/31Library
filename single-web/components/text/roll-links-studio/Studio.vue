<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';

useStudioRuntime([
  { src:'effect.js' },
  { src:'../../../../assets/copy-springs.js' },
  { src:'../../../../assets/delivery.js' },
  { src:'../../../../assets/studio-controls.js' },
  { src:'app.js' }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Roll Links" category="文字" /></header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="滚动链接工作台" data-monochrome>
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><nav id="roll-links" class="library-roll-links" data-appearance="light" aria-label="滚动链接示例菜单"></nav></div>
          </div>
          <CodePanel filename="roll-links.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生弹簧 · 无运行库依赖" />
        </div>
        <SettingsPanel aria-label="滚动链接参数">
          <section class="intro">
            <div class="eyebrow"><span>ROLL LINKS · 滚动链接</span><span class="tag">悬停交互</span></div>
            <div class="title-row"><h1>Roll Links<span class="title-period">.</span></h1></div>
            <p class="intro-copy">让每一个字母，依次翻过。<span>逐字弹簧上滚，当前行清晰，其余行轻轻退后。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <div class="range-control"><label for="words">菜单文字（逗号分隔）</label><input id="words" type="text" value="Work, Studio, Journal, Contact" maxlength="500" aria-describedby="words-help"></div>
          <p id="words-help">最多 12 行，每行 40 个字符；留空时保留上次内容。</p>
          <div class="range-control"><label for="fontSize">文字字号<output id="fontSize-output" for="fontSize">32<span>px</span></output></label><input id="fontSize" type="range" min="16" max="72" step="1" value="32"></div>
          <div class="range-control"><label for="stagger">逐字错峰<output id="stagger-output" for="stagger">30<span>ms</span></output></label><input id="stagger" type="range" min="0" max="80" step="1" value="30"></div>
          <div class="range-control"><label for="stiffness">弹簧刚度<output id="stiffness-output" for="stiffness">380</output></label><input id="stiffness" type="range" min="160" max="700" step="10" value="380"></div>
          <div class="range-control"><label for="damping">弹簧阻尼<output id="damping-output" for="damping">24</output></label><input id="damping" type="range" min="12" max="40" step="1" value="24"></div>
          <div class="range-control"><label for="gap">菜单行距<output id="gap-output" for="gap">2<span>px</span></output></label><input id="gap" type="range" min="0" max="20" step="1" value="2"></div>
          <div class="range-control"><label for="dim">非当前行不透明度<output id="dim-output" for="dim">0.48</output></label><input id="dim" type="range" min="0.2" max="1" step="0.01" value="0.48"></div>

        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一行菜单，逐字接力<span>Roll, focus, return</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / ROLL</div><h3>双层字鼓</h3><p>每个字符有两层相同文字，在 1.1em 的裁切窗口内向上移动一行。独立弹簧按从左到右的错峰依次启程。</p></article>
          <article><div class="principle-top">02 / FOCUS</div><h3>聚焦当前</h3><p>悬停或键盘聚焦时，当前行保持清晰，其余行降低不透明度。快速切换行时取消过期目标，从当前位置继续运动。</p></article>
          <article><div class="principle-top">03 / RETURN</div><h3>自然回滚</h3><p>移出或失去焦点时逐字反向回滚。轻触播放一次后复位；取消、失焦和重置清除临时状态，停稳后停止动画帧。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>使用与接入</h2>
        <p>鼠标悬停、Tab 聚焦触发上滚，移出或失焦回滚；Enter、空格及点击可重新播放。触屏轻触播放一次后回到静止，取消手势立即复位。默认不自动演示；开启“减少动态效果”时直接更新高亮与字层，不播放位移。窄容器按最长一行缩小字号，菜单行数较多时演示区自然增高。</p>
        <p>将交付结构放入已有页面，引入一次隔离样式和脚本，再调用 <code>LibraryRollLinks.mount(root, config)</code>；支持 <code>update(config)</code>、<code>reset()</code>、<code>inspect()</code>、<code>destroy()</code> 与多实例独立使用。更新参数会清除临时状态，移除容器前请销毁。示例使用按钮展示交互，激活时派发 <code>roll-links:activate</code> 事件（含 index 和 word），可在自己的页面中绑定路由或导航行为。</p>
        <p>原生 HTML、CSS 与 JavaScript，无第三方运行库；Vue 3 + Vite 负责工作台挂载。预览使用仓库 Inter Semibold，交付内嵌相同字体及许可，中文采用系统回退。默认文字与弹簧刚度／阻尼可在调试面板中调整。</p>
        <p hidden data-reference-source>原生 HTML、CSS 与 JavaScript，无第三方运行库；Vue 3 + Vite 负责工作台挂载。预览使用仓库 Inter Semibold，交付内嵌相同字体及许可，中文采用系统回退。参考为用户提供的 DesignBookmark Roll Links 源码，默认文字与弹簧刚度／阻尼保持参考值。</p>
      </section>
    </main>
  </div>
</template>
