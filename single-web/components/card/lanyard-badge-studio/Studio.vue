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
    "src": "dist/lanyard-badge.js"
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
      <StudioBreadcrumbs title="Lanyard Badge" category="卡片" />
    </header>
    <main>
      <div class="studio-viewport">
      <section class="workspace" aria-label="挂绳工牌工作台">
        <div class="demo-column">
          <StudioToolbar />
          <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
            <StageThemes />
            <div class="field"><div id="lanyard" class="library-lanyard"></div></div>
          </div>
          <CodePanel filename="lanyard-badge.html" technology="HTML · CSS · JavaScript · three.js" note="代码同步当前参数" detail="three.js 与卡面图片内嵌，可离线使用" />
        </div>
        <SettingsPanel aria-label="挂绳工牌参数">
          <section class="intro">
            <div class="eyebrow"><span>LANYARD BADGE · 挂绳工牌</span><span class="tag">悬停 / 拖拽</span></div>
            <div class="title-row"><h1>Lanyard Badge<span class="title-period">.</span></h1></div>
            <p class="intro-copy">把身份，挂在指尖。<span>拉起工牌，挂绳随之摆荡；松手后，它会自己找回平衡。</span></p>
          </section>
          <SettingsHeading title="调试你的参数" />
          <p class="settings-intro">工牌初始静止，只响应真实的拖拽、悬停与方向键。</p>
          <div class="lanyard-controls">
            <div class="lanyard-group" aria-hidden="true">卡面</div>
            <div class="lanyard-image-control wide">
              <div class="lab-actions" role="group" aria-label="卡面图片">
                <button id="upload-image" type="button" aria-describedby="image-status">上传卡面图片</button>
                <button id="clear-image" type="button">移除图片</button>
                <input id="image" type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="上传卡面图片">
              </div>
              <p id="image-status" class="lanyard-image-status" role="status">当前图片：蓝底白蝶</p>
            </div>
            <div class="range-control"><label for="overlay">文字遮罩<output id="overlay-output" for="overlay"></output></label><input id="overlay" type="range" min="0" max="100" step="5"></div>
            <div class="select-control"><label for="textColor">文字颜色</label><input id="textColor" type="color"></div>
            <div class="select-control"><label for="cardBase">卡面底色</label><input id="cardBase" type="color"></div>
            <div class="select-control"><label for="cardAccent">强调色</label><input id="cardAccent" type="color"></div>
            <div class="select-control"><label for="cardSecondary">中间色</label><input id="cardSecondary" type="color"></div>
            <div class="lanyard-group" aria-hidden="true">文字</div>
            <div class="select-control"><label for="brand">活动名称</label><textarea id="brand" rows="5"></textarea></div>
            <div class="select-control"><label for="role">身份</label><input id="role" type="text"></div>
            <div class="select-control"><label for="name">姓名</label><textarea id="name" rows="5"></textarea></div>
            <div class="select-control"><label for="job">职位</label><input id="job" type="text"></div>
            <div class="select-control"><label for="company">公司</label><input id="company" type="text"></div>
            <div class="range-control"><label for="textFloat">文字浮起<output id="textFloat-output" for="textFloat"></output></label><input id="textFloat" type="range" min="0" max="100" step="2"></div>
            <div class="range-control"><label for="textParallax">文字视差<output id="textParallax-output" for="textParallax"></output></label><input id="textParallax" type="range" min="0" max="100" step="2"></div>
            <div class="range-control"><label for="textShadow">浮字投影<output id="textShadow-output" for="textShadow"></output></label><input id="textShadow" type="range" min="0" max="100" step="5"></div>
            <div class="lanyard-group" aria-hidden="true">挂绳与物理</div>
            <div class="select-control"><label for="strapColor">挂绳颜色</label><input id="strapColor" type="color"></div>
            <div class="select-control"><label for="metalColor">金属扣颜色</label><input id="metalColor" type="color"></div>
            <div class="range-control"><label for="strapDrop">挂绳长度<output id="strapDrop-output" for="strapDrop"></output></label><input id="strapDrop" type="range" min="20" max="90" step="2"></div>
            <div class="range-control"><label for="gravity">重力<output id="gravity-output" for="gravity"></output></label><input id="gravity" type="range" min="20" max="100" step="2"></div>
            <div class="range-control"><label for="damping">空气阻尼<output id="damping-output" for="damping"></output></label><input id="damping" type="range" min="15" max="100" step="2"></div>
            <div class="range-control"><label for="swivel">挂扣自由度<output id="swivel-output" for="swivel"></output></label><input id="swivel" type="range" min="10" max="100" step="2"></div>
            <div class="range-control"><label for="hoverNudge">悬停推动<output id="hoverNudge-output" for="hoverNudge"></output></label><input id="hoverNudge" type="range" min="0" max="100" step="5"></div>
            <div class="range-control"><label for="zoom">镜头缩放<output id="zoom-output" for="zoom"></output></label><input id="zoom" type="range" min="60" max="150" step="2"></div>
            <div class="range-control"><label for="restingYaw">静止转角<output id="restingYaw-output" for="restingYaw"></output></label><input id="restingYaw" type="range" min="-45" max="45" step="1"></div>
            <div class="toggle-row"><label for="draggable">拖拽卡片</label><input id="draggable" type="checkbox"></div>
          </div>
        </SettingsPanel>
      </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>一根挂绳，两层摆动<span>真实操作驱动，静止时不耗帧</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / GRAB</div><h3>拉起工牌</h3><p>按住卡面拖动，金属扣跟随指针移动，挂绳从画面顶部的固定点被拉成弧线，卡片沿拖动方向倾斜。</p></article>
          <article><div class="principle-top">02 / SWING</div><h3>挂绳摆荡</h3><p>松手后保留手速，挂扣沿弹簧摆回原位；挂绳中段稍后跟随形成弯曲，卡片在挂扣下方再做一层旋转和回弹。</p></article>
          <article><div class="principle-top">03 / FLOAT</div><h3>文字悬浮</h3><p>身份与说明文字分层浮在卡面前方，在卡面投下柔和阴影，随卡片转动和指针位置产生视差。</p></article>
        </div>
      </section>

      <section class="integration-notes"><h2>交互与接入</h2>
        <p>鼠标或触屏按住卡面拖拽，松手后自然摆动回到静止；从卡面以外开始的触屏手势保持页面滚动。鼠标扫过卡面会按移动方向轻推工牌，指针位置让卡片和浮字轻微转向，移出后回正。容器取得焦点后，左右方向键轻推一次。失焦、取消或离开窗口时释放拖拽。系统减少动态效果时加大阻尼并关闭悬停推动，拖拽仍可使用。没有自动演示、闲置摆动或模拟输入，运动收敛后停止渲染循环。</p>
        <p>默认卡面为蓝底白蝶。可上传 PNG、JPG 或 WebP 图片，或移除图片使用渐变光环；上传内容只在浏览器本地处理，代码文档内嵌当前图片。重置恢复默认卡面。活动名称与姓名支持换行。</p>
        <p>放入 <code>.library-lanyard</code> 容器，引入一次 CSS 与脚本，调用 <code>LibraryLanyardBadge.mount(root, config)</code>；返回 <code>update(config)</code>、<code>getConfig()</code>、<code>reset()</code>、<code>release()</code> 和 <code>destroy()</code>。同页多个实例互相独立，移除前调用 destroy 释放事件、观察器、动画帧与 WebGL 资源。需要 WebGL；脚本内含 three.js 0.187.0（MIT 许可），无需联网。</p>
      </section>
    </main>
  </div>
</template>
