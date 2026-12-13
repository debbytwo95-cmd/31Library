# Combobox · 组合搜索框

输入分类，Vue 3 + Vite 工作台，共用原生 HTML/CSS/JavaScript 弹簧运行时。

参考：[uibrik Combobox](https://uibrik.com/components/combobox)（Pro）。源码未公开，依据公开实时预览的真实交互、DOM 结构与逐帧取样独立实现，非逐字复刻。取样结果：面板从 `translateY(-6px) scale(.97)` 透明弹出，关闭约 150ms 淡出至 `translateY(-4px) scale(.98)`；高亮块约 100ms 完成九成位移、无回弹；箭头弹簧旋转 180°；勾选为 pathLength 描边。本项目用阻尼比 `1-bounce`、角频率 `5.5/(阻尼比*时长秒)`、每帧四子步积分：面板 bounce .15 / .26s，高度 0 / .2s，高亮 0 / .14s，箭头 .15 / .24s。Geist 改用 Inter 400／600（仓库字体规范不加载 Medium）。未保留 React/Tailwind/Motion 参考环境。

默认：本地选项、单选 Next.js（多选为 React、TypeScript）、行内补全与新建开启、向下展开、宽度 320px、防抖 200ms。异步搜索为演示数据：空输入显示前 5 位建议，防抖后约 420ms 返回姓名或部门匹配；首次加载显示骨架，已有结果时保留并淡化，新请求中止旧请求。没有自动展开或闲置演示；封面由真实移入聚焦展开，真实点击选择，移出复位。

图标：`assets/icons/` 中的 `chevron-down.svg`、`check.svg`、`plus-03.svg`、`x-close.svg` 与 12 个品牌图标 `brand-react`、`brand-nextjs`、`brand-vue`、`brand-svelte`、`brand-angular`、`brand-typescript`、`brand-javascript`、`brand-python`、`brand-rust`、`brand-golang`、`brand-swift`、`brand-kotlin`（`.svg`）。运行时移除 SVG 内的 title，把描边与填充改为 currentColor 适配明暗，不改轮廓；品牌图标 16px 灰色置于选项左侧，关闭图标 12px 置于多选标签移除按钮内。品牌图标取自 Simple Icons 16.41.0（CC0-1.0，商标归各自所有者），`x-close.svg` 取自 Untitled UI Icons 0.0.23（MIT，Copyright (c) Untitled UI）。某个图标缺失时位置保持空白，保留可访问名称与点击区域；图标在 `app.js` 的 `iconFiles` 中登记后传入 `icons`。

接入：加载 effect.css、effect.js 后 `LibraryCombobox.mount(root, config)`；容器可设置 `data-appearance="dark"`。config：`source`（options/async）、`multiple`、`autocomplete`、`creatable`、`trigger`（是否显示右侧展开按钮，默认 true）、`side`（bottom/top，空间不足翻转）、`disabled`、`debounce`、`width`、`defaultValue`、`emptyText`、`icons`（SVG 文本），以及 `onChange(value)`、`onSearch(query, signal)`、`onCreate(query)`。实例：`update`、`open`、`close`、`setValue`、`getValue`、`reset`、`settle`、`inspect`、`getConfig`、`destroy`；事件 `combobox:change`、`combobox:open`、`combobox:close`。再次挂载会销毁旧实例；destroy 清理监听、请求、ResizeObserver、RAF 及节点。

键盘：↑↓ 移动，PageUp／PageDown 五项，Ctrl+Home／End 首末项，Tab 或 → 接受补全，Enter 选择，Escape 收起并恢复，多选空输入 Backspace 移除最后一项。减少动态效果时直接定位面板、高度、高亮与标签。代码文档内嵌 Inter 400／600 与 OFL 许可及所用图标，可离线运行；多实例独立，样式只作用于 `.library-combobox`。

验证：根目录标准检查，构建并启动 `npm run preview` 后运行 `node scripts/combobox.browser.cjs`；报告与截图在 output/combobox/。
