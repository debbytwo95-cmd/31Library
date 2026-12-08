# Waveflow Carousel · 波浪轮播

分类：组件 / 画廊。Vue 3 + Vite 工作台，原生 HTML/CSS/JavaScript，无第三方运行库。

参考：[Interface Studio / Waveflow Carousel](https://www.framer.com/marketplace/components/waveflow-carousel/)，[公开预览](https://waveflowcarousel.framer.website/)。根据公开可见的双排波浪与拖动独立实现，未使用付费源码；波形与惯性为本实现的参数模型。按用户要求默认自动播放，移除演示主体内全部可见文字。

容器设明确高度，引入 carousel.css 和 effect.js，再 LibraryWaveflow.mount(root,config,items)。items 含 src/title，title 仅供辅助技术读取。支持 update、reset（复位并暂停）、settle（暂停）、resume（恢复）、getConfig、inspect、destroy。重复挂载自动销毁旧实例，多实例操作独立。

双排自动流动，速度可调，支持同向/反向、镜像/平行/错相。水平拖拽任意一排，拖拽期间暂停，松手惯性收敛后恢复。方向键移动，Home 复位，Escape 暂停；键盘操作时暂停，焦点离开恢复。保留触屏纵向页面滚动。取消、失焦、隐藏和离开视口暂停，重新可见恢复。降动效关闭自动播放、惯性、平滑移动与缩放。封面移入播放、移出复位。重置关闭播放开关，保留主题和页签。

封面、预览与交付共用效果。代码文档及提示词同步当前参数与主题，图片及 Inter 字体和许可内嵌，可离线使用。

构建并启动预览后运行 node scripts/waveflow-carousel.browser.cjs，报告和截图在 output/waveflow-carousel/。
