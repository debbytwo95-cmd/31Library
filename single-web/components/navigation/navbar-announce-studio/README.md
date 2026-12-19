# Navbar Announce · 公告导航

参考 [Prestige UI](https://prestigeui.com/components/navbar-announce) 公开示例。以 Vue 工作台加载原生 DOM 和 CSS 过渡，使用本库品牌、Inter 和更多菜单图标。公告关闭用 320ms，高度和不透明度同步变化。菜单开启 300ms，收起 180ms。

调用 LibraryNavbarAnnounce.mount(root, options)，根元素使用 library-navbar-announce 类。设置 announcementId 区分公告，persist 为 false 可关闭本地记忆。restore 恢复公告，reset 同时关闭菜单并恢复选中，destroy 释放监听和观察器。更换 links 时重新挂载。
