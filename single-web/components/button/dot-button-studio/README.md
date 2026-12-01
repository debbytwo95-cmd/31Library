# Dot Button · 圆点扩展按钮

分类：组件 / 按钮。参考：[Zelo Studio · Framer Dot Button](https://framer.com/m/Dot-Button-MC30l2.js@tYg8ONT5dYenbwZvkeZJ)。根据公开组件源码复刻结构、几何和过渡；未将 Framer 生成运行时引入仓库。原字体 Lato 700 按仓库规范替换为 Inter 600。

右侧 7px 圆点在真实悬停时扩展为整颗胶囊，文字反色、右移 5px；进入 400ms，退出 300ms，分别使用参考源码的两条贝塞尔曲线。无自动播放。键盘聚焦展开，Enter/空格原生激活；触屏按下展开，松开或取消复位。深色主题反转底色与圆点色。减少动态效果时取消过渡和文字位移。

通过仓库根目录 `npm run dev` 访问原路径。工作台可调文字、圆点直径、进出时长、浅深配色；重置保留主题与页签。复制代码、下载单文件 HTML、复制提示词均同步当前配置，下载内嵌 Inter 字体及许可，可离线打开。

接入：放置 `.library-dot-button` 按钮及 `.library-dot-label`、`.library-dot-fill` 两个子元素，加载一次 button.css、effect.js，再调用 `LibraryDotButton.mount(button, config)`。业务使用原生 click；实例提供 `update(config)`、`reset()`、`destroy()`，移除前调用 destroy。圆点为非图标动效几何，不依赖图标或图片。

验证：目录同步、目录结构测试、资源检查、运行时检查、`npm test`（120 项）、`npm run build` 和 `npm run test:browser` 均通过。构建后运行 `npm run preview`，再执行 `node scripts/dot-button.browser.cjs` 可复核此组件在 `/31Library/` 下的双索引筛选与封面跳转、400/300ms 进退几何、键盘激活、触屏松手与取消、六项参数三列布局、当前参数实际复制与下载、离线示例、双实例隔离和销毁。浏览器输入为 Edge/Playwright 自动化，触屏为浏览器触摸事件，未做实体手机测试。

专项报告与桌面、悬停、小屏截图位于仓库 `output/dot-button/`；全量浏览器报告位于 `output/vue-migration/report.json`，覆盖 `/31Library/` 与 `/another-repository/` 两种子路径。参数复核使用 Explore / 12px / 750ms / 550ms / #e6f0ff / #163254 / dark；三种交付使用同一快照，重置保留主题及代码页签。
