# Like Button · 点赞按钮

分类：按钮；稳定标识：`like-button-studio`。

来源为用户提供的 React / Framer Motion / Lucide Heart TSX 附件，未提供来源链接和 CSS。数字 420ms、曲线与 40ms 位延迟取自附件；Bloom/Firework 的粒子轨迹、图标缩放时间及表面样式依据代码描述补齐，未将其描述为已观察到的原版样式。适配 Vue 3 + Vite 工作台及原生独立运行时，不需要 React、Tailwind 或 Framer Motion 依赖。

心形使用用户补充的共享 `assets/icons/heart.svg` 原始路径，20px 尺寸。未点赞显示轮廓，点赞填充当前配色并缩放回弹；封面、预览及交付共用同一资源。独立文档内嵌原 SVG，无外部图标请求。

默认 start=1300、effect=Bloom、burst=50%、color=Red、corner=22px。仅真实操作触发；封面移入播放一次、移出复位。按钮 44px，Inter 15px/600、行高 1、字距 -0.02em。

接入含原心形 SVG 的完整 `.library-like` 容器、`button.css` 与 `effect.js`，调用 `LibraryLikeButton.mount(root, config)`；API 包含 update、reset、setLiked、settle、getConfig、getState、destroy，事件 `library-like-change` 与回调 onChange。减少动态效果不播放位移或粒子。重复挂载自动销毁旧实例。页面只演示本地点赞，不提交请求。

代码文档内嵌相同 CSS、运行时、当前参数、主题、原心形 SVG 和 Inter 字体及 OFL 许可，可离线运行。独立代码不含工作台与封面行为。

验证：`node scripts/like-button.browser.cjs`；Windows 文件附件粘贴：`node scripts/like-button-clipboard.browser.cjs`。先构建并启动 `npm run preview`，结果写入 `output/like-button/`。
