# Lanyard Badge · 挂绳工牌

three.js 立体挂绳工牌：拖拽卡面拉动挂绳，松手后摆荡回弹；文字分层浮在卡面前方，随卡片转动和指针位置产生视差。

- 参考：<https://alert-business-169150.framer.app/>（Framer 挂绳工牌代码组件的公开预览）。依据外观与交互独立实现，未复制其源码。
- 未保留参考中的持续“微风”摆动（仓库规则：不添加闲置循环）；卡面徽记、二维码等图形不自行绘制。
- 卡面照片取自仓库 `assets/images/`，默认 `doves-orange-silhouette.jpg`，可切换为任一示例图片或无图片的渐变光环。

## 文件

| 文件 | 职责 |
| --- | --- |
| `physics.js` | 纯数值物理模型（挂扣弹簧、挂绳中点滞后、卡片三轴角弹簧、拖拽与轻推），供渲染器与测试共用 |
| `effect.js` | three.js 渲染器：挂绳扁带几何、D 形环与龙虾扣、卡片与鸡眼、画布纹理、浮字图层与输入处理 |
| `build.mjs` → `dist/lanyard-badge.js` | esbuild 将 three.js 与效果打包为单个经典脚本，暴露 `window.LibraryLanyardBadge` |
| `app.js` / `Studio.vue` / `index.html` | 工作台控制器、模板与入口 |
| `lanyard.css` | 组件样式（随交付导出） |
| `LICENSE.three.txt` | three.js MIT 许可，随交付附带 |

修改 `effect.js` 或 `physics.js` 后需重新构建并提交 `dist/`：

```powershell
npm --prefix single-web/components/card/lanyard-badge-studio install
npm --prefix single-web/components/card/lanyard-badge-studio run build
npm --prefix single-web/components/card/lanyard-badge-studio run check
```

## 接口

`LibraryLanyardBadge.mount(root, config)` 返回 `update(config)`、`getConfig()`、`reset()`、`release()`、`destroy()`。多实例独立；静止时不运行动画帧。需要 WebGL。
