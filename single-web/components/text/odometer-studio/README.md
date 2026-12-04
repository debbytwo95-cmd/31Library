# Odometer · 里程表数字

分类：文字。参考：用户提供的 DesignBookmark Odometer 完整 HTML 源码（https://designbookmark.com/motion/odometer）。

保留独立数字弹簧、浅鼓面投影、按速度变化的纵向模糊、向左错峰进位、宽度弹簧。按仓库规范取消参考自动增长，以点击、Enter、空格或轻触触发；默认字号按文字分类统一为 32px。

Vue 3 + Vite 工作台加载独立 DOM 运行时，无新增依赖。封面、预览与三种交付共用 effect.js、odometer.css 和默认参数；离线 HTML 内嵌 Inter Semibold 及 OFL 许可。

复用：放置 `.library-odometer` 容器，加载样式与 effect.js，调用 `LibraryOdometer.mount(root, config)`。返回 set(value, instant=false)、next、update、reset、finish、destroy 和 value。set 支持 0–999999；next 超限回到 startValue。update 静止恢复初始值。移除实例前 destroy。

在根目录运行 `npm run dev`，访问当前项目的 index.html。构建后用 `npm run preview` 检查 `/31Library/` 子路径。专项浏览器检查：`node scripts/odometer-browser.cjs`，报告与截图位于 `output/odometer/`。
