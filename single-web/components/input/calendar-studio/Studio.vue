<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([{src:'effect.js'},{src:'../../../../assets/studio-controls.js'},{src:'../../../../assets/copy-springs.js'},{src:'../../../../assets/delivery.js'},{src:'app.js'}]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Calendar" category="输入" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="日历工作台" data-monochrome>
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field"><div id="calendar" class="library-calendar" data-appearance="light"></div></div>
            </div>
            <CodePanel filename="calendar.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前日期、月份与参数" detail="月视图 · 连续弹簧" />
          </div>
          <SettingsPanel aria-label="日历参数">
            <section class="intro">
              <div class="eyebrow"><span>CALENDAR · 滑动日历</span><span class="tag">日期选择 · input</span></div>
              <div class="title-row"><h1>Calendar<span class="title-period">.</span></h1></div>
              <p class="intro-copy">把日子轻轻向前翻。<span>固定六周月视图，选中圆片平滑滑向下一天。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro" id="calendar-status" aria-live="polite">请选择日期</p>
            <div class="library-property" data-kind="text"><label class="library-property-label" for="value">选中日期</label><input id="value" type="date"></div>
            <div class="library-property" data-kind="text"><label class="library-property-label" for="month">显示月份</label><input id="month" type="month"></div>
            <div class="library-property" data-kind="text"><label class="library-property-label" for="minDate">最早日期</label><input id="minDate" type="date"></div>
            <div class="library-property" data-kind="text"><label class="library-property-label" for="maxDate">最晚日期</label><input id="maxDate" type="date"></div>
            <div class="select-control"><label for="locale">日期语言<select id="locale"><option value="en-US">English</option><option value="zh-CN">简体中文</option><option value="de-DE">Deutsch</option></select></label></div>
            <label class="check-control" for="showToday"><span>显示今天按钮</span><input id="showToday" type="checkbox" checked></label>
            <label class="check-control" for="blockWeekends"><span>禁用周末</span><input id="blockWeekends" type="checkbox"></label>
            <div class="text-control calendar-disabled-editor"><label for="disabledDates">指定禁用日期<textarea id="disabledDates" placeholder="2026-12-20, 2026-12-25" aria-describedby="disabled-help"></textarea></label><p id="disabled-help">用逗号或换行分隔 YYYY-MM-DD；无效草稿保留上次设置。</p></div>
            <div class="range-control"><label for="width">日期网格宽度<output id="width-output" for="width">328<span>px</span></output></label><input id="width" type="range" min="180" max="440" step="2" value="328"></div>
            <div class="range-control"><label for="duration">弹簧感知时长<output id="duration-output" for="duration">300<span>ms</span></output></label><input id="duration" type="range" min="100" max="900" step="10" value="300"></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="principles">
        <div class="section-heading"><h2>翻月，落定，选择<span>A date in view</span></h2></div>
        <div class="principle-grid">
          <article><div class="principle-top">01 / BROWSE</div><h3>连续翻月</h3><p>点击左右箭头浏览月份，标题沿相同方向交接。连续点击改变同一条月带的目标，不排队；六行网格始终保持相同高度。</p></article>
          <article><div class="principle-top">02 / SELECT</div><h3>圆片滑移</h3><p>点击可用日期，单个选中圆片沿直线滑动；数字随交接改变颜色。今天由数字下方的小点标记，浅色与深色均可操作。</p></article>
          <article><div class="principle-top">03 / NAVIGATE</div><h3>键盘直达</h3><p>方向键移动一天或一周，Home / End 到周首尾；PageUp / PageDown 翻月，按住 Shift 翻年；Enter 或空格选择。</p></article>
        </div>
      </section>
      <section class="integration-notes">
        <h2>使用与接入</h2>
        <p>用于常驻页面的单日选择。Vue 3 工作台挂载独立 HTML / CSS / JavaScript 运行时，无第三方运行依赖。星期从周日开始，固定六周；相邻月份日期可选择，但点击本身不翻月。默认选中本地今天后第三天，禁止今天以前的日期，并显示今天按钮。</p>
        <p>引入隔离样式及脚本，调用 <code>LibraryCalendar.mount(root, { value, month, onChange, onMonthChange })</code>。输入日期可用本地 Date 或 YYYY-MM-DD 字符串，回调返回本地 Date。value 始终受控，宿主在 onChange 内调用 <code>update({ value })</code> 确认；提供 month 时月份也受控，由 onMonthChange 内 update 确认。不提供 month 时内部管理月份。</p>
        <p>支持 minDate、maxDate、disabledDates（日期数组或函数）、blockWeekends、locale、showToday、width（网格宽度 px）和 duration（弹簧感知时长 ms）。最早日期不得晚于最晚日期；改变限制不擅自清除宿主选择。今天按钮始终返回本地当前月份，仅在今天可用时请求选择。日期在本地午夜及重新聚焦时更新。</p>
        <p>Tab 进入一个可用日，方向键跨月并跳过禁用日；没有可用日时网格本身可聚焦。支持鼠标与触屏轻触，触屏取消不选择；减少动态效果直接切换。无自动演示。提供 update、select、changeMonth、settle、getConfig、inspect、reset 和 destroy；移除时调用 destroy 清理事件、定时器、观察器和动画，重复挂载自动清理旧实例。</p>
        <p>文档与提示词同步当前选择、显示月份、参数及主题。离线代码内嵌 Inter、OFL 许可及公共箭头图标；可直接放入已有页面，多实例独立运行。重置恢复默认值并停稳，保留主题与代码页签。</p>
        <p hidden data-reference-source>依据 Arc UI Calendar 公开 registry TSX、CSS、motion tokens 和实时预览适配。当前源码使用固定六周与标题 12px 交叉滑移，优先于旧 Markdown 中的可变行高和字母滚动描述。https://uiarc.dev/components/calendar</p>
      </section>
    </main>
  </div>
</template>
