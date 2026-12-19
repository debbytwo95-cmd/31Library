# Navbar Pill · 胶囊导航

组件 / 导航。参考 [Prestige UI Navbar Pill](https://prestigeui.com/components/navbar-pill) 页面公开的组件代码。用原生 DOM 和单位质量弹簧实现悬停、聚焦、点击选中和离开复位。遵循站点交互规则，省略自动入场。浅色和深色使用本地色值，字体为公共 Inter 可变字体。

在页面顶部放置 `<header class="library-navbar-pill"></header>`，引入 navbar-pill.css、Inter 字体声明与 effect.js，或直接使用代码文档里的独立片段。

```js
const navigation = LibraryNavbarPill.mount(document.querySelector('.library-navbar-pill'), {
    links: [{ label: 'Home', href: '#home' }, { label: 'About', href: '#about' }],
    activeIndex: 0,
    theme: 'light',
    stiffness: 300, damping: 32, padding: 24, size: 13
});
```

调用 `navigation.update({ damping: 28 })` 修改样式或弹簧参数。reset() 清除交互并恢复初始选中项，destroy() 释放监听、尺寸观察和动画帧。更换链接时重新挂载。activeIndex 从 0 开始，优先于 activeHref，可区分重复地址。右侧编辑器至少保留一项，删除默认项时优先选中后一项，末项删除后选中前一项。预览阻止跳转，独立代码保留相对地址、锚点和 HTTP(S)、mailto、tel 链接。工作台重置还会恢复默认参数并保留主题。

运行 npm run build 和 npm run preview 后，在根目录运行 `node scripts/navbar-pill.browser.cjs`。测试会操作剪贴板，截图和报告位于系统临时目录的 navbar-pill-check 下。
