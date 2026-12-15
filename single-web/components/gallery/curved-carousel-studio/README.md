# Curved Carousel · 曲面轮播

Vue 3 + Vite 工作台，独立 Canvas 2D 运行时，无新增依赖。水平拖拽、惯性、循环接续、键盘与触屏，默认静止。

来源：https://framer.com/m/CurvedCarousel-6Vfn6S.js@CFLWGhRLCdNq6k2tnwOY
实际模块：https://framerusercontent.com/modules/B2sTXJRQK22QtYK0v1j4/CFLWGhRLCdNq6k2tnwOY/CurvedCarousel.js
源码读取日期2026-12-15。依据源码投影公式适配；未声称观察过原站交互。默认曲率0.4、卡片250×340、间距36、圆角14、惯性92%。关闭原参考自动播放，公共图片替代远端图片，浅色背景。

接入：明确容器高度，引入carousel.css、effect.js，LibraryCurved.mount(root,config,items)。销毁调用destroy。交付内嵌图片和字体许可。

验证：目录同步与结构测试、npm run check、npm test（159项）、npm run build、npm run test:browser；专项 scripts/curved-carousel.browser.cjs 和 scripts/curved-carousel-clipboard.browser.cjs。截图、运动采样、离线示例及报告在 output/curved-carousel/。预览为 http://127.0.0.1:8181/31Library/single-web/components/gallery/curved-carousel-studio/index.html 。

