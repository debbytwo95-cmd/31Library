# Data Pixel Arc · 数据像素弧

背景分类组件。用户提供 Originkit Data Pixel Arc React / TypeScript 源码，未提供公开来源链接。工作台接入 Vue 3 + Vite，原片元着色器适配为独立原生 WebGL 运行时，不需要 React、Tailwind 或额外依赖。

附件最终默认构图为底部平直光带（center 100、drop 0、thickness 60、falloff 600），弧形预设为 40、90、35、250。封面、详情和交付统一默认深色背景（#030308）及原始荧光配色，不提供浅色模式切换；背景色仍可通过参数自定义。保留固定方格、留隙、透明度亮度混合与探针交互。时间波动仅在真实交互期间运行，移出时将当前波动混回时间为零的原始亮度场并停帧；没有自动演示。

`effect.js` 的 `mountDataPixelArc(root, config)` 同时用于封面、详情和导出。容器包含一个 canvas，可在任意已有页面放置多个实例。返回 `update`、`getConfig`、`reset`、`destroy`；重复挂载先销毁旧实例。`destroy` 清理事件、ResizeObserver、RAF、shader、program 和 buffer。没有 WebGL 时给出提示，支持上下文恢复。鼠标探针、触屏/笔接触移动与取消、按住 Enter/空格的中心探针均可用；减少动态效果时只有即时探针，没有连续绘制。

参数：density 为短边格数 24–260；dotSize 为填充百分比 20–100；speed 为速度百分比 0–100（100 对应着色器时间 2.4/s）；hover 为强度百分比 0–200（100 对应增量 0.45）。center 0–100、drop 0–300、thickness 2–120 均以高度百分比计；falloff 50–600 除以 100 为指数。background/baseColor/accentColor/highlight 为六位十六进制颜色。DPR 最高 2，探针半径为短边 28%，指数跟随速率为 9/s。

交付通过 `assets/delivery.js` 提供复制或下载代码文档、下载独立离线 HTML 和复制提示词。异步读取 CSS 前截取当前配置（含背景色），没有图片、字体或网络运行依赖。交付不含工作台与索引跳转逻辑。

本地 `npm run dev`；构建 `npm run build` 后启动 `npm run preview`，访问 `http://127.0.0.1:8181/31Library/single-web/components/background/data-pixel-arc-studio/index.html`。

专项浏览器回归：`node scripts/data-pixel-arc-browser.cjs`（可传其他预览 base URL），使用 Edge/Chromium 的正常动态效果模式验证双索引、封面跳转、真实 WebGL 像素变化、复位像素一致、停帧、键盘、减少动态效果、当前参数交付、离线 HTML、已有页面双实例、销毁及触屏。截图和报告输出到 `output/data-pixel-arc/`。全站检查按根目录 MAINTENANCE.md 运行。
