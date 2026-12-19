# Navbar Condense · 收缩导航

组件 / 导航，参考 [Prestige UI Navbar Condense](https://prestigeui.com/components/navbar-condense) 的公开实现。Vue 3 工作台挂载原生 JS 与 CSS，预览、封面和独立代码共用运行时。品牌与移动菜单使用仓库的 31logo.svg、dots.svg 和 x-close.svg。独立代码内嵌这些资源、Inter、OFL 与 Tabler MIT 许可。

将 header.library-navbar-condense 放在页面或可滚动容器顶部，加载样式与 effect.js，调用 LibraryNavbarCondense.mount(header, options)。容器需要有足够的纵向滚动内容。宽度小于 768px 时切换到菜单，工作台内按预览容器宽度计算。

- 默认超过 40px 收窄，低于 8px 展开，两个阈值之间保持原状态。展开最大宽度 1152px，收缩最大宽度 760px，时长 500ms。小于收缩宽度时仍有位移、内边距、圆角、阴影和背景过渡。
- options 可配置 links（label、href）、activeIndex（-1 表示不选中）、brand、signInHref、ctaHref 和 ctaLabel。实例 update 支持 condenseAt、expandAt、width、radius（px）、duration（ms）和 theme。修改链接时重新 mount。reset 恢复默认选中并按当前位置判断收放，destroy 释放监听、观察器并移除内部元素。
- 工作台拦截链接跳转，导出后使用实际链接。封面移入展示收窄态，移出复位。独立代码只响应滚动、链接和菜单操作。

构建并启动预览后运行 `node scripts/navbar-condense.browser.cjs`。报告与截图写入系统临时目录 navbar-condense-check。
