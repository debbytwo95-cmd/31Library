# Download Button · 下载按钮

按钮分类，参考 [uibrik Download Button](https://uibrik.com/components/download-button) 和用户提供的 React 源码。工作台使用 Vue，独立效果使用原生 HTML/CSS/JavaScript，不需要 React、Motion 或 NumberFlow。

点击开始模拟下载，填充与百分比同步；再次点击或 Escape 取消，完成后显示 Open。初始、闲置均静止。封面真实悬停启动，离开取消；点击封面按钮进入详情。参考中的独立箭头/托盘改用仓库原样 download.svg 整体下落，路径绘制勾选改用 check.svg 遮罩揭示。文字遵循仓库 Inter Semibold 15px。

## 接入

复制或下载代码文档或下载单文件 HTML，包含当前参数、主题、内嵌图标与 Inter 字体及字体许可，可离线打开。放置 `.library-download`，引入样式、效果脚本，再调用：

```js
const runtime = LibraryDownloadButton.mount(root, {
  label: 'Download', doneLabel: 'Open', size: 'md',
  duration: 2.8, resetAfter: 3, successColor: '#16a34a',
  progress: null,
  onDownload() {}, onCancel() {}, onOpen() {}, onComplete() {}
});
// 真实下载使用 progress: 0；onDownload 启动请求并监听进度。
// runtime.update({ progress: 0.5 }); // 0–1，达到 1 后完成
// runtime.reset();
// runtime.destroy(); // 移除容器前调用
```

`duration` 与 `resetAfter` 单位为秒，后者为 0 时保持完成态。`sm/md/lg` 高度分别为 32/40/48px。`progress: null` 为点击后模拟，数字 0–1 为受控模式。除进度以外的外观参数修改会取消当前任务并复位。每个实例拥有独立动画与定时器，`phase`、`progress` 为只读状态。

按钮另发出冒泡事件 `library-download-start/cancel/complete/open`，事件 detail 含 progress；按需选择回调或事件，避免重复处理。取消、失焦、页面隐藏、离页和销毁会中止运行，真实请求需要在 onCancel 自行中止。减少动态效果时不播放位移/缩放/滚动，模拟耗时固定 0.6s。

工作台不请求真实文件，也不伪造成功下载。Open 仅调用回调/发出事件。实际文件、失败处理及网络生命周期由调用方负责。`reset()` 取消运行任务，`destroy()` 取消任务、移除事件和观察器，保留静止 DOM。不要将样式容器和工作台公共外框一起复制。

本地从仓库运行 `npm run dev`；源码依赖 Vite 编译。构建用 `npm run build`，子路径预览用 `npm run preview`。

## 浏览器验证

构建并启动预览后运行 `node scripts/download-button.browser.cjs`（可将其他 HTTP 仓库根地址作为第一个参数）。检查双索引、封面真实悬停与点击、取消与过期完成回调、受控进度、键盘、触屏、减少动态效果、参数交付、离线 HTML，以及已有页面中的两个独立实例与销毁。截图与报告输出到 `output/download-button/`。全站另运行 `npm run test:browser`。
