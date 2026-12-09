# Pixel Button · 像素流光按钮

分类：组件 / 按钮。参考：[Imesh Dilshan 的 Framer Pixel Button](https://www.framer.com/marketplace/components/pixel-button/) 与其公开预览，独立实现，未使用付费源码。

Vue 3 + Vite 工作台加载原生 Canvas / CSS / JavaScript 运行时。深色胶囊、绿色像素、渐变边缘及暗色文字光晕保留参考外观；按用户要求，描边光线持续循环，像素支持 On Hover 悬停显现与 Always 始终显示并闪烁两种模式，默认悬停显现。描边亮弧闲置为 72°，悬停展开至 288°（250ms）。悬停内光晕固定偏向底部和两端：光晕层外扩 8px 并裁切，阴影 `inset 0 -8px 32px 4px`，文字叠在光晕上方保持暗色衬底；光晕不随描边转动，Always 仅常显像素。扩散和涟漪时长为独立实现的近似值。

默认：文字 Get Started；宽 226px、高 56px、圆角 28px；像素间距 5px、尺寸 1.5px；显现 500ms、收回 320ms、点击涟漪 700ms、流光周期 3s；配色 #00ff44 / #94ffb0，底色 #000000。Inter Semibold 15px、行高 1、字距 -0.02em。

鼠标进入从进入点径向显现，移出收回；Tab 从中心显现，Enter / 空格原生激活；触屏按下显现、松开收回。取消、失焦或 reset 清理临时交互并恢复当前像素模式，描边循环继续；隐藏页面、代码页签暂停，销毁彻底停止动画。减少动态效果使用静态像素，无闪烁、转动和涟漪。

复用：引入 button.css、effect.js，使用工作台代码文档中的 button 结构，调用 `LibraryPixelButton.mount(button, config)`。实例提供 `update(config)`、`reset()`、`destroy()`；每个实例持有自己的 Canvas、事件与动画帧。Vue 在挂载后初始化，卸载前销毁。业务动作绑定原生 click。导出代码文档内嵌 Inter 与许可，抽取 HTML 代码块即可离线运行，无图片、图标或运行库依赖。

检查：构建后复用 `npm run preview`，运行 `node scripts/pixel-button.browser.cjs`。报告、动态阶段截图和当前参数的离线示例位于 `output/pixel-button/`。原生 Windows 文件剪贴板验证：`node scripts/pixel-button-clipboard.browser.cjs`。
