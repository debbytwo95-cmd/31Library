# 使用介绍

线上预览地址：https://debbytwo95-cmd.github.io/31Library/

## 本地预览

需要 Node.js 22.12+（推荐 22 LTS 或 24 LTS）。在仓库根目录执行：

```powershell
npm ci
npm run dev
```

开发地址为 `http://127.0.0.1:8080/`，详情仍按原仓库路径访问。工作台需要 Vite 编译 Vue，不能通过直接双击或普通静态服务预览源码。

本机已将 `live-server` 命令入口连接到 `scripts/live-server.cjs`，重启后在 CMD 或 PowerShell 中均可使用，不依赖 PowerShell 配置。进入 `G:\31Library` 或其子目录，输入 `live-server` 即可启动 Vite 并打开页面；服务已运行时直接打开页面。`live-server --no-browser` 只启动或检查服务。其他目录仍调用原版 live-server。其他电脑或重新安装全局 live-server 后，可运行 `node scripts/install-live-server.cjs` 安装此快捷入口（会备份原入口），或使用 `npm run dev`。

生产预览先运行 `npm run build`，再运行 `npm run preview`，访问 `http://127.0.0.1:8181/31Library/`。构建目录为根目录 `dist/`；地球原有的 `single-web/motion-lab/earth-replica/dist/` 是效果源资源，二者不同。

## Vue 制作结构

- `src/SiteApp.vue` 统一组合导航、当前页面及页脚；两个索引入口共用 `src/pages/CatalogPage.vue`，搜索、分类、筛选和封面列表由 Vue 管理。
- 各项目的 `Studio.vue` 维护工作台模板，`index.html` 保留原网址、页面元信息和样式入口。Vite 根据目录登记自动发现全部多页面入口，无需 SPA 路由或服务器回退。
- `src/components/` 共用导航、页脚、图标、面包屑、预览工具栏、主题按钮、代码面板、参数标题、下载说明及交互封面。只有结构相同的部分抽离，特有参数、说明和重播等操作通过页面及插槽保留；不把不同效果的参数强行归为同一大组件。
- `src/composables/useStudioRuntime.js` 按 Vue 挂载时序接入独立效果和交付脚本。效果引擎保持原实现：原生 Canvas/WebGL、GSAP，以及 Fan Gallery / Depth Field 已有的 React 引擎均保留，导出格式和实际依赖不变；Vue 用于资源库界面与工作台制作。
- `assets/` 的设计 token、公共样式、参数控件和交付工具继续共用。构建会保留效果源码、图片、字体及许可证的原路径，支持在线读取与离线打包。公共图片和图标不另存副本。

效果控制器会直接管理预览 DOM，因此修改 Vue 模板或效果 JavaScript 时，Vite 自动整页刷新以清理旧事件、观察器和 WebGL 上下文；CSS 保留热更新。

## GitHub Pages 发布

继续以 `master` 为源码分支，现有地址保持不变。`.github/workflows/pages.yml` 在推送 `master` 时安装锁定依赖、执行检查和测试、构建，再发布 `dist/`；拉取请求只验证，不部署。

首次发布前，在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**，然后提交并推送迁移代码到 `master`。无需手动建立工作流，仓库已提供；如果已经先推送，切换后可在 Actions 手动运行 `Build and deploy Pages`。先切换设置再推送，可避免旧的分支流程直接发布未构建的 Vue 源码。

构建使用相对资源路径，详情入口保持真实 HTML 文件，兼容 `/31Library/` 等仓库子路径，直接打开或刷新详情不需要服务器路由支持。只有构建后的 `dist/` 用于静态托管。

## 当前交付

- 已收录项目提供代码文档、下载示例和复制提示词，同步当前参数。Windows 本地运行时点击“复制代码文档”，即可在支持文件粘贴的客户端按 Ctrl+V 添加 `.md` 附件，无需手动下载或拖拽；在线静态网页保留“下载代码文档”。有外部依赖的组件需一并提供示例源码包。
- 按钮与流体光效下载为单文件 HTML；地球下载为包含 Three.js、地图、字体、许可和本地服务脚本的 ZIP 源码包。
- Curve Fill Button 保留 Annnimate 的方向感知曲线填充，默认 500ms / power3.out，工作台遵循 31Library 视觉规范。
- 按钮、光效与地球的预览和交付共用交互实现。组件代码限定自身容器，支持多个独立实例；移除前调用 `root.libraryComponent.destroy()`。
- 索引登记集中在 `assets/catalog-data.js`，封面继续使用详情页中的真实组件。
- ASCII Field 提供字符光场、透镜拖尾和点击涟漪，支持三种形态、多色色板与背景色；按用户保存的默认参数开启漂移，封面仍由真实指针唤起，使用 Canvas 2D，无第三方依赖。

## 检查与维护

复刻新效果时使用[效果复刻指令模板](./REPLICATION.md)，附上参考内容即可；模板包含分类入库、索引同步和链接验证的完整要求。

运行 `npm run check` 检查登记、Vue 引用和本地资源，`npm test` 编译真实 Vue 模板并执行现有交互、参数交付、清理和 ZIP 测试，`npm run build` 验证生产构建。构建后运行 `npm run test:browser`，用 Edge（Windows）或 Playwright Chromium 检查全部工作台的复制下载、双索引、刷新、响应式布局及两个仓库子路径，截图与报告保存在 `output/vue-migration/`。子路径访问检查见 [维护清单](./MAINTENANCE.md#发布前检查)。

组件按分类文件夹组织：当前有 button（按钮）、background（背景）、gallery（画廊）、slider（滑块）、tabs（标签页）、text（文字）。新增分类时新建目录，登记项目后运行 `node scripts/sync-catalog.mjs`；构建与检查会验证登记是否同步。

新增、修改、改名和删除步骤见 [维护清单](./MAINTENANCE.md)。这些检查不能代替浏览器中的视觉、触屏和 WebGL 验证。

## 项目规范

网站基础与语义 token 统一维护在 `assets/tokens.css`，公共控件样式在 `assets/ui.css`；组件自身的配色、尺寸与动效参数独立管理。`node scripts/design.test.cjs` 检查公共 token 引用、状态色对比度、页面动效时长及组件变量隔离。

- [网站规范](./STANDARDS.md)：八类规范总览，含内容分类、交互、代码交付、提示词及新增维护流程。
- [设计规范](./DESIGN.md)：公共视觉、字体、颜色、导航、瀑布流封面、标签和详情页布局。
- [命名规范](./NAMING.md)：展示名称、项目标识、目录、变体与资源命名，以及改名流程。
- [仓库贡献指南](./AGENTS.md)：开发命令、代码风格、验证要求与交互规则。
