# Segmented Control · 分段控件

输入分类；Vue 3 + Vite 工作台，独立原生 DOM / CSS / JavaScript 运行时，无新增依赖。

来源：https://uiarc.dev/components/segmented-control 与公开 registry、arc-motion-tokens。原始 TSX/CSS 与参数记录在 `output/segmented-control-reference.json`、`output/segmented-control-motion-reference.json`。已读取源码和真实预览：Project view，Review / Activity / Files，32px 选项高度、14px 外圆角、3px 轨道内边距、2px 间距；morph 300ms / bounce 0。字体改用仓库 Inter 600，默认灰阶按 DESIGN.md。没有自动演示。

## 接入

加载 effect.css 和 effect.js；`LibrarySegmentedControl.mount(root, {options, value, label, onValueChange})`。必须提供 onValueChange，宿主用 `update({value})` 确认；工作台与交付示例均提供独立实例宿主回调。options 为 2–5 个 `{value,label,accessory?}`，accessory 仅纯文本。

API：update(config)、select(value)、reset()（请求挂载初值）、settle()、getConfig()、inspect()、destroy()。onOptionIntent 与 segmented-control:intent 只通知意图；segmented-control:change 是选择请求。拒绝请求时当前值保持不变。重挂载清理旧实例，销毁前停稳并移除事件和 ResizeObserver。

鼠标点击、触屏轻触、方向键循环、Home/End、Enter/Space；只有选中项参与 Tab。悬停不选择。空间不足横向滚动并按溢出显示边缘渐隐。字体和容器重排即时定位；正常选择运行临界阻尼 x/width 弹簧，连续反转保留速度。减少动态效果直接落位。触屏取消不提交，失焦清除意图并停稳。

参数：fullWidth=false；width=360px（仅填满时生效，160–720）；height=32px（28–56）；padding=12px（8–28，380px以下最多10）；radius=14px（4–28）；duration=300ms（100–900）。重置保留主题与页签。预览、封面和文档共用运行时。代码文档内嵌 Inter 600 及 OFL 许可，当前选项、选择、主题和尺寸都随交付同步。

## 验证

构建并启动 `npm run preview` 后运行 `node scripts/segmented-control.browser.cjs`。Windows 文件附件粘贴：`node scripts/segmented-control-clipboard.browser.cjs`。报告与截图位于 `output/segmented-control/`。
