# Vue + Vite 迁移验证

验证日期：2026-11-30。

迁移覆盖两个索引入口和 23 个已登记工作台。19 个组件、4 个实验室项目保留原 HTML 地址；Vue 公共结构位于 `src/components/`，各页模板为项目内的 `Studio.vue`。

## 已执行

- `npm run check`：23 个项目、196 个页面及本地资源检查通过。
- `npm test`：109 项全部通过；测试先渲染实际 Vue 模板，继续验证原有参数、交付、独立实例及销毁行为。
- `node scripts/runtime.test.cjs`：直接入口的 6 项测试通过。
- 磁吸按钮、图标按钮、曲线填充按钮、Scrubber、方向感知选区、Orbit Gallery 的子项目 `check` 命令通过。
- `npm run build`：25 个 HTML 入口构建成功，根目录 `dist/` 约 45.5 MB。
- `node scripts/check.mjs http://127.0.0.1:8181/31Library/`：实际子路径资源检查通过。
- `npm run test:browser`：27 组检查通过，23 个工作台逐一验证直接打开、刷新、参数、预览/代码键盘切换、适用的主题及重置、代码和提示词复制、示例下载。两个索引均验证分类、搜索、筛选、详情返回与导航。共实际下载 23 个示例，无脚本错误和 HTTP 错误，见 `report.json`。
- 相同构建产物在 `/31Library/` 及 `/another-repository/` 下验证，无 SPA 回退；详情刷新和资源相对路径正常。
- Vite 开发服务抽查双索引、Magnetic Button、Fan Gallery、Connected Earth 及代码资源读取，无脚本错误。
- 未开启减少动态效果时，以真实浏览器指针验证磁吸弹簧和画廊封面的悬停、移出反馈。
- 查看桌面及 390px 窄屏索引和磁吸按钮截图，无横向溢出；查看地球、半调背景和画廊的真实预览截图，WebGL 画面可见。移动端为浏览器模拟尺寸。
- `git diff --check` 通过。

## 修复的边界情况

流体光效切到代码页签后，ResizeObserver 可能把画布改为零尺寸，原实现仍会调用 drawImage。现在隐藏时停止绘制，恢复预览后重新测量；用户主动开启的播放可恢复。已在运行时测试加入隐藏、更新、恢复场景，并通过全部工作台浏览器回归。

## 发布衔接

已准备 `.github/workflows/pages.yml`：master 推送时检查、测试、构建并发布，PR 只验证。未提交、推送或修改远程 Pages 设置，也未执行线上部署。

首次上线需先将仓库 Settings → Pages → Source 切换为 GitHub Actions，再推送迁移代码到 master；如果已先推送，可在切换后于 Actions 手动运行 Build and deploy Pages。在线部署成功后再核对现有公开网址。

站点和工作台使用 Vue，独立效果保持原有 Canvas/WebGL、GSAP 或 React 引擎及导出方式；修改 Vue 模板或效果 JS 会整页刷新以清理原生控制器，CSS 保留热更新。
