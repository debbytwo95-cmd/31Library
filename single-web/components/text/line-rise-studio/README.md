# Line-by-line Rise · 逐行上升

文字分类，标识 `line-rise-studio`。参考用户提供的 uibrik LineRise 源码：<https://uibrik.com/components/line-rise>。

Vue 3 工作台沿用公共结构，预览与交付共用 `effect.js`。使用浏览器 Range 测量真实换行，每行独立裁切，Web Animations API 将内容由 `translateY(100%)` 升至原位，缓动 `cubic-bezier(.23,1,.32,1)`。无需 React、Tailwind 或第三方运行库。

默认文字为 “Good interfaces reveal themselves one line at a time.”，字号 32px、宽度 13em、行高 1.4、单行时长 0.45s、行间延迟 0.08s。文本、字号、宽度、时长和延迟可调。字体遵循仓库的 Inter Semibold / Noto Sans SC 回退规范。

初始完整静止显示；真实悬停、点击、触屏轻触或 Enter／空格重播。移出、取消、失焦、隐藏、参数更新、尺寸及字体变化恢复完整文字；减少动态效果时直接显示。无自动演示或闲置循环。

调用 `LibraryLineRise.mount(root, config)` 返回 `play/reset/update/destroy`；重复挂载清理旧实例，多个实例独立。文本以 textContent 写入，按字素测量中英文与 emoji，宽度变化重新分行。复制、下载和提示词使用同一参数快照；HTML 下载内嵌字体及许可，可离线打开。

从仓库根目录运行 `npm run dev`，访问 `/single-web/components/text/line-rise-studio/`；构建预览使用 `/31Library/single-web/components/text/line-rise-studio/`。
