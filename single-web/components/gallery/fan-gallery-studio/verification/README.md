# Fan Gallery 参数与效果验证

日期：2026-11-30。参考页：https://reactdrops.dev/components/gallery/fan-gallery 。通过 Edge Chromium 实际打开下拉菜单、逐一选择预设并读取原生输入范围与步长。实测记录为 reference-parameters.json，参考动效参数截图为 reference-controls.png。

本次对齐动效、播放、外观、图片四组控制，包含六种预设、1–15 张数量、14 对滑块和数值输入、独立上下滚动线、按住滑块的视口辅助线、图片应用与重置。参数来自真实 Vue SSR 模板，与 DOM 控制器共用 controls.js。工作台沿用公共控件样式，图片限定为公共 assets/images 的现有资源。

网站通过根目录 npm run build 构建，复用已有 Vite preview，未启动或替换其他服务：

- http://127.0.0.1:8181/31Library/index.html
- http://127.0.0.1:8181/31Library/single-web/components/index.html
- http://127.0.0.1:8181/31Library/single-web/components/gallery/fan-gallery-studio/index.html

## 检查结果

- 项目 npm run check 与 npm run build：TypeScript / JS 检查和独立 React 引擎构建通过。
- 根目录 npm run check：24 个项目、204 个页面及本地资源通过。
- 根目录 npm test：115 项通过，包括真实 Vue 模板的参数范围、数值输入、数量选项、参考预设及居中保留图片测试；原几何避让、拟合与弹簧测试通过。
- 根目录 npm run build：Vite 编译通过，6 个分类、19 个组件目录同步检查通过。
- 根目录 npm run test:browser：双索引搜索 / 分类 / 筛选 / 封面 / 详情返回，全部 24 个工作台调参、主题 / 重置、代码 / 真实复制 / 提示词 / 下载、刷新，以及替换仓库子路径和桌面 / 小屏布局均通过。
- node scripts/fan-gallery-controls.browser.cjs：9 个阶段通过，见 parameters-browser-report.json。无浏览器脚本错误或 HTTP 4xx/5xx。

参数专项验证包含：六个预设实际值与参考记录一致，预设保持卡宽、数量、入场与播放设置；数值输入和滑块同步，原生方向键步进，空值恢复、越界值提交限幅。修改后显示 Custom，渲染卡片的实际尺寸同步。重置后保留布局回调，隐藏代码页签期间不报告零宽度拟合。

逐个切换所有 1–15 张数量，核对渲染数量与图片编辑槽位。替换为 orange-petals-macro.jpg，确认应用前预览不变、应用后 src 与 alt 一起更新；非法和外部路径被拒绝，预览及交付保留已应用图片。重置图片仅恢复默认五张，全局重置恢复全部参数与图片并保留主题 / 页签。

独立设置 viewportStartUp=18.75，验证上行值不随下行变化；关闭独立方向后恢复镜像规则，重开时取 100 - viewportStart。按住滑块显示两条实际视口百分比辅助线，释放后消失；离开滚动模式时隐藏相关控件。检查 parameters-guides.png。

将数量调整到 6、stagger=0.125、独立上行线 18.75%、once=false、深色主题，并应用新图片；实际系统剪贴板、提示词、下载 ZIP 的 Example.tsx / component.html / prompt.txt 全部同步。未应用草稿不进入代码。检查 parameters-desktop.png 和 parameters-mobile.png，1440px / 390px 布局均无页面横向溢出，直接输入数值清晰可用。

原有完整效果验证脚本 node scripts/fan-gallery.browser.cjs 继续覆盖六种入场、固定槽位悬停、键盘 / 触屏、失焦 / 取消、滚动 once 规则、离线示例、实际复制、双实例独立运行和销毁、减少动态效果，结果见 browser-report.json。触屏使用浏览器模拟，未在实体手机测试。

## 手动复核

1. 从任一索引搜索 Fan Gallery 并进入，调整卡宽后依次选择预设，检查卡宽和数量保持、形状及弹簧变化；组合不同入场并点击重新入场。
2. 拖动滑块或直接输入数值，使用方向键、Enter、Escape；切换独立方向，按住入场线滑块，确认上下辅助线及释放清理。
3. 改数量、编辑公共图片路径，应用前后对照预览，再复制代码、提示词并下载源码包；验证未应用草稿不进入交付。
4. 切换深色和代码页签后重置，确认主题与页签保留，参数 / 图片 / 数量恢复默认；在 390px 视口重复输入和图片应用。
