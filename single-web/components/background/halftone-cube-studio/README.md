# Halftone Cube · 半调立方体

视觉与交互依据 [Prestige UI 的公开演示](https://prestigeui.com/backgrounds/background-cube)。等距立方体、固定的六角网点、明暗点径和右侧投影由本项目独立实现。公开演示的 Pro 源码不属于项目依赖。工作台采用静止首帧与真实输入触发，拆分时长和接缝宽度按所见效果拟合。

`effect.js` 提供 `mountHalftoneCube(root, config)`。放置带有 `.library-halftone-cube` 的容器，引入 `component.css`，然后初始化。为容器提供 `role="button"` 和可访问名称。透明的 Canvas 2D 画布在每个网点中心采样立方体、地面和投影。CSS 与运行时均可由代码文档直接带入已有页面。

实例提供 `update(config)`、`getConfig()`、`getState()`、`clear()`（指针回正）、`reset()`（回到单块，保留参数）、`destroy()`。工作台的重置同时恢复默认参数。默认主题仅决定点色与光照映射，容器背景由接入页面设置。重新挂载会清理原实例。
