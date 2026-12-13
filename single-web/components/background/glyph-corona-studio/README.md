# Glyph Corona · 字符光冕

背景分类组件。原生 WebGL 1 的两遍全屏着色器：第一遍生成从中央标志背后放射的光束与标志遮挡出的光隙阴影，第二遍把光印成等宽字符网格，包含开场翻动、漂浮字符、指针拖尾、点击涟漪和标志发丝描边。不依赖第三方库。

实现要点：

- 图片标志默认使用 `assets/icons/31logo.png`（31Library 站点图标），“浅色部分镂空”按亮度处理镂空，轮廓沿用官方 31logo；另有圆形、圆环、菱形、无标志，或上传 PNG／JPG／WebP／SVG（缩放到 512px 后以 data URI 保存）。被标志围住的镂空区域不画字符。漂浮短语默认 `31LIBRARY  LIGHT FIELD  `，只接受字符图集内的大写字母、数字与 `@.+#*<>[]=_-/|\:`。
- 按用户要求，详情、复制代码与下载示例默认开启“光线流转”，从开场结束（t = 3.1s）的画面起持续流转；开场不自动播放，由“播放开场”按钮触发。封面保持索引规则：初始静止，指针移入时流转，移出回到静帧。重置恢复默认参数（流转开启）；`reset()` 只回到开场结束画面并清除交互，不改变流转设置。
- 只响应容器内的指针。触屏按下发出涟漪、按住滑动留下拖尾，纵向滑动仍可滚动页面；键盘聚焦后按 Enter／空格从中心发出涟漪。
- 光照缓冲以两个 8 位通道打包色调值，标志距离场由 1024px 遮罩上的精确欧氏距离变换（Felzenszwalb）得到，任意图片都可作标志，并兼容不支持浮点渲染目标的设备。
- 字符图集使用系统等宽字体（ui-monospace、Menlo、Consolas 等）绘制，不附带字体文件。
- 参数：标志形状与镂空、标志高度、字符行高、光束长度、标志遮挡、漂浮字符、整体亮度、构图种子、光线流转与流转速度、指针交互、漂浮短语、背景色与字符色（最终灰度在两色之间插值，默认黑底白字）。

`effect.js` 的 `mountGlyphCorona(root, config)` 同时用于封面、详情和导出，返回 `update`、`play`、`open`、`reset`、`getConfig`、`destroy`。只在开场、流转或交互余波期间逐帧绘制（默认流转开启时持续绘制）；离开视口或页面隐藏时暂停。减少动态效果时不播放开场与流转、不发出涟漪，保留拖尾闪烁。销毁时清理事件、ResizeObserver、IntersectionObserver、RAF 与全部 WebGL 资源；支持上下文丢失后恢复。

交付通过 `assets/delivery.js` 提供复制或下载代码文档、下载独立离线 HTML 与复制提示词；导出时把当前标志图片转为 data URI 内嵌。

本地 `npm run dev` 后访问 `http://127.0.0.1:8080/single-web/components/background/glyph-corona-studio/index.html`。构建 `npm run build` 并 `npm run preview` 后运行专项浏览器回归 `node scripts/glyph-corona.browser.cjs`（可传其他预览 base URL），截图与报告输出到 `output/glyph-corona/`。
