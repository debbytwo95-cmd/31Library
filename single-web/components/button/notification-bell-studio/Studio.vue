<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
import bellArtwork from '../../../../assets/icons/bell-ringing-02.svg?raw';

useStudioRuntime([
  { "src": "effect.js" },
  { "src": "../../../../assets/copy-springs.js" },
  { "src": "../../../../assets/delivery.js" },
  { "src": "app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Notification Bell" category="按钮" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="通知铃铛工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="notification-bell" class="library-notification-bell" data-appearance="light" v-html="bellArtwork"></div></div>
            </div>
            <CodePanel filename="notification-bell.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前参数与未读数量" detail="原生 CSS · JavaScript" />
          </div>
          <SettingsPanel aria-label="通知铃铛参数">
            <section class="intro">
              <div class="eyebrow"><span>NOTIFICATION BELL · 通知铃铛</span><span class="tag">按压交互 · press</span></div>
              <div class="title-row"><h1>Notification Bell<span class="title-period">.</span></h1></div>
              <p class="intro-copy">新消息，轻轻响起。<span>铃身摆动、数字上卷，读完后角标落入铃中。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">新增通知触发摆铃；点击铃铛标为已读。初始与闲置时保持静止。</p>
            <div class="bell-actions"><button id="add-notification" type="button">新增一条通知</button><button id="mark-read" type="button">全部已读</button></div>
            <div class="select-control"><label for="count">未读数量</label><input id="count" type="number" min="0" max="999999" step="1" value="3"></div>
            <div class="select-control"><label for="max">显示上限</label><input id="max" type="number" min="1" max="999999" step="1" value="99"></div>
            <div class="select-control"><label for="size">按钮尺寸</label><select id="size"><option value="sm">小 · 40px</option><option value="md" selected>中 · 46px</option><option value="lg">大 · 56px</option></select></div>
            <div class="select-control"><label for="variant">背景样式</label><select id="variant"><option value="soft">柔和底色</option><option value="ghost">透明底色</option></select></div>
            <div class="select-control"><label for="color">角标颜色</label><input id="color" type="color" value="#d92d20"></div>
            <div class="toggle-row"><label for="dot">仅显示圆点</label><input id="dot" type="checkbox"></div>
            <div class="toggle-row"><label for="clearOnClick">点击标为已读</label><input id="clearOnClick" type="checkbox" checked></div>
            <div class="settings-note">数量超过上限显示「上限+」。修改外观不会自动摆铃；重置恢复 3 条未读并清除运动。</div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>从新消息，到已读<span>Notify &amp; read</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / ARRIVE</div><h3>衰减摆铃</h3><p>数量增加时，铃身从悬点依次旋转 14°、−10°、6°、−3° 并归零，650ms 内结束；铃舌延后 40ms，左右声波绘出后飘散。</p></article>
          <article><div class="principle-top">02 / COUNT</div><h3>数字逐位滚动</h3><p>已有未读时，角标轻跳 3px，变化的数字向上滚入。可切换圆点、显示上限、尺寸与颜色，通知数量由实际输入推进。</p></article>
          <article><div class="principle-top">03 / READ</div><h3>角标落入铃中</h3><p>清零时角标缩小并向铃内落下，铃身点头 1.4px，轮廓微光亮起后恢复。连续新增或清零会取消旧运动并响应最新状态。</p></article>
        </div>
      </section>
      <section class="integration-notes"><h2>使用与接入</h2>
        <p>鼠标点击、触屏轻触和 Enter／空格均可标为已读；关闭「点击标为已读」可接入自己的通知面板。系统减少动态效果时直接更新数量，关闭摆动、滚动、缩放和声波。取消、Escape、失焦、隐藏及卸载会清理动画。</p>
        <p>将完整容器放入已有页面，引入一次组件 CSS 和 effect.js，调用 <code>LibraryNotificationBell.mount(root, config)</code>；通过 <code>update({ count: 4 })</code> 接收真实通知，<code>onCountChange</code> 同步已读数量，<code>onClick</code> 打开真实面板。提供 <code>getConfig()</code>、<code>getState()</code>、<code>reset()</code>、<code>settle()</code> 和 <code>destroy()</code>；移除容器前销毁，多实例互不影响。</p>
        <p>使用 Vue 工作台与独立 DOM 运行时，无 React、Tailwind 或 NumberFlow 运行依赖。铃铛使用共享图标 <code>bell-ringing-02.svg</code>，中心线描边宽度为 1.5，铃身、铃舌与声波独立分组；声波以裁切揭示，已读时显示轮廓微光。角标使用 Inter 11px／600，代码文档内嵌同一图标、字体及许可。</p>
        <p hidden data-reference-source>根据用户提供的 uibrik Notification Bell 源码适配为 Vue 工作台与独立 DOM 运行时，不使用 React、Tailwind 或 NumberFlow。铃铛使用你提供的共享图标 bell-ringing-02.svg，按用户要求转回中心线描边，描边宽度为 1.5，铃身、铃舌与声波独立分组；声波以裁切揭示，已读时轮廓微光替代参考的内部填充。角标按本次要求缩小为 Inter 11px／600，代码文档内嵌原图标、字体及许可。</p>
      </section>
    </main>
  </div>
</template>
