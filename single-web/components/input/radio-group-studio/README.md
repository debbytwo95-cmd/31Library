# Radio Group · 弹簧单选组

分类：组件 / 输入。入口 `index.html`，Vue 3 + Vite 工作台，独立 DOM/CSS 运行时，预览、封面和交付共用 `effect.js` / `effect.css`。

参考：[Arc UI Radio Group](https://uiarc.dev/components/radio-group)、[公开 registry](https://uiarc.dev/r/radio-group.json) 及其声明的 [motion tokens](https://uiarc.dev/r/arc-motion-tokens.json)。已读取 TSX、CSS 和 tokens，并实际点击公开预览核对 Review mode 的三行外观和选中框移动。未使用 React/Tailwind 运行环境；原效果的单个 highlight、原生 radio、圆点收放、尺寸观察和取消清理保留。morph 感知时长 300ms，snappy 200ms，bounce 0；按 Motion 的 visualDuration 频率公式实现临界阻尼解析积分。字体按仓库改为 Inter 400/600，标签 13px、描述 12px。无图片、图标或自动演示。

`LibraryRadioGroup.mount(root, config)` 接收 label、options（2–6 个唯一 value、label、可选 description）、value、可选 name；name 省略时生成实例独有的名称。尺寸参数均为 px；duration / dotDuration 是感知时长 ms，不代表硬截断时间。accent / darkAccent 为对应主题的选中色，disabled 控制禁用。原生 radio 保留方向键、Tab、空格、触屏和表单提交。描述自然换行，ResizeObserver 在几何变化时即时定位；初始化与参数编辑不演示动画。

默认内部维护选择。传入 `onValueChange(value)` 后为受控模式，宿主通过 `update({value})` 确认，可拒绝请求而维持原值。选择请求派发 `radio-group:change`，detail.value 为请求值。API：update、select、reset（挂载初值）、settle、getConfig、inspect、destroy。原生 form reset 同步恢复挂载初值；工作台的重置恢复整套默认配置、保留主题和页签。销毁停帧、移除监听、断开观察器并禁用旧 fieldset，重挂载先销毁旧实例。默认名称保证双实例独立；若显式使用相同 name，按浏览器原生分组规则处理，请在独立组间使用不同 name。

代码文档和提示词先截取当前选项、选择、参数和主题，再异步读取效果源码。代码文档内嵌同一份 Inter 及 OFL 许可，可直接离线运行，不含公共外框或封面跳转。Windows 本地复制 Markdown 文件，静态部署下载 Markdown。

封面、详情页和独立交付共用真实鼠标悬停切换：鼠标经过选项时，选中框与圆点按同一弹簧移动；仍支持点击、键盘及触屏轻触。仅封面在移出时复位，详情页保留当前选择及表单值。悬停遵循禁用和受控确认逻辑，合成事件与触屏经过不触发选择。

验证：构建并启动 `npm run preview`，执行 `node scripts/radio-group.browser.cjs`；Windows 附件粘贴执行 `node scripts/radio-group-clipboard.browser.cjs`。报告及正常动效、宽窄屏和双实例截图在 `output/radio-group/`。
