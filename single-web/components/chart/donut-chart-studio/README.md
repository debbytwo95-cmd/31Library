# Donut Chart · 环形图

分类：组件 / 图表（chart），标识：donut-chart-studio。

Vue 3 + Vite 工作台使用独立 DOM / SVG 运行时。封面、详情和交付共用 effect.js / effect.css；无需新增依赖。默认静止，不继承参考的自动入场。

来源：用户提供的 Arc UI Donut Chart Markdown、https://uiarc.dev/components/donut-chart 和公开 registry https://uiarc.dev/r/donut-chart.json。原始资料见 output/donut-chart/reference.json；圆角扇环 sector、分组逻辑与弹簧物理参数依据公开源码适配。原参考 Motion 的角度弹簧适配为解析临界阻尼，omega = 2π / (visualDuration × 1.2)，数据500ms、lift200ms、计数400ms，连续打断保留速度。中心原参考为0.45em淡入淡出，本运行时使用同一位移的连续弹簧。非自动扫入；仅真实输入或显式 API 更新触发。

## 接入

引入 effect.css 和 effect.js 后调用 `LibraryDonutChart.mount(root, { data, label })`，容器可设置 `data-appearance="dark"`。返回 update/getConfig/inspect/reset/destroy。Vue onMounted 挂载，onBeforeUnmount 销毁；多实例状态独立。

data: `{key,label,value,color?}[]`；key 保持稳定，非正数忽略。size/thickness 为 px，duration 为 ms，groupBelow 为0–1，maxSegments 为段数。默认 size208、thickness24、duration500、groupBelow0.04、maxSegments6。label、unit、totalLabel、otherLabel、emptyLabel 设置文字；formatValue 自定义格式。legend 开关图例，legendAction 为 toggle/select。

activeKey/onActiveChange、hiddenKeys/onHiddenKeysChange 支持受控模式，由父级调用 update 确认；defaultActiveKey/defaultHiddenKeys 管理非受控初态。`donut:active-change` / `donut:hidden-change` 事件提供 detail。getConfig 快照含当前选择与隐藏状态。reset 清临时交互并恢复初始状态，destroy 取消帧循环和全部监听器。

图例点击显示隐藏（至少留一段），或切换 select 固定份额。环面点击固定。方向键循环，Home/End 首尾，Enter/Space 激活，Escape 清固定。隐藏图例后环面为键盘路径。触屏轻触不模拟悬停。减少动态效果直接落定，失焦与取消清临时状态。

## 交付与检查

通过 assets/delivery.js 复制/下载当前状态 Markdown 文档及复制提示词。导出包含隔离组件、Inter400/600及OFL许可，不含工作台外框，可离线运行。图表本身不需要图片或图标。

专项：`node scripts/donut-chart.browser.cjs`，构建并复用 npm run preview 后执行。报告与截图位于 output/donut-chart/。正常动效覆盖中间帧、落定、反向、图例、周期、键盘、触屏、参数与交付；双索引、子路径、离线双实例与销毁、减少动态效果另验证。
