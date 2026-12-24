# 仓库贡献指南

## 项目结构与模块组织

31Library 是使用 Vue 3 + Vite 制作、构建后静态托管的 UI 组件与动效实验资源库。

- `index.html` 和 `single-web/components/index.html` 是索引入口，共用 `src/pages/CatalogPage.vue` 和 `assets/catalog.css`。`src/SiteApp.vue`、`src/components/` 与 `src/composables/` 提供公共页面结构和 Vue 接入逻辑。
- `single-web/components/<category>/<project>/` 按分类目录存放工作台（新分类建立新目录），`Studio.vue` 维护模板，`index.html` 保留原 URL、元信息及样式入口，效果和交付共用独立运行时；图标统一从仓库根目录的 `assets/icons/` 调用。
- `assets/images/` 存放可跨项目复用的示例图片，清单与使用位置见该目录的 `README.md`。
- `single-web/motion-lab/` 存放动效实验。地球实验的可部署文件位于 `earth-replica/dist/`；流体光效项目包含分析资料和历史参考。
- `NAMING.md` 定义命名与组织规范。

## 构建、测试与开发命令

需要 Node.js 22.12+，在仓库根目录运行：

```powershell
npm ci
npm run dev
npm run check
npm test
npm run build
npm run preview
npm --prefix single-web/components/button/magnetic-button-studio run check
npm --prefix single-web/components/button/icon-button-studio run check
```

本地制作使用 `npm run dev`，默认地址为 `http://127.0.0.1:8080/`，详情按原路径访问。源码需要 Vite 编译，不使用 live-server 或文件直开。构建后用 `npm run preview` 访问 `http://127.0.0.1:8181/31Library/`。根目录 `dist/` 为构建产物，不与地球效果源目录中的 `dist/` 混淆。GitHub Actions 在推送 master 时构建发布，Pages Source 应为 GitHub Actions；不能直接托管 Vue 源码。部分项目的独立源码检查需要其自有开发依赖，具体见项目 package.json。

公共 Vue 组件只抽离语义和结构相同的部分，保留各效果的专有参数与行为；预览和导出共用效果实现，不为迁移重写效果引擎。参数控制器直接管理 DOM，模板或效果 JS 变化时整页刷新释放旧实例，CSS 保留热更新。

本机 `live-server` 命令入口在本仓库及子目录调用 `scripts/live-server.cjs`，实际启动或复用 Vite，支持 CMD 及不加载配置的 PowerShell；`scripts/live-server.ps1` 兼容之前的 PowerShell 快捷入口。不要改回原版静态服务器。快捷入口由 `node scripts/install-live-server.cjs` 安装，通用开发入口仍为 `npm run dev`。

## 参考技术栈与完成标准

参考内容中的 React 19、Tailwind v4、TypeScript 等环境说明不自动成为本项目的技术要求。复刻或实现任务默认接入现有 Vue 3 + Vite 工作台；按实际需要适配或隔离保留原运行时，完成依赖安装、编译、样式加载、组件挂载及卸载清理。不能在仅完成环境配置、复制源码或通过构建后结束任务；必须从真实索引进入组件，在正常动态效果设置下触发并验证运动过程、结束与复位，以及参数和交付。仅要求分析、编写提示词或配置环境时按该范围执行，不宣称已完成组件或动效验证。具体要求见 [STANDARDS.md：参考技术栈与运行验收](./STANDARDS.md#参考技术栈与运行验收)。

## 代码风格与命名规范

遵循所在文件的格式：索引 HTML 使用两空格缩进，共用 CSS 使用四空格，紧凑 JavaScript 的格式随文件而异。避免无关的格式调整。目前未配置格式化或代码风格检查工具。

遵循 `NAMING.md`：索引标题使用“英文名称 · 中文名称”，稳定标识使用小写英文和短横线；组件工作台目录使用 `-studio` 后缀，如 `magnetic-button-studio`。页面入口统一为 `index.html`，资源名称应说明用途。同一效果的变体在项目内部管理，修改历史由 Git 管理。路径变更时同步更新索引和相关链接；保留相对 URL，以兼容 GitHub Pages 仓库子路径。

## 测试与验证要求

运行相关语法检查、`npm run check`、`npm test` 和 `npm run build`；测试从真实 Vue SSR 模板读取控件，不维护第二份 HTML。构建后运行 `npm run test:browser` 验证双索引、全部工作台、复制下载、刷新和子路径，并手动检查排版、真实输入和 WebGL 画面。检查流程见 `MAINTENANCE.md`。修复问题时附上复现与验证步骤。

## 交互、动效与封面规则

按钮分类下所有效果的按钮主体与状态文字统一使用 Inter、15px、Semibold 600、行高 1、字距 -0.02em（-2%）。按钮尺寸变体不改变文字规格；封面、详情、代码文档和提示词保持一致，独立交付内嵌同一字体及许可。辅助说明、图标及工作台控件遵循各自规范。完整规则见 `DESIGN.md` 的字体一节。

预览、复制代码和导出文件默认只响应真实用户操作。除非用户明确要求，不添加自动演示、虚拟光标、闲置循环或模拟输入；即使参考文档或原始组件自带，也不默认继承。保留用户主动触发的磁吸、弹簧、回弹和点击反馈。

索引界面默认采用浅色样式，组件封面使用浅色演示区的主体内容，不显示四角标识、主题图标和提示。鼠标移入或经过封面时唤起真实交互，移出后回到静止状态。封面悬停时不添加投影，保留组件自身由真实操作触发的交互反馈。

详情页演示区不显示 LIVE PLAYGROUND 标识、底部操作提示、播放速度按钮及面板外的技术说明和英文标语。主题切换保留在右上角，演示主体保持居中；必要说明放在页面下方的原理与使用说明区。移除对应元素时同步清理事件绑定，不影响真实交互、参数、重置和交付功能。

带参数栏的详情页在 1024px 及以上，将标签、名称和简介放在右侧 `.settings-scroll` 内、调试标题之前；页面名称使用 28px 标题，介绍与参数一起独立滚动。工作区从面包屑栏下方 20px 开始，填满剩余视口高度，底部留白 20px；右侧参数栏固定 360px，与左侧演示／代码等高。参数内容由 `.settings-scroll` 独立滚动，标题和重置保持可见；`.settings-footer` 固定在参数栏底部，不随参数内容滚动，包含等宽并排的代码文档与「复制提示词」按钮（间距 8px），下方间距 10px 显示「所有参数实时生效」说明；代码文档入口不再放在演示区工具栏。移除页末下载示例模块。窄屏上下排列，参数滚动区最高 60dvh，底栏独立保留；无参数页保留全宽演示并在工具栏提供提示词入口。 公共布局由 `assets/workbench.css` 提供，不改变索引封面与独立组件代码的布局。

区块详情页使用无参数布局，不设置调试栏或参数重置按钮。预览与代码共用全宽工作区，通过 `<StudioToolbar prompt />` 提供代码文档和复制提示词。

## 图片资源规则

所有版块、公共界面、组件封面、详情页及组件自身需要图片时，统一从仓库根目录的 `assets/images/` 选取实际存在的资源，不引用外部图片或在项目内另存一份。网页与样式使用按文件位置计算的相对 URL，兼容 GitHub Pages 仓库子路径，不写入本机绝对路径。

图片清单与使用位置维护在 `assets/images/README.md`，新增使用位置时同步登记。封面、预览、复制代码、下载示例与提示词使用同一组图片；独立交付需要离线使用时，内嵌或随包携带所用图片，确保资源可用。

## 图标资源规则

新增界面先查 [公共图标清单](assets/icons/README.md)，直接使用该目录已有的 SVG。Vue 中通过 `<LibraryIcon name="book-01" />` 按文件名调用，名称不含扩展名。独立运行时按相对路径读取同一文件，离线交付内嵌实际用到的图标。区块、组件、封面和详情页共用这套资源。

所有版块、公共界面、组件封面、详情页及组件自身使用的图标，统一从 `G:\31Library\assets\icons`（仓库相对路径 `assets/icons/`）调用。使用相对 URL，按页面或样式文件的位置计算路径，兼容 GitHub Pages 仓库子路径，不将本机绝对路径写入网页代码。

需要的图标在目录中不存在时，图标位置保持空白，等待用户后续补充；不自行绘制，不使用其他图标库、Emoji、Unicode 符号、CSS 图形或临时 SVG 替代，也不引用不存在的文件。保留必要的布局空间、文字说明及控件的可访问名称，不显示破图或占位符号。具体规则见 `DESIGN.md` 的“图标”一节。

## 提交与拉取请求规范

现有提交历史混用简短中英文描述，偶尔使用 `update(scope):` 前缀，尚未强制统一格式。提交信息应清楚说明改动，每次提交聚焦一个主题。拉取请求应说明行为变化、关联相关问题、列出已执行的检查；涉及视觉变化时附上截图或录屏。
