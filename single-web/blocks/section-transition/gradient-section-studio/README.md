# Gradient Section · 渐变区块转场

- 版块：区块；分组：区块转场（`section-transition`）。
- 参考：[Visual Explorer / Julian Fella](https://visualexplorer.app/p/one-of-my-favorite-animations-from-our-new-annnima-6c7ef6)，原帖 https://x.com/juli_fella/status/2123482530040971658。
- 已观察：约 7 秒循环视频中，浅色画面与近黑色曲面相互覆盖，边缘有宽阔苔绿光晕，衬线标题在上下区块切换。未取得原始源码，视频无法证明原始触发方式；本实现采用真实原生滚动，不继承循环演示。
- Vue 3 + Vite 工作台，独立 Canvas 2D 运行时。封面、预览、交付使用同一 `effect.js` 和默认参数，无新增依赖或外部媒体。
- 真实滚轮、触屏纵向滑动、键盘和按钮导航；反向滚动复位；减少动态效果直接切换内容。空闲不运行绘制循环。
- 滚动惯性默认 160ms，可调 0–400ms。整体进度保持阻尼跟随；另用不同响应速度分别驱动两侧、中间与末段弧度，形成轮廓拉长、宽度变化和尾部收平。拉伸幅度默认 70%，可调 0–100%；详细逐帧观察与适配公式见 [REFERENCE.md](./REFERENCE.md)。
- 尾部回收响应默认 720ms，可调 200–1400ms；尾弧与退出上沿独立缓慢收回，保持宽弧、不缩尖。主体进度到位后仍能看到回收过程，全部收稳后停止绘制。参数为弹簧响应尺度，非固定动画总时长。
- 原生滚动位置作为目标，不拦截滚轮或触屏。整体与轮廓全部收敛后停止绘制，无闲置循环。惯性设为 0 时直接跟随，拉伸设为 0 时关闭动态形变；减少动态效果直接切换内容；重置、失焦、隐藏与触屏取消清除惯性和形变。
- 交付：参数底栏代码文档、复制提示词；文档内嵌样式、脚本、Inter 及许可，HTML 可离线运行。`LibraryGradientSection.mount(root, config)` 返回 `update/reset/go/getConfig/getState/destroy`。
- 验证：构建后启动或复用 `npm run preview`，运行 `node scripts/gradient-section.browser.cjs`。报告和截图位于 `output/gradient-section/`。
- Windows 原生文件复制／Ctrl+V 附件验证：`node scripts/gradient-section-clipboard.browser.cjs`。
