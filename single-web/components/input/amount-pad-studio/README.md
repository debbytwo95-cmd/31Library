# Amount Pad · 金额输入

输入分类，Vue 3 + Vite 工作台，共用原生 HTML/CSS/JavaScript 弹簧运行时。

参考：用户附件中的 uibrik Amount Pad React 源码，[来源](https://uibrik.com/components/amount-pad)。原站无法访问，未宣称比对实时预览。数字入场 bounce .38 / .42s；布局及缩放 bounce .12 / .36s，阻尼比 `1-bounce`，角频率 `5.5/(阻尼比*时长秒)`，每帧四子步积分。保留按位置标识数字、从右侧分组标识逗号、600ms 红字拒绝、1400ms 上限提示及清空错峰。未保留 React/Tailwind 参考环境；粘贴额外支持千分位格式，非逐字保留原源码。

默认空金额、货币 `$`、2 位小数、上限 100000、字号 64px、最大宽度 420px。输入框无自动聚焦；封面由真实移入聚焦，真实键入可交互，移出清空，点击主体进入详情。没有自动输入或闲置演示。

加载 effect.css 和 effect.js 后 `LibraryAmountPad.mount(root, config)`；容器可设置 `data-appearance="dark"`。通过 `onChange(value, amount)` 或 `amount-pad:change` 接收结果。`update(config)` 调整参数并规范当前金额；`setValue(string)` / `paste(string)` 替换输入，`press(key)` 接受数字、`.`、`back`；`clear()` 动画清空；`reset()` 恢复所有默认配置与空值；`settle()` 停稳反馈；`inspect()` 查看状态；`getConfig()` 返回配置副本；`destroy()` 释放 RAF、监听及 ResizeObserver 并移除内部节点。再次挂载会销毁旧实例。外部受控使用通过 onChange + setValue 同步，不提供 React props API。

输入仅在末尾编辑，Escape 清空，Backspace 退格，最多 12 位整数。支持手机 decimal/numeric 输入模式；粘贴 1250.50、1,250.50 或逗号小数。窗口失焦、输入失焦、pointercancel、后台切换结束临时动画并保留金额。减少动态效果取消正常数字的位移缩放，拒绝数字只做透明度反馈。无图片、图标依赖。代码文档包含字体及 OFL 许可，可离线加载；多实例独立，样式只作用于专属容器。

验证：根目录标准检查，构建后 `node scripts/amount-pad.browser.cjs`；Windows 文件附件 `node scripts/amount-pad-clipboard.browser.cjs`。报告在 output/amount-pad/。
