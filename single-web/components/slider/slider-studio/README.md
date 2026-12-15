# Slider · 惯性滑块

分类：组件 / 滑块。Vue 3 + Vite 工作台，预览、封面和交付共用独立 `effect.js` / `effect.css`，无新增依赖。

参考：[Arc UI Slider](https://uiarc.dev/components/slider)、[公开 registry](https://uiarc.dev/r/slider.json) 和 [motion tokens](https://uiarc.dev/r/arc-motion-tokens.json)。已读取 TSX/CSS、tokens 并浏览公开预览核对 Budget 的双圆点与 Volume 的刻度。默认预算 2,000–8,000、范围 0–10,000、步长500、最小间隔一步，宽420px、圆点22px、轨道6px；工作台提供单值模式与当前值编辑。默认只展示独立 Slider，参考示例的统计说明和音量图标不属于组件本身。无图片或图标。

将 Motion 的 snappy（visualDuration .2s、bounce0）换算为临界阻尼解析弹簧：ω=2π/(时长秒×1.2)。保留拖动1:1、轨道追赶偏移、最多9px的橡皮阻力、末6样本速度、60ms静止抑制、视觉步长至少12px时最多额外一步的惯性吸附、700ms气泡停留、键盘极限初速150px/s轻推、按位循环数字与增减列宽。工作台字体按仓库 Inter 400/600，气泡用600；默认不触发运动。

`LibrarySlider.mount(root, config)`：value 为数字或两项数组；label、min/max/step/largeStep、minStepsBetweenThumbs、prefix/suffix、format(value) 格式化函数、thumbLabels、marks（布尔或数值／{value,label}数组）、showValue、disabled、name。尺寸 width/thumbSize/trackSize 单位px，duration 是感知时长ms；accent/darkAccent 为浅／深色填充。value 由内部管理，宿主用 `update({value})` 更新外部值。onValueChange/onValueCommit 与 `slider:change` / `slider:commit`（detail.value）提供通知；commit适合昂贵操作。取消不提交或增加惯性，保留最后合法值。

实例提供 update、setValue、getConfig、reset、settle、inspect、destroy；reset恢复挂载配置，工作台重置恢复默认配置并保留主题和页签。每个圆点role=slider、允许上下界、当前值和格式化值，Tab、方向键、Shift+方向键、PageUp/Down、Home/End可用。双点不交叉，间隔以步计；重叠按首次移动方向选择。触屏保留纵向滚动。边缘气泡和端刻度夹在轨道内；过长自定义格式应由接入方保持简洁。背景透明，`data-appearance="dark"` 应放在深色背景容器。

上限即使不能被步长整除也保留为可达端点：例如 min=0、max=1、step=0.3 时，End 与轨道末端可到 1；max=0.95、step=0.1 时，挂载、格式化与输入保留 0.95 的精度，不越界四舍五入到 1。

name非空时生成隐藏字段，区间为两个同名字段，disabled时不提交；form reset恢复挂载初值。多实例独立，CSS仅作用于.library-slider。销毁停帧、清计时器和捕获、移除事件、断开尺寸观察；重挂载自动销毁旧实例。静止、失焦、取消、隐藏和减少动态效果均不留动画任务。

交付先同步截取当前配置与主题，再异步读取源码。独立文档内嵌Inter400/600与OFL许可，无外部请求，可直接离线运行。Windows预览复制Markdown文件，静态网页下载Markdown；提示词同样同步当前值与参数，不带工作台。

验证：构建并启动 `npm run preview` 后运行 `node scripts/slider.browser.cjs`，Windows原生附件执行 `node scripts/slider-clipboard.browser.cjs`。参考原始JSON、截图、运动采样、导出的独立页面及测试报告位于 `output/slider/`。
