# Lenticular Card · 柱镜照片卡片

Vue 3 + Vite 工作台，独立 DOM/CSS 运行时，无新增依赖。参考 [Kites Motion 的 danqi 柱镜照片卡片](https://kitesmotion.com/a/lenticular-photo-card-that-changes-as-it-tilts-086256) 可见视频及六帧图，未取得原始源码与人像连续帧；按仓库图片规则使用现有花卉图片。

无描边卡片，水平视角在三图之间以 smoothstep（t² × (3 − 2t)）控制相邻图层的不透明度，柔和淡入淡出；双轴阻尼弹簧倾斜，表面竖向棱纹与彩虹反光随角度变化。静止无动画，操作结束回正。触屏拖动仅占用卡片区域，松手／取消回正；键盘方向键调整，Home/Escape 回正；减少动态效果直接换图且禁用旋转。

引入 `effect.css`、`effect.js`，放置 `.library-lenticular` 容器，调用 `LibraryLenticular.mount(root, { images:[left,center,right], ...config })`。图片需可访问，离线交付已内嵌。可选参数见 `LibraryLenticular.defaults`；宽度 px、倾角 deg、透视距离 px、棱纹间距 px、彩虹反光 0–1、刚度 s^-2、阻尼 s^-1、圆角 px。组件比例 0.72，容器窄时收缩。

实例方法：`update(config)` 更新参数、`reset()` 立即回正、`inspect()` 读取状态、`destroy()` 清理事件与动画；重复挂载自动销毁旧实例。预览、封面与代码文档共用运行时；导出内嵌三图和 Inter 字体许可。图片版权归原作者，对外使用前请替换或确认授权。

专项验证：构建并启动 `npm run preview` 后运行 `node scripts/lenticular-card.browser.cjs`，结果位于 `output/lenticular-card/`。
