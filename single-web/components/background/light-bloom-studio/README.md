# Light Bloom · 边缘光晕

组件 / 背景，标识 `light-bloom-studio`。基于用户粘贴的 Originkit Light Bloom React / TypeScript 源码，未附公开来源链接或许可文件。保留原始 WebGL 片元着色器，移除 React 外壳并适配现有 Vue 3 + Vite 工作台，无新增依赖。

`effect.js` 提供独立 `mountLightBloom(root, config)`，封面、详情和离线交付共用；`Studio.vue` 为实际模板，`app.js` 管理参数和公共交付。封面、详情与导出默认采用参考中的黑色背景，保留浅色白底切换。其他默认参数沿用参考；四向出光、柔光与光束为同一组件变体。按用户明确要求，封面、详情和导出默认自动播放连续呼吸与光束漂移，鼠标移出后光源居中、提亮恢复，背景继续播放。

鼠标进入／移动，触屏或笔按住移动，键盘聚焦后按住 Enter／空格激活。释放、取消、失焦、隐藏页面和重置可复位；减少动态效果保留即时光源定位及提亮。上下出光跟随 X，左右出光跟随反向 Y。无需图片、图标、字体及网络资源；导出 HTML 可直接离线打开，要求浏览器支持 WebGL。

实例提供 `getConfig()`、`update(patch)`、`reset()`、`play()`、`pause()`、`destroy()`。`reset()` 清除交互并暂停，`play()` 恢复；工作台重置另外恢复默认参数，保留主题及页签。多实例独立，重挂载先销毁旧实例，销毁释放事件、观察器、动画帧、着色器、程序和缓冲。离开视口、页面隐藏时暂停，返回可见后恢复，减少动态效果时停止自动播放。工作台重置暂停，点击“实时预览”恢复。

参数单位和交互细节见工作台“原理与使用”。开发在根目录运行 `npm run dev`，生产子路径检查使用 `npm run build`、`npm run preview`。专项真实浏览器验证：`node scripts/light-bloom-browser.cjs`；报告与截图位于 `output/light-bloom/`。
