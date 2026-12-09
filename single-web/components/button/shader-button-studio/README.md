# Shader Button · 液态渐变按钮

分类：组件 / 按钮。Vue 3 + Vite 工作台，独立 HTML / CSS / JavaScript / WebGL 2 运行时，无新增 npm 依赖。

参考：[Shouvik Biswas 的 Shader Button](https://framer.com/m/Shader-Button-v12VJe.js@PhehsfTqnG7o5bWDuNUT)。入口引用的 [Framer 组件模块](https://framerusercontent.com/modules/lPs1JtbbrnJRaWbOicn4/PhehsfTqnG7o5bWDuNUT/EcEmmGsem.js) 和 [Liquid Gradient GLSL](https://framerusercontent.com/modules/QEytd7xyjUsL7yuVUzSs/O7s2vxltmhiskELYwyrY/LiquidGradient.js) 用于源码适配。外观、时间算法与 400ms 悬停收暗来自源码分析，未将源码读取描述成原站交互观察。

保留四级黄绿调色板、PCG 种子、旋转、多层正弦扰动、OKLCH 插值、IGN 抖动、色域映射、内发光和描边。按用户要求保留参考的默认持续流动。真实悬停、键盘可见聚焦及触屏按压改变明暗，离开恢复亮度，时钟不归零，色带继续流动。不可见、页面隐藏或代码页签暂停，返回后继续。文字统一 Inter 15px / 600 / 行高 1 / 字距 -0.02em，尺寸参数不改变字体。右箭头使用公共 `assets/icons/arrow-right.svg`，以 20px CSS mask 继承文字颜色，不修改原始轮廓。

## 接入

从代码文档提取组件结构、隔离样式与 `effect.js`。每个实例调用 `LibraryShaderButton.mount(button, config)`，返回 `update(config)`、`reset()`、`setPaused(boolean)`、`destroy()` 及只读快照 `getState()`。业务监听原生 `click`，支持 Enter / 空格。卸载调用 `destroy()`，清理 RAF、事件、观察器、WebGL 程序与上下文；重复 mount 会先销毁旧实例。上下文丢失时停止，恢复后重建。禁用、失焦、取消和页面隐藏清除交互状态。speed=0、减少动态效果、setPaused(true)、禁用和不可见时停止逐帧绘制。

参数默认值：label `Shader Button`；seed 32；speed 1.6；scale 0.4；amplitude 0.6；frequency 0.1；definition 4；bands 2.4；height 72px；padding 48px；radius 48px；border 2px；foreground `#ffffff`。参数调整与重置从初始图案重新流动；工作台重置保留主题与页签。

需要浏览器 WebGL 2，缺失时显示静态深绿按钮。减少动态效果时冻结时钟，直接切换收暗反馈。交付内嵌 GLSL、同一份 arrow-right.svg、Inter 字体与 OFL 许可，不请求外部资源，HTML 示例可离线运行。

## 验证

构建后启动或复用 `npm run preview`，运行 `node scripts/shader-button.browser.cjs`；报告和截图位于 `output/shader-button/`。Windows 文档附件粘贴运行 `node scripts/shader-button-clipboard.browser.cjs`。公共检查见仓库 `MAINTENANCE.md`。
