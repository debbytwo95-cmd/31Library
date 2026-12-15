# Calendar · 滑动日历

分类：输入 `input`。Vue 3 + Vite 工作台，独立 DOM / CSS / JavaScript 运行时，无额外依赖。封面、预览及交付使用同一 effect.js 与 effect.css。

参考：[Arc UI Calendar](https://uiarc.dev/components/calendar)，公开 registry https://uiarc.dev/r/calendar.json，及 arc-motion-tokens。原始资料保存在 `output/calendar/reference.json` 和 `motion-reference.json`。已打开真实预览并点击日期、翻月。

当前 registry 与附件 Markdown 不同：源码固定六周，标题使用方向 12px 交叉滑移（旧150ms、新200ms），不是字母滚动或可变行高。实现以当前源码为准。月带 smooth 300ms / bounce 0，选中盘 morph 300ms，出现 snappy 200ms；使用临界阻尼解析弹簧，并在重定向时保留速度。

主体颜色遵循仓库黑白组件规范。箭头使用公共 `assets/icons/chevron-down.svg` 旋转，未引入 lucide。独立交付内嵌同一图标及 Inter 字体、OFL 许可。

`LibraryCalendar.mount(root, options)`：value 始终受控，onChange(Date) 由宿主调用实例 update({value}) 确认。month 可受控，onMonthChange(Date) 由宿主 update({month}) 确认。不提供 month 时内部管理。所有日期支持本地 Date 或 YYYY-MM-DD。minDate 不得大于 maxDate。disabledDates 接受数组或函数；工作台导出数组。blockWeekends 是工作台提供的周末规则。width 是内容网格 px，卡片另加40px内边距与2px描边；duration 是弹簧感知时长 ms。

提供 update、select、changeMonth、settle、getConfig、inspect、reset、destroy；reset 回到挂载初值，不改变外部主题；destroy 清理事件、观察器、本地午夜定时器与动画。回调仅请求，不擅自选择。calendar:change 与 calendar:monthchange 事件携带 Date。导出 dateKey / startOfDay / addDays / addMonths / sameDay。

运行 `node scripts/calendar.browser.cjs` 验证双索引、正常动效中间状态、连续反向、受控确认／拒绝、键盘、限制、触屏、减少动态效果、交付、多实例与销毁。结果位于 `output/calendar/`。

Windows 原生附件复制另运行 `node scripts/calendar-clipboard.browser.cjs`。开发使用根目录 `npm run dev`，构建后使用 `npm run preview`，详情为 `http://127.0.0.1:8181/31Library/single-web/components/input/calendar-studio/index.html`。
