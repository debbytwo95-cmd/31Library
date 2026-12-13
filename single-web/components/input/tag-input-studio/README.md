# Tag Input · 标签输入

输入分类，入口 `index.html`，Vue 工作台维护在 `Studio.vue`。

参考：[uibrik Tag Input](https://uibrik.com/components/tag-input) 及用户粘贴的完整 React/Motion 源码。已在公开预览输入 Vue、按 Enter 提交并用两次 Backspace 删除；运动阶段按源码实现，不宣称与 Motion 逐帧一致。

适配现有 Vue 3 + Vite，`effect.js` 为独立 DOM 运行时，使用 Web Animations API、ResizeObserver 和 matchMedia。无新包依赖。透明输入框下方镜像将文字转移至标签，布局与高度使用采样无回弹弹簧曲线；标签底色 .85→1，退出 .16s/.8/blur(2px)，重复轻推 .3s/0,-3,3,-2,0px。Inter 400/600 替换参考 500 字重。关闭图标共用 `assets/icons/x-close.svg`，不复制源图标。

默认 Design、Motion、React；max 8、duration .35 秒、width 440px、delimiters [","]、ignoreCase true、disabled false、placeholder "Add a tag"。工作台调整实时生效，重置恢复以上默认值并保留主题与页签。封面真实移入聚焦，可输入；移出清空临时输入并恢复默认标签，无自动输入或演示。

引入 `effect.css`、`effect.js`，调用 `LibraryTagInput.mount(root, config)`，root 使用 `.library-tag-input`，`data-appearance="light|dark"`。config 支持 defaultValue、value/onChange、transform、placeholder、max、duration（秒）、width（px）、delimiters、ignoreCase、disabled、label、closeIcon。默认 transform 去除首尾空白，空值拒绝。受控 value 存在时仅回调候选值，父级应 update({value})；`tag-input:change` 的 detail.value 包含候选数组。

实例 API：update、setValue、getValue、getConfig、reset、settle、inspect、destroy；Vue onMounted 挂载、onBeforeUnmount 销毁。destroy 断开观察器、监听器、动画及节点，同 root 重新 mount 自动销毁旧实例。

支持 Enter/分隔符/失焦提交、列表粘贴、IME、两步 Backspace、左右选择、Delete、Escape、真实关闭按钮点击/轻触、触屏取消、系统减少动态效果。上限只限制新增，调低不删除数据。非受控模式的 setValue 不触发 onChange。默认不自带图标地址，集成时传入实际存在的图标 URL；缺失时保留空按钮与可访问名称。

`app.js` 通过公共 delivery 登记代码文档与提示词，异步读取前截取当前参数、标签和主题，离线文档包含字体、OFL 许可、图标与完整组件代码。公共工作台与导航不进入交付。

验证：构建及 preview 后运行 `node scripts/tag-input.browser.cjs`；Windows 文件附件运行 `node scripts/tag-input-clipboard.browser.cjs`。报告与截图保存至 `output/tag-input/`。
