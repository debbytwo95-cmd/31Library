# Slide Counter · 幻灯计数器

分类：组件 / 滑块；标识：`slide-counter-studio`。

参考：[Construct Design Slide counter](https://www.tobiadonadon.com/projects/construct/design?kind=component&block=slide-counter)。2026-12-15 操作公开预览，确认拖动、循环方向键、圆形前后按钮、Home/End、5/9/12 页切换、双位数字列与两边弹簧。完整 React 源码需要付费，未获取。实现依据公开预览、可见样式及 Code 页公开的弹簧与数字曲线片段，不声称逐行还原源码。

沿用 Vue 3 + Vite 与公共工作台，独立 DOM/WAAPI/rAF 效果，无新增依赖。参考红色展示背景改为仓库浅色默认与可切换深色；数字按仓库规范采用 Inter400。保留前沿420、后沿150、阻尼比0.72、620ms数字滚动与70ms十位延迟。不继承自动演示。箭头来自 `assets/icons/chevron-down.svg`，不使用外部图片。

`LibrarySlideCounter.mount(root, {total:9, initial:2, width:460, speed:1, tone:'auto', chevronIcon})` 返回 `go(page,{animate:true})`、`update(patch)`、`reset(patch?)`、`settle()`、`getConfig()`、`getState()`、`destroy()`。`go` 限制范围，按钮和方向键循环；`update` 不播放动画，包含 initial 时静态定位到该页，否则保留当前页（限制在新总数内）。`reset` 恢复配置初始页；工作台重置恢复所有默认参数，保留主题、页签。`onChange({value,total})` 与 `slide-counter:change` 仅在选择变化时发出，宿主可据此驱动真实内容；组件自身不带图片轮播。

实例持有自己的事件、指针捕获、数字动画和弹簧状态。取消、失焦、隐藏、Escape 清理临时状态并保留选中页。减少动态效果静态更新。销毁清理全部资源，重复挂载先销毁。宿主移除前调用 `destroy`，Vue 中使用 `onBeforeUnmount`。

代码文档与提示词截取当前页码、参数及主题；独立代码内嵌字体、OFL 许可和公共箭头，可离线运行。实时预览、索引封面和交付共用 effect.js/effect.css。封面仅随真实指针经过选页，移出静态复位，封面行为不进入独立交付。

验证：`node scripts/slide-counter.browser.cjs`；Windows 原生文件附件：`node scripts/slide-counter-clipboard.browser.cjs`。报告与截图见 `output/slide-counter/`。

2026-12-15 验证通过：目录同步、结构测试、`npm run check`（68 项目、446 个页面和资源）、`npm test`（159 项）、`npm run build`、`npm run test:browser`、预览 HTTP 子路径检查、正常动效专项及 Windows 文件附件专项。正常动效实测双边拉长、轻微超调、连续反向及完全落定，09→10 两位动画与 70ms 错峰；两索引分类/搜索/drag 筛选、封面真实经过和复位、详情返回与刷新、桌面/390px 布局、固定底栏、参数主题重置、当前状态交付、静态下载、离线运行、已有页面双实例和动画中销毁重挂载、真实触屏拖动/取消与减少动态效果均通过。控制台与资源错误为零。黑白配色专项额外通过浅深色、悬停/焦点、独立代码、重置与封面共 10 个渲染状态。无提交或发布。
