# Type Fighter · 飞入手写输入

分类：组件 / 输入。参考：[uibrik Type Fighter](https://uibrik.com/components/type-fighter)。

已观察公开演示的 Comet 字符从框外旋转飞入、落定，以及 Cursive 的 SVG 笔画逐段显现。Pro 源码不可见，本实现独立编写，手写字形近似重绘，不声称与原站逐笔相同。默认外观为 420×48px、12px 圆角、16px 内边距、Inter 400 16px/24px。没有自动输入或演示。

## 参数

| 参数 | 默认 | 单位 / 含义 |
| --- | --- | --- |
| mode | comet | comet / cursive |
| placeholder | Type something | 占位文字 |
| flyDuration | 0.3 | 秒，0.1–1.2 |
| sparkCount | 14 | 个，0–40 |
| penSpeed | 380 | px/s，80–1000 |
| width | 420 | px，180–720，受可用宽度约束 |
| label | Message | 输入框可访问名称 |
| disabled | false | 禁用输入 |
| defaultValue | 空字符串 | 初始化和 reset 恢复的文字 |

真实输入才播放动画。Comet 使用并发的逐字符飞行、模糊衰减、160ms 落点轻弹与 240–420ms 火花散开，中文与英文均有效；Cursive 按路径实际长度依次绘制拉丁大小写、数字及常用标点。未覆盖字形（包括中文与表情）保留原字、依次横向揭示，每字时长为 `max(160ms, 字宽 × 4 / penSpeed × 1000ms)`，不提供中文笔画模拟。

原生输入框承载键盘、选区、撤销、重做与粘贴；字素分段避免拆开表情。手写模式按实际可见宽度定位鼠标/触屏选区，键盘操作保留原生行为。IME 合成期间暂时显示拼音与候选，对整个合成事务记录真实 `compositionstart/input` 的来源，确认后按当前模式触发一次；兼容原生输入法将 `compositionend.isTrusted` 标为 false 的提交路径，不能仅凭结束事件跳过中文动画。中文词组、中英混输与原生粘贴均触发，取消不产生新字符，重置清除事务来源标记。长内容水平滚动；失焦、取消、隐藏、系统减少动态效果会完成当前动作并清除粒子，文本保留。

## 接入

引入 `effect.css` 与 `effect.js`，放置 `<div class="library-type-fighter" data-appearance="light"></div>`，调用 `LibraryTypeFighter.mount(root, config)`。Vue 中在 `onMounted` 挂载，在 `onBeforeUnmount` 调用实例 `destroy()`。无 React、Tailwind 或 Motion 依赖；需要支持 Intl.Segmenter、ResizeObserver 与 SVG 的现代浏览器。

`onChange(value)` 和 `type-fighter:change` 的 `detail.value` 提供文本；API 为 `update(patch)`、`setValue(text)`、`getValue()`、`getConfig()`、`reset()`、`settle()`、`inspect()`、`destroy()`。程序更新静态生效，不模拟输入；`update({value})` 可同步外部值。销毁会取消 RAF，释放监听、ResizeObserver、指针捕获及生成 DOM；重新挂载自动销毁旧实例。

工作台由 Vue 3 + Vite、公共 SettingsPanel 与 delivery.js 接入。封面、详情与导出共用运行时。代码文档在异步读取资源前截取当前配置、主题与内容，内嵌 Inter 400/600 字体及 OFL 许可，不需要网络资源；中文回退系统字体。静态初始内容不播放。Windows 本地复制 Markdown 文件附件，静态托管下载同一文档。

## 验证

构建并运行 `npm run preview` 后执行 `node scripts/type-fighter.browser.cjs`。结果写入 `output/type-fighter/`，包含双索引、真实动态帧、选区编辑、输入法事件、粘贴、主题/参数、代码文档、静态下载、离线双实例销毁及减少动态效果检查。另执行 `node scripts/type-fighter-ime.browser.cjs`，通过浏览器原生 IME 协议检查候选更新、中文确认、词组、混输、取消、两种模式中间帧及结束、去重与减少动态效果，不能以合成 DOM 事件代替此回归。Windows 原生附件检查执行 `node scripts/type-fighter-clipboard.browser.cjs`。
