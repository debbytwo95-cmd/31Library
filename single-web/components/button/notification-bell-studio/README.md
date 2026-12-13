# Notification Bell · 通知铃铛

分类：组件 / 按钮。参考为用户贴入的 uibrik Notification Bell 源码，来源：https://uibrik.com/components/notification-bell。原站在本次读取时不可访问；时序取自源码，并非观察实时预览。

接入现有 Vue 3 + Vite 的公共工作台。预览、封面与代码交付共用 `effect.js` 和 `button.css`；独立组件为原生 DOM / Web Animations，无第三方运行依赖。未引入参考的 React、Tailwind、Motion 或 NumberFlow。数字使用逐位滚动；按用户本次要求，图标区域放大、数字缩小；角标使用 Inter 11px/600、行高 1、字距 −0.02em，角标最小 18px。默认数量 3，max=99，soft/md，红色 #dc2626，非圆点，点击清零。

新增数量触发 650ms 衰减摆动 [0,14,−10,6,−3,0]°，铃舌延后 40ms 横移，左右声波 600ms 裁切揭示后消失。角标 350ms 跳起 3px，变化数字 450ms 上卷。清零时角标 300ms 缩小下落，铃身延迟 160ms 点头，轮廓微光延迟 140ms 增亮再恢复。初始与闲置无动画，封面只响应真实移入，移出回到默认状态。

图标使用用户补充的 `assets/icons/bell-ringing-02.svg`，按用户要求从填充轮廓转回中心线描边，统一设置 `stroke-width="1.5"`、圆头和圆角，铃身、铃舌与左右声波分别分组。参考的铃内填充增亮适配为同一铃身描边的轻柔模糊叠层，声波由裁切揭示替代描边绘制。独立交付内嵌当前描边路径，无网络资源。

## 独立接入

从「代码文档」取出完整容器、CSS 与 JavaScript，放入已有页面；代码内嵌字体及许可。初始化 `LibraryNotificationBell.mount(root, config)`，返回 `update(patch, {animate: true})`、`reset(config)`、`settle()`、`getConfig()`、`getState()`、`destroy()`。`update({count})` 接入真实通知，`onCountChange(0)` 同步已读状态，`onClick()` 可打开真实通知面板。设置 `clearOnClick: false` 保留数量。清零也派发 `library-bell-change` 事件。

`count` 为 0–999999 的整数，`max` 为 1–999999。`size` 为 sm/md/lg（按钮 40/46/56px，图标 24/28/32px），`variant` 为 soft/ghost，`color` 为六位 Hex，`dot` 与 `clearOnClick` 为布尔值。`reset()` 恢复挂载时参数并清理临时动画；工作台重置恢复项目默认值，保留主题与页签。

多个容器分别挂载即可。移除实例前调用 `destroy()`；再次挂载会清理旧实例，保留原始图标资源。Escape、pointercancel、窗口失焦、页面隐藏和离页清理动画，直接显示当前最终状态。减少动态效果时不创建运动动画；原生按钮支持点击、键盘 Enter／空格与触屏轻触。

## 验证

构建后启动 `npm run preview`，运行 `node scripts/notification-bell.browser.cjs`。Windows 原生附件粘贴另运行 `node scripts/notification-bell-clipboard.browser.cjs`。报告、动效采样、截图和导出的独立页面写入 `output/notification-bell/`。
