# Sequin Orrery · 光珠星环

分类：Components / 背景。参考为用户提供的 Originkit Sequin Orrery React / TypeScript 源码，未附公开链接或截图。

Vue 3 工作台使用独立的 `effect.js`：保留原 WebGL2 着色器、58 点色带 LUT、浮点环表、透视投影与散景算法，去除 React / Framer 属性外壳。默认参数采用参考的属性控件值；背景默认白色，深色主题切换到参考的 `#060A14`。除背景外不重绘或更改参考颜色。无需额外依赖和图片。

轨道默认自动旋转，光珠闪烁与散景持续流动。鼠标进入激活透镜与横向搅动，点击产生冲击波；触屏及笔按住移动，键盘按住 Enter / 空格从中心激活。移出或松开后指针反馈衰减并复位，轨道继续旋转，失焦、隐藏、取消和重置清除交互。减少动态效果时冻结轨道、闪烁、散景与冲击波，仅保留即时透镜反馈。自动旋转由用户明确要求；没有虚拟光标或模拟输入。离开视口或页面隐藏时暂停绘制，重新可见后继续。

## 复用

放置 `.library-sequin-orrery` 容器和 canvas，为父容器提供实际宽度；引入 `component.css`、`effect.js`，调用 `mountSequinOrrery(root, config)`。返回实例及 `root.libraryComponent` 提供 `getConfig()`、`update(patch)`、`reset()`、`play()`、`pause()` 和 `destroy()`。reset 清除交互与时间并暂停旋转，play 恢复旋转，pause 暂停；工作台点击“实时预览”恢复。update 合并配置并清除指针反馈，保持当前播放状态；多实例独立，重挂载先销毁旧实例。移除节点前调用 destroy，释放观察器、事件、RAF 和 GPU 资源。

工作台的复制、下载、提示词同步当前配置，异步读取 CSS 前先截取配置。下载为无外部资源的离线 HTML，需要支持 WebGL2 的浏览器；复制代码包含隔离样式与完整运行时，不含工作台。

## 验证

在仓库根目录运行标准检查与构建，启动 `npm run preview`，再运行：

```powershell
node scripts/check.mjs http://127.0.0.1:8181/31Library/
node scripts/sequin-orrery-browser.cjs
```

专用浏览器检查在正常动态设置下从双索引搜索、筛选、实际点击进入；核对真实 WebGL2 绘制的初态、运动、冲击波、复位、键盘、降动效、实际剪贴板、下载离线运行、已有页面的双实例独立与销毁、390px 布局及触屏取消。截图和结果保存在 `output/sequin-orrery/`。
