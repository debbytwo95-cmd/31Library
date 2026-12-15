# Pagination · 滚动分页

参考：用户提供的 uibrik Pagination TSX 源码及 https://uibrik.com/components/pagination 。公开页面未通过文本浏览工具加载成功；运动依据附件代码的状态、方向与弹簧参数复刻，不宣称已观察在线预览。

接入 Vue 3 + Vite 工作台，效果为独立 DOM / ResizeObserver / Web Animations API / 临界阻尼弹簧，无新增依赖。固定槽位算法与参考一致；数字按从右向左的位数复用，前进上卷、后退下卷。胶囊无超调滑动，跳页框展开到 1.75 倍按钮高度；352px 以下为紧凑显示。导航分类使用 Inter 600，sm/md/lg 字号 13/14/15px。箭头来自公共 chevron-down.svg；省略号采用参考组件的 Tabler IconDots，保存于公共 assets/icons/dots.svg，保持参考的 1.75 描边；来源为 https://github.com/tabler/tabler-icons/blob/main/icons/outline/dots.svg ，许可见 assets/icons/TABLER-LICENSE.txt。

引入 effect.css、effect.js，调用 `LibraryPagination.mount(root, options)`。默认参数见 `LibraryPagination.defaults`。`total`、`defaultPage`、`siblings`、`boundaries` 单位为页，`duration` 为秒，`width` 为 px；`jump` 为布尔，`size` 为 sm/md/lg，`label` 为导航名称，`chevronIcon`、`dotsIcon` 为已有公共资源 URL。支持 1–9999 页。

不传 `page` 时为非受控模式，传 `page` 与 `onPageChange(page)` 时为受控模式；父级通过 `update({page})` 应用变化。也可监听容器的 `pagination:change` 事件，读取 `event.detail.page`，关联已有列表内容。工作台仅演示分页自身，无占位内容页。

实例 API：`go(page)`、`update(options)`、`getConfig()`、`inspect()`、`reset()`、`destroy()`。`reset()` 恢复配置的初始页；`destroy()` 清除实例监听、ResizeObserver、动画和帧循环。多实例独立，可重挂载。Vue 中在 onMounted 初始化、onBeforeUnmount 销毁。

键盘 Tab、Enter/空格，触屏轻触；跳页 Enter／失焦提交、Escape 取消，取消与窗口失焦收敛动画。减少动态效果直接落定。默认无自动交互。文档截取导出瞬间的当前页、参数和主题，内嵌同一效果、箭头、省略号、Tabler MIT 许可、Inter 字体及许可，可离线接入已有页面。
