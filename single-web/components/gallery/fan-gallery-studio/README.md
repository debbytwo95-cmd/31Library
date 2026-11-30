# Fan Gallery · 扇形画廊

分类：gallery。来源：https://reactdrops.dev/r/fan-gallery.json 。使用用户指定的 `npx shadcn@latest add` 安装，保留原 React 组件、六种入场、精确弹簧、固定槽位命中及响应式拟合。默认参数见 effect.tsx，全部采用本次指定配置，showTitle=false。图片从公共 assets/images 选择五张，已登记使用位置。

先在仓库根目录运行 `npm ci`、`npm run dev`，访问 `http://127.0.0.1:8080/single-web/components/gallery/fan-gallery-studio/index.html`。`Studio.vue` 是 Vue 工作台，`dist/` 保留已构建的 React 效果引擎。修改该效果的 TypeScript 源码后，在本项目目录运行 `npm install`、`npm run check`、`npm run build`；网站发布仍需在仓库根目录执行 `npm run build`。

React：导入 components/fan-gallery，传入 items 和参数。静态：引入 dist/fan-gallery.css 与 JS，调用 `LibraryFanGallery.mount(element, config, items)`，返回 update/play/replay/finish/reset/getConfig/destroy。reset 恢复默认值并显示静止终态，移除前 destroy；重复 mount 自动清理旧实例。原 React ref.reset 保留为关闭状态，ref.finish 为展开终态。

静态适配器可接收第四个参数 playButton，绑定主动重播，destroy 同时解绑。手动触发配置的复制代码、离线示例及 React Example.tsx 都带最小播放按钮。

滚动入场遵从显式指定 trigger=scroll、viewportStart=75、once=true。工作台改参数不重播，重新入场按钮主动重播。封面手动触发模式直接展示静止扇形，只保留真实指针选择；鼠标移出复位。支持聚焦、方向键、Home/End、Escape，触屏轻触选中、外侧轻触清除；减少动态效果直接终态。窗口失焦、pointercancel 清除交互，隐藏文档结束入场。

本地改动：为播放控制器补充外侧触屏、窗口失焦、操作取消、文档隐藏的清理；finish 与 reset 清除聚焦偏移；finish 标记已播放，防止重置后滚动观察器重新入场。原几何与六种入场保持不变。

复制代码与下载包嵌入同一组图片和 React 运行时，示例可离线打开。源码包包含当前参数的 Example.tsx、组件及构建文件与许可。示例不依赖图标和字体，沿用宿主字体。

保留 LICENSE.reactdrops.txt、React 和 ReactDOM MIT 许可。ReactDrops Component License 1.0 对组件库、可复用源码包等再分发有限制；本地安装不会提交、推送或发布。图片仅供界面演示。
