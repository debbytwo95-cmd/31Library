# Depth Field 验证记录

2026-11-30，Windows / 本地 Edge 无头浏览器，宽屏 1440×1050，小屏 390×844。

## 安装与来源

使用用户指定的 `npx shadcn@latest add https://reactdrops.dev/r/depth-field.json` 安装 ReactDrops 1.4.19 四个文件。CLI 去掉了上游许可头，随后恢复；已将全部四文件与上游内容逐一比对一致。原始几何构造、时钟、渲染器、CSS 均未改动；上游版本、命令和 SHA-256 见 ../upstream.json。

## 通过的脚本

- `node scripts/sync-catalog.mjs --check`：6 个分类、18 个组件，退出 0。
- `node scripts/catalog-structure.test.mjs`：3 项通过，退出 0。
- `node scripts/check.mjs`：22 个项目、159 个页面及本地资源，退出 0。
- `node scripts/runtime.test.cjs`：6 项通过，退出 0。
- `npm --prefix single-web/components/gallery/depth-field-studio run check`：TypeScript 与 app/build 语法检查通过，退出 0。
- `node scripts/depth-field.test.cjs`：4 项通过；验证空场、独立缓存、均衡间隔、宽窄屏圆周半径、前景增长与不透明、滚动脉冲跨帧率一致、自然比例盒与逐帧仅写 transform/opacity。
- `node scripts/prompt-copy.test.cjs`：5 项通过。
- `node scripts/design.test.cjs`：6 项通过。
- `node scripts/check.mjs http://127.0.0.1:8181/31Library/`：159 个页面及资源 HTTP 检查通过，退出 0。

## 实际浏览器验证

运行 `node scripts/depth-field.browser.cjs`，退出 0；详情见 browser-report.json。

- 分别从 `/31Library/index.html` 与 `/31Library/single-web/components/index.html` 选择画廊、搜索 Depth Field、筛选 scroll；两个入口均实际点击进入详情（分别点击信息区与封面按钮），返回恢复筛选。
- 封面初始静止、真实悬停开始、移出静止；详情默认连续穿行。36 张图片解码，图片盒保持自然比例。截图 desktop.png、mobile.png 已目视检查。
- 真实页面滚动、暂停、重新入场；页签方向键/Home、按钮 Enter/空格；参数、主题及重置（保留主题/页签并暂停）。
- 调为 count=24、imageSize=5.4、顺时针、深色与不同标题；验证代码、实际剪贴板、提示词及实际下载 ZIP 同步。Windows 剪贴板 CRLF 已归一后比较。
- 源码包包含原组件、当前 Example.tsx、构建源码、React/ReactDOM/ReactDrops 许可；下载 HTML 的内嵌图片、字体与 React 在无外部资源页面运行成功。
- 阻塞图片请求时文字立即可见、图场未就绪且透明；解码完成后重新入场保持空场，按设置延迟后逐张浮现。
- 将真实复制代码放进带已有按钮的页面，重复执行整段脚本，再挂载两个实例；独立修改与销毁，原按钮样式不变。销毁后待执行 RAF、ResizeObserver、IntersectionObserver、document scroll/visibility 监听计数均为 0。
- 390px 触屏视口无横向溢出，链接与参数按钮可轻触。prefers-reduced-motion 静止，滚动不推动。
- 刷新与所有本次导航未发生资源 404/5xx 或组件错误。Edge 在原生跨页过渡时发出的 `ViewTransition opt-in disabled` 取消提示单独保留在报告，不作为组件错误隐藏。

## 既有失败与环境说明

额外运行的 `node scripts/delivery.test.cjs` 失败于第 19 行：Earth 测试使用旧 HTML 结构字符串定位，`begin > 0 && end > begin` 断言失败。本次未改 Earth 页面、globe.js 或该测试，不扩展修复范围。

应用内浏览器、普通终端与 Node REPL 在启动时返回 `setup refresh had errors`，因此使用已获自动审批的本机终端执行安装/检查，以及本地 Edge + Playwright 验证。未提交、推送或发布。

ReactDrops 许可第 3 节限制可复用组件/源码包再分发；交付保留许可，正式对外分发前需相应授权。
## 最新调整：去掉中央文字

按后续要求将默认配置改为 `showText=false`，预览与封面不再渲染中央标题、副标题和两个按钮；重置、复制代码、下载示例和提示词同步该配置。原组件保留可选文字能力及原始渲染逻辑。

重新执行构建、TypeScript/语法检查、四项仓库必跑检查、深度渲染测试、子路径 HTTP 检查和完整 Edge 浏览器检查，均通过。最新 desktop.png、mobile.png 与 browser-report.json 对应无中央文字版本；前文标题/按钮相关描述记录首次接入时状态，以本段与最新报告为准。
