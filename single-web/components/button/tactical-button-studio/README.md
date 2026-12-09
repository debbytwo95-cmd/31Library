# Tactical Button · 战术按钮

分类：组件 / 按钮。参考：[Till Janek 的 Framer Tactical Button](https://framer.com/m/Tactical-Button-Ju8bob.js@cRxLcWE6wl3I8NBE0htu)。根据公开生成模块及其 Text Scramble / Corner 子模块读取的行为适配实现，未加载 Framer 运行库。

Vue 3 + Vite 负责工作台，隔离的原生 CSS tween 与 requestAnimationFrame 负责实际效果。保留 600ms cubic-bezier(.16,1,.3,1)、四角 100/200/300/400ms 延迟、L/M 内边距、外扩/底板内收、1px 模糊和 600ms 左至右乱码解码。按仓库规范统一 Inter Semibold 15px，适配浅色/深色主题。四角是组件自身边框片段，不是替代图标。

只响应鼠标、键盘与触屏真实操作，无自动演示。文字测量层稳定布局，aria-label 保持原文。取消、失焦、离页、重置和销毁会停止解码；减少动态效果保留透明度状态反馈。

复用：引入 button.css 和 effect.js，每个完整 button 调用 `LibraryTacticalButton.mount(button, config)`。返回 `update(config)`、`reset()`、`destroy()`；移除实例前 destroy。重复挂载自动销毁旧实例。业务使用原生 click。

工作台提供当前参数代码文档与提示词；代码内嵌 Inter 与 OFL 许可，不包含网站界面。可从代码文档取出 HTML/CSS/JS 直接离线运行，支持多实例。

验证：构建并启动预览后运行 `node scripts/tactical-button.browser.cjs`；Windows 原生文档附件粘贴另运行 `node scripts/tactical-button-clipboard.browser.cjs`。报告及截图位于 `output/tactical-button/`。
