# Price Switch · 价格切换

「输入」分类的三态价格选择器，接入现有 Vue 3 + Vite 工作台，独立交互运行时使用原生 DOM、CSS 和 JavaScript，无额外依赖。

参考：[Framer Price Switch](https://framer.com/m/Price-Switch-Kcqii4.js@3X5t8yeU84KTXYN2YQfO)，公开入口导出 `JXyxAj447.js`，作者未确认。三个状态、默认文案、492×56px 尺寸、4px 间距、双层胶囊、配色和 400ms／0.2 弹簧参数来自该模块。原版使用 Framer Motion 布局动画；本项目以独立弹簧积分适配这些布局和文字变化，弹簧时序为近似适配，不宣称逐帧一致。

Free 默认静止。点击 Premium 选择 Annual，也可直接点击 Monthly／Annual。键盘方向键循环选择，Home／End 到首尾；Enter／空格激活聚焦的方案。触屏取消不提交，窗口失焦停稳；减少动态效果立即更新。封面仅在真实鼠标移入方案时预览选择，离开恢复 Free；独立交付只在用户操作或宿主调用 API 时变化。

`LibraryPriceSwitch.mount(root, config)` 返回 `select(value)`、`update(config)`、`reset()`、`settle()`、`inspect()`、`destroy()`；选择值为 `free`、`monthly`、`annual`。变化通过 `price-switch:change` 的 `{ value, index }` 和初始化 `onChange(value, index)` 回调传给宿主。`reset()` 只恢复 Free；工作台重置同时恢复默认参数。重复挂载先销毁旧实例。

预览、封面、代码文档共用 `effect.js`、`effect.css` 与默认配置。交付在读取资源前截取参数与主题，内嵌 Inter 字体和 OFL 许可，无外部资源，支持离线打开。工作台深浅主题切换演示背景，组件自身颜色由参数控制。窄容器中展开的周期字号从 18px 自适应缩至最低 12px；长文案单行省略，完整内容保留在可访问名称中。

构建并启动／复用 `npm run preview` 后验证：

```powershell
node scripts/price-switch.browser.cjs
node scripts/price-switch-clipboard.browser.cjs
```

报告与截图位于 `output/price-switch/`。覆盖双索引、分类搜索筛选、封面交互与回位、真实点击与弹簧过程、连续反转、结束／复位、键盘与触屏取消、减少动态效果、所有参数与主题交付、固定底栏、390px 布局、静态文档下载、Windows 原生文件粘贴、离线运行与双实例销毁。
