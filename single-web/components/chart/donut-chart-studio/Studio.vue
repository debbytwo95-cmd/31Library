<script setup>
import StudioToolbar from '../../../../src/components/StudioToolbar.vue';
import StageThemes from '../../../../src/components/StageThemes.vue';
import CodePanel from '../../../../src/components/CodePanel.vue';
import SettingsHeading from '../../../../src/components/SettingsHeading.vue';
import SettingsPanel from '../../../../src/components/SettingsPanel.vue';
import StudioBreadcrumbs from '../../../../src/components/StudioBreadcrumbs.vue';
import { useStudioRuntime } from '../../../../src/composables/useStudioRuntime.js';
useStudioRuntime([
  { "src":"effect.js" },
  { "src":"../../../../assets/studio-controls.js" },
  { "src":"../../../../assets/copy-springs.js" },
  { "src":"../../../../assets/delivery.js" },
  { "src":"app.js" }
]);
</script>

<template>
  <div class="main-shell">
    <header class="topbar"><StudioBreadcrumbs title="Donut Chart" category="图表" /></header>
    <main>
      <div class="studio-viewport">
        <section class="workspace" aria-label="环形图工作台">
          <div class="demo-column">
            <StudioToolbar />
            <div class="stage" id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" data-theme="light">
              <StageThemes />
              <div class="field">
                <div class="donut-demo">
                  <div class="donut-demo-header">
                    <div><h2 id="chart-title">Visits by source</h2><p id="period-description">Aug 23 – Sep 21, 2026</p></div>
                    <div class="donut-period" role="group" aria-label="数据周期"><button type="button" data-period="week" aria-pressed="false">Week</button><button type="button" data-period="month" aria-pressed="true">Month</button><button type="button" data-period="year" aria-pressed="false">Year</button></div>
                  </div>
                  <div id="donut-chart" class="library-donut-chart" data-appearance="light"></div>
                </div>
              </div>
            </div>
            <CodePanel filename="donut-chart.html" technology="HTML · CSS · JavaScript" note="组件代码同步当前数据、选择和参数" detail="角度弹簧 · 图例联动 · 中心滚动" />
          </div>
          <SettingsPanel aria-label="环形图参数">
            <section class="intro">
              <div class="eyebrow"><span>DONUT CHART · 环形图</span><span class="tag">数据交互 · hover / press</span></div>
              <div class="title-row"><h1>Donut Chart<span class="title-period">.</span></h1></div>
              <p class="intro-copy">份额之间，平滑流转。<span>切换数据，弧段重新分配；停留其上，在中心读出每一份。</span></p>
            </section>
            <SettingsHeading title="调试你的参数" />
            <p class="settings-intro">点击图例显示或隐藏，点击圆环固定份额。方向键浏览，Escape 清除固定。</p>
            <div class="text-control"><label for="label">图表名称<input id="label" type="text" maxlength="80" value="Visits by source"></label></div>
            <div class="text-control"><label for="unit">数值单位<input id="unit" type="text" maxlength="24" value="visits"></label></div>
            <div class="text-control"><label for="totalLabel">总计文案<input id="totalLabel" type="text" maxlength="24" value="Visits"></label></div>
            <div class="text-control donut-data-control"><label for="data">当前周期数据<textarea id="data" spellcheck="false" aria-describedby="data-help">search | Search | 16840
direct | Direct | 8120
newsletter | Newsletter | 5260
referrals | Referrals | 6430
social | Social | 2910
podcasts | Podcasts | 640
partners | Partners | 410</textarea></label><p id="data-help">每行「稳定标识 | 名称 | 数值 | 颜色」，颜色可留空。非正数不绘制；重复标识或无效数值保留上次预览。</p></div>
            <div class="range-control"><label for="size">圆环直径<output id="size-output" for="size">208<span>px</span></output></label><input id="size" type="range" min="160" max="320" step="4" value="208"></div>
            <div class="range-control"><label for="thickness">圆环厚度<output id="thickness-output" for="thickness">24<span>px</span></output></label><input id="thickness" type="range" min="8" max="56" step="1" value="24"></div>
            <div class="range-control"><label for="groupBelow">小份额归组阈值<output id="groupBelow-output" for="groupBelow">4<span>%</span></output></label><input id="groupBelow" type="range" min="0" max="20" step="1" value="4"></div>
            <div class="range-control"><label for="maxSegments">最多弧段<output id="maxSegments-output" for="maxSegments">6<span>段</span></output></label><input id="maxSegments" type="range" min="2" max="10" step="1" value="6"></div>
            <div class="range-control"><label for="duration">角度弹簧时长<output id="duration-output" for="duration">500<span>ms</span></output></label><input id="duration" type="range" min="150" max="1000" step="50" value="500"></div>
            <label class="check-control" for="legend"><span>显示图例</span><input id="legend" type="checkbox" checked></label>
            <div class="select-control"><label for="legendAction">图例点击行为</label><select id="legendAction"><option value="toggle">显示／隐藏</option><option value="select">固定份额</option></select></div>
          </SettingsPanel>
        </section>
      </div>
      <section class="integration-notes">
        <h2>原理与使用说明</h2>
        <p>圆环和图例同步显示每个类别的数值与占比。鼠标停留或键盘聚焦时，弧段外移 4px、略微加厚，其余弧段淡出，中心滚动到当前数值。点击圆环固定或取消份额，Escape 清除固定。图例默认显示或隐藏弧段，至少保留一段；切换为「固定份额」后，图例也可固定选择。触屏支持轻触，不模拟悬停，取消或窗口失焦时清除临时预览。</p>
        <p>Week／Month／Year 切换数据周期；每行编辑稳定标识、名称、数值及可选 CSS 颜色。稳定标识使不同周期的弧段保持颜色，角度弹簧从当前画面连续运动，中心与占比同步计数。非正数不绘制，至少两项小份额才归入 Other。图例随可用容器宽度在 460px 处切换横排和上下排列；圆环缩小适应容器。减少动态效果时直接显示最终状态；初始静止，不自动演示。</p>
        <p>引入 effect.css 与 effect.js，在容器上调用 LibraryDonutChart.mount(root, { data, label })。data 为 { key, label, value, color? } 数组；size 和 thickness 单位 px，groupBelow 为 0–1，maxSegments 为段数，duration 为 ms。activeKey／onActiveChange 与 hiddenKeys／onHiddenKeysChange 支持受控模式；不传时由实例管理，defaultActiveKey／defaultHiddenKeys 设置初值。formatValue 可自定义数值。实例提供 update、getConfig、inspect、reset、destroy；Vue onMounted 挂载，onBeforeUnmount 调用 destroy，清理监听器和帧循环。代码文档内嵌相同效果、Inter 400／600 及许可，可离线使用，多实例独立；不需要 React、Tailwind 或 Motion 依赖。</p>
        <p hidden data-reference-source>来源：用户提供的 Arc UI Donut Chart Markdown 与公开 registry（https://uiarc.dev/r/donut-chart.json）。圆角扇环几何和分组算法依据公开源码适配，弹簧使用相同物理系数；本项目按仓库规范不继承自动入场扫入。参考资料保存在 output/donut-chart/。</p>
      </section>
    </main>
  </div>
</template>
