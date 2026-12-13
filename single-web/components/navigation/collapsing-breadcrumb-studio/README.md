# Collapsing Breadcrumb · 折叠面包屑

参考：用户提供的 uibrik Collapsing Breadcrumb TSX 源码；来源 https://uibrik.com/components/collapsing-breadcrumb 。网页检索无法读取，以附件源码为行为依据。

归类为导航。接入现有 Vue 3 + Vite 工作台，使用独立 DOM、ResizeObserver、Web Animations API 与解析临界阻尼弹簧，未引入 React/Tailwind。保留自然宽度测量、自适应折叠、首尾保留、80ms 悬停展开、320ms 移出关闭、30ms 逐项错峰、-6px 文字淡入、横向溢出渐隐及反转速度连续性。Inter 400/600 替代参考的当前项 500 字重，遵循仓库字体规范。

箭头使用公共 chevron-down.svg 旋转。省略号图标不存在，按钮保留 28px 空位、Show N more 可访问名称与真实操作，不使用替代图形。无图片资源，无自动演示。

引入 effect.css/effect.js，在已有容器添加 library-collapsing-breadcrumb 类，调用 LibraryCollapsingBreadcrumb.mount(root, config)。items 为 {label,href?,icon?} 数组，icon 是仓库图标 URL；末项为当前页，链接由使用方指定。expandOn=hover/click、maxVisible=0 自动计算（正值至少保留首尾）、separator=chevron/slash、width=440px、duration=.4s、label=Breadcrumb。chevronIcon/dotsIcon 可提供实际资源 URL，空 URL 留空。

实例提供 update、getConfig、inspect、reset（折叠）、destroy。Vue onMounted 初始化、onBeforeUnmount 销毁，重新 mount 自动销毁旧实例；多实例独立。Tab、Enter/空格展开后聚焦首条隐藏链接，Escape／焦点移出／外部点击／blur 复位；pointercancel 清除等待计时而保留已展开路径，允许原生横向滚动；触屏点击展开与原生横向滚动；减少动态效果即时落定。代码文档内嵌隔离实现、当前参数、主题、字体与图标，可离线接入已有页面。
