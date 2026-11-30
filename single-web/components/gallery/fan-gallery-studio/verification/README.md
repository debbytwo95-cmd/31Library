# Fan Gallery 验证记录

验证日期：2026-11-30。浏览器：本机 Edge Chromium，Playwright 真实浏览器输入；宽屏 1440 × 1050，小屏 390 × 844（触屏），减少动态效果 1200 × 900。人工检查 desktop.png、hover.png、mobile.png 的排版。

预览服务复用仓库现有 live-server，不停止或替换已有服务：

- `http://127.0.0.1:8181/31Library/index.html`
- `http://127.0.0.1:8181/31Library/single-web/components/index.html`
- `http://127.0.0.1:8181/31Library/single-web/components/gallery/fan-gallery-studio/index.html`

## 通过

- `node scripts/sync-catalog.mjs --check`：6 个分类、19 个组件目录。
- `node scripts/catalog-structure.test.mjs`：3 项。
- `node scripts/check.mjs`：23 个项目、164 个页面及资源。
- `node scripts/runtime.test.cjs`：6 项。
- `node scripts/check.mjs http://127.0.0.1:8181/31Library/`：23 个项目、164 个页面及资源，HTTP 子路径通过。
- `npm --prefix single-web/components/gallery/fan-gallery-studio run check`：TypeScript（包括 Example.tsx）与 JS 语法通过。
- `npm --prefix single-web/components/gallery/fan-gallery-studio run build`：React、ReactDOM 本地打包，JS/CSS 携带原许可。
- `node scripts/fan-gallery.test.cjs`：4 项，验证对称几何、两侧整体移动、全部旋转卡片避让及留白、窄屏拟合和弹簧收敛。
- `node scripts/prompt-copy.test.cjs`：5 项。
- `node scripts/design.test.cjs`：6 项。
- `node scripts/fan-gallery.browser.cjs`：14 个验证阶段全部通过，详细结果见 browser-report.json。

浏览器验证包含双入口搜索、画廊分类、hover 筛选、静止封面、真实悬停与离开、进入详情与返回后状态恢复、刷新和资源加载。详情验证五张图片、无标题、六种入场、固定槽位选择、键盘方向键及 Home/End/Escape、窗口失焦与 pointercancel、代码页签、深色主题、重置。

将参数调整为 cardWidth=210、spacing=0.95、tilt=28、lift=70、stackFrom=right、trigger=manual，验证屏幕代码、真实系统剪贴板、提示词与 ZIP 内 Example.tsx 同步。ZIP 内 index.html 在网络请求全部阻断时可播放，图片与 React 内嵌，手动触发配置带最小播放按钮。

将真实复制代码贴入带已有样式的页面，重复执行代码、挂载两个实例，分别更新、聚焦与销毁。销毁后 RAF、ResizeObserver、IntersectionObserver 及组件登记的 window/document 事件监听器全部清空；测试工具自身的命中监听器不计入组件资源。

通过真实滚轮验证 once=false 的出视口重置及重新入场、once=true 的保持终态；hover 触发仍可用。小屏无页面横向溢出，真实轻触前景卡片后保持选中、轻触外部清除。减少动态效果时入场直接终态，重播静止且聚焦即时响应。

主验证页面未产生组件脚本错误或 HTTP 4xx/5xx。记录到三次公共页面原生 ViewTransition 的 opt-in disabled 取消通知，现有公共淡入回退仍正常；这些通知在报告中单独记录。验证使用模拟触屏，未在实体手机上测试。截图写入仓库时关闭验证上下文的 live-server WebSocket，防止保存截图触发页面重载。

## 已有失败

`node scripts/delivery.test.cjs` 的地球源码包用例在第 19 行失败：其固定 HTML 截取标记匹配不到现有 earth-replica/dist/index.html。地球入口、其实现和此测试均未被本次修改；未扩大任务范围修复。

## 复核步骤

1. 从上述两个索引入口选择“画廊”，搜索 Fan Gallery，筛选 hover，经过封面后移出，点击标题进入详情，再通过面包屑返回。
2. 滚动使画廊进入视口；悬停卡片，Tab 聚焦后使用方向键、Home/End 和 Escape。切换各入场方式，点击参数区“重新入场”。
3. 按上面的参数组调整并切换深色主题，复制组件代码和提示词、下载源码包，检查参数与图片；重置后确认主题及页签保留、扇形静止。
4. 打开下载示例，点击手动播放按钮；将复制代码放入已有页面，创建两个实例，分别操作并调用 destroy。
