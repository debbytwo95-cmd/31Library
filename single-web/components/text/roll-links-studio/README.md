# Roll Links · 滚动链接

文字分类，标识 `roll-links-studio`。参考为用户提供的 [DesignBookmark Roll Links](https://designbookmark.com/motion/roll-links) 单文件源码。

四行菜单保留 Work / Studio / Journal / Contact、双层字鼓、逐字弹簧及编号。按仓库规范采用 32px 默认字号、浅色封面、真实操作触发，移除原参考的闲置自动轮播。Vue 3 + Vite 挂载工作台，独立原生 DOM 运行时负责预览、封面与交付，无新增依赖。

默认参数：字号 32px，逐字错峰 30ms，单位质量弹簧刚度 380 s⁻²、阻尼 24 s⁻¹，行距 2px，非当前行不透明度 0.48。菜单可编辑为最多 12 行、每行 40 个字符；窄容器缩小字号。

鼠标悬停、Tab 聚焦触发上滚，离开后回滚。点击、Enter、空格重新播放；触屏轻触播放一次后回滚。取消、窗口失焦及页面隐藏立即复位。减少动态效果直接更新状态。停稳后无动画帧，无自动演示。

复制或下载代码文档、下载单文件 HTML、复制提示词同步当前参数与主题；HTML 内嵌 Inter Semibold 及 OFL 许可，可直接离线打开。

接入时放置 `.library-roll-links` 容器，引入一次 `roll-links.css`、`effect.js`，调用 `LibraryRollLinks.mount(root, config)`。实例提供 `update(config)`、`reset()`、`inspect()`、`destroy()`；重复挂载会先销毁旧实例。移除实例前调用 `destroy()` 清理事件、ResizeObserver 与动画帧。按钮激活派发 `roll-links:activate`，`detail` 含 `index`、`word`，导航目的地由宿主绑定。支持多个独立实例。

专项验证：构建并启动 `npm run preview` 后运行 `node scripts/roll-links.browser.cjs`。报告与截图位于 `output/roll-links/`。
