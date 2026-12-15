<script setup>
import heartSvg from '../../../../assets/icons/heart.svg?raw';
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Like Button" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="点赞按钮工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="like-component" class="library-like" data-appearance="light" v-html="heartSvg"></div></div>
            </div>
            <CodePanel filename="like-button.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数" detail="原生 CSS · Web Animations API" />
          </div>
          <SettingsPanel aria-label="点赞按钮参数">
            <section class="intro">
              <div class="eyebrow"><span>LIKE BUTTON · 点赞按钮</span><span class="tag">按压交互 · press</span></div>
              <div class="title-row"><h1>Like Button<span class="title-period">.</span></h1></div>
              <p class="intro-copy">让每一次喜欢，都有回应。<span>彩点绽放，数字逐位翻动；再次点击，轻轻退回。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击、轻触或 Enter／空格切换点赞。数字仅滚动变化的位数。</p>
            <div class="select-control"><label for="start">初始计数</label><input id="start" type="number" min="0" max="999999999999" step="1" value="1300"></div>
            <div class="select-control"><label for="effect">粒子效果</label><select id="effect"><option value="Bloom">Bloom · 绽放</option><option value="Firework">Firework · 烟花</option></select></div>
            <div class="range-control"><label for="burst">粒子扩散<output id="burst-output" for="burst">50<span>%</span></output></label><input id="burst" type="range" min="0" max="100" step="1" value="50"></div>
            <div class="select-control"><label for="color">点赞配色</label><select id="color"><option value="Red">Red · 红色</option><option value="Ink">Ink · 墨色</option></select></div>
            <div class="range-control"><label for="corner">按钮圆角<output id="corner-output" for="corner">22<span>px</span></output></label><input id="corner" type="range" min="0" max="22" step="1" value="22"></div>
            <p class="settings-note">扩散为 0 时关闭粒子；点赞填充心形，再次点击恢复轮廓。</p>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>点击或轻触切换点赞，原生按钮支持 Tab、Enter 与空格。Bloom 将圆片展开为环并抛出七对彩点，Firework 抛出十二枚固定轨迹粒子；取消点赞只反向滚动数字。默认静止，不自动播放。</p>
        <p>计数按千位分隔，只有变化的数字移动；增加从下往上，减少反向。每位滚动 420ms，从右往左每位延迟 40ms。连续点击会结束旧动画并立即响应。减少动态效果时直接更新数字，关闭粒子与缩放；失焦、取消、页面隐藏和 Escape 清理临时动画，保留当前点赞状态。</p>
        <p>放置含心形 SVG 的完整 <code>.library-like</code> 容器，引入样式与 <code>effect.js</code>，调用 <code>LibraryLikeButton.mount(root, config)</code>。返回 <code>update(patch)</code>、<code>setLiked(boolean)</code>、<code>settle()</code>、<code>reset()</code>、<code>getConfig()</code>、<code>getState()</code> 与 <code>destroy()</code>。通过 <code>onChange({ liked, count })</code> 或 <code>library-like-change</code> 事件接入业务；示例只维护本地状态，不提交网络请求。移除实例前调用 destroy，多实例独立。</p>
        <p>按钮高 44px，Inter Semibold 15px，行高 1、字距 -0.02em。20px 心形使用共享 heart.svg，未点赞显示轮廓，点赞后填充当前颜色并缩放回弹。独立代码内嵌心形、字体及字体许可，无第三方运行依赖。</p>
        <p hidden data-reference-source>用户提供 React、Framer Motion 与 Lucide Heart 源码，来源链接未提供。附件没有 CSS，粒子时间曲线与表面样式依据代码阶段推断补齐；心形使用用户补充的共享 heart.svg。</p>
      </section>
    </main>
  </div>
</template>
