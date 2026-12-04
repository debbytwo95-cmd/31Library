# Color Picker · 颜色选择器

分类：输入（`input`）。参考：[Arc UI Color picker](https://uiarc.dev/components/color-picker)，颜色转换与视觉尺寸依据其 [registry 源码](https://uiarc.dev/r/color-picker.json) 适配。

Vue 3 + Vite 负责公共工作台；`color-math.js`、`effect.js`、`picker.css` 为预览、封面和离线交付共用的独立运行时，无第三方运行库。`Studio.vue` 维护真实参数控件，`app.js` 连接参数、主题、页签和 `LibraryDelivery`。

## 接入

放置 `<div class="library-color-picker" data-appearance="light"></div>`，引入样式、颜色数学和效果脚本，然后调用 `LibraryColorPicker.mount(root, config)`。右侧和下方留出面板空间（默认约 304 × 430px）。图标由 `config.checkIcon`、`config.addIcon` 指定仓库 `assets/icons/check.svg` 与 `assets/icons/plus-03.svg`；交付中内嵌图标及 Inter Regular、Semibold、OFL 许可。添加按钮为 30px 圆形虚线描边、16px 十字图标，取色操作保留文字。

配置：`value`（含 alpha 的 Hex / RGB / HSL / OKLCH）、`label`、`background`（不透明的对比背景）、`defaultFormat`、`maxSwatches`（1–7）、`motionMs`（180–800 ms）和 `swatches: [{id,color}]`。默认颜色 `#2F6BFF`、白色对比背景、Hex、7 枚上限、420 ms 节奏、空色板。

`motionMs` 表示视觉节奏，实际弹簧以位移和速度阈值停止；展开刚度为 `400 * (420 / motionMs)²`，阻尼比 0.93，单位质量 1。滑块跟随使用刚度 400，拖动中使用 1750。没有自动演示或静止循环。减少动态效果时面板淡入淡出，滑块直接定位，格式与色板跳过大幅运动。

返回实例提供 `update(config)`、`snapshot()`、`reset()`、`destroy()`、`open(focus)` 和 `close(focus, instant)`。重挂载会清理旧实例。移除前调用 `destroy()`，释放事件、观察器、动画、指针捕获和取色请求。`colorchange` 事件的 `detail` 为完整快照，输出颜色始终是大写 Hex。各实例独立，色板仅保留于当前会话，不写入本地存储。

## 输入

参数区复用：`allowAlpha: false` 可锁定为不透明颜色并隐藏透明度轨道，默认仍支持透明度。面板开关发出 `openchange`，`detail` 含 `open` 与 `restoreFocus`，供外部触发色块同步状态与焦点；原有 `open()`、`close()` 继续有效。同一页面重复引入脚本复用已有运行时，避免重置面板 ID 序列。

- 点击色块打开，完成、外部点击、Escape 或窗口失焦关闭。输入中 Escape 先丢弃草稿，第二次关闭并归还焦点。
- 鼠标或触屏拖动二维色域、色相与透明度。方向键微调，Shift／PageUp／PageDown 大步调整，Home／End 到边界。
- Enter 应用文本；无效颜色显示可访问错误与短促震动。切换格式保留同一颜色值，以共同字符位移及新旧字符淡入淡出变形。
- 保存色板、点击应用、拖动排序；左右键游走，Home／End 首尾，Alt 加左右键排序，Delete／Backspace 删除。新色保存在头部，超限移除最旧。
- EyeDropper 只在支持它的安全环境出现。由真实点击唤起系统取色器，Escape 取消，销毁和关闭通过 AbortSignal 取消请求。对比度先合成 alpha，再转线性 sRGB 计算。

## 验证

根目录 `npm run build` 后复用或启动 `npm run preview`，运行：

```powershell
node --test scripts/color-picker.test.cjs
node scripts/color-picker-browser.cjs
```

专项报告和展开前、中、后及移动端、导出截图位于 `output/color-picker/`。脚本验证双索引、搜索分类、真实封面交互、动态效果、鼠标与触屏、键盘、参数主题重置、实际剪贴板、离线 HTML、多实例与销毁。全库回归另运行 `npm run check`、`npm test`、`npm run test:browser`。

本次系统 EyeDropper 实际拾取未完成验证：桌面浏览器控制服务未返回可用窗口。该功能已实现能力检测、用户主动调用、结果应用和取消清理；浏览器自动化报告不代表已在系统取色界面完成实际选色。
