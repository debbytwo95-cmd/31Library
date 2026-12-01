# Fan Gallery · 扇形画廊

分类：gallery。组件来源：https://reactdrops.dev/r/fan-gallery.json 。参数参考：https://reactdrops.dev/components/gallery/fan-gallery 。使用用户指定的 `npx shadcn@latest add` 安装，保留原 React 组件、六种入场、精确弹簧、固定槽位命中及响应式拟合。默认参数见 effect.tsx，保留指定配置与 showTitle=false。默认使用公共 assets/images 的五张图片，内容编辑可选该目录实际存在的全部 12 张图片，已登记使用位置。

先在仓库根目录运行 `npm ci`、`npm run dev`，访问 `http://127.0.0.1:8080/single-web/components/gallery/fan-gallery-studio/index.html`。`Studio.vue` 是 Vue 工作台，`dist/` 保留已构建的 React 效果引擎。修改该效果的 TypeScript 源码后，在本项目目录运行 `npm install`、`npm run check`、`npm run build`；网站发布仍需在仓库根目录执行 `npm run build`。

React：导入 components/fan-gallery，传入 items 和参数。静态：引入 dist/fan-gallery.css 与 JS，调用 `LibraryFanGallery.mount(element, config, items)`，返回 update/play/replay/finish/reset/getConfig/destroy。reset 恢复默认值并显示静止终态，移除前 destroy；重复 mount 自动清理旧实例。原 React ref.reset 保留为关闭状态，ref.finish 为展开终态。

静态适配器可接收第四个参数 playButton，绑定主动重播，destroy 同时解绑。手动触发配置的复制代码、离线示例及 React Example.tsx 都带最小播放按钮。

滚动入场默认 trigger=scroll、viewportStart=75、once=true。普通参数实时更新，不重播；选择预设或入场方式后重播，“重新入场”按钮也可主动播放。播放选择包含挂载时、视口、手动与悬停 / 聚焦。封面手动触发模式直接展示静止扇形，只保留真实指针选择；鼠标移出复位。支持聚焦、方向键、Home/End、Escape，触屏轻触选中、外侧轻触清除；减少动态效果直接终态。窗口失焦、pointercancel 清除交互，隐藏文档结束入场。

参数按动效、播放、外观、图片分组。`controls.js` 是真实 Vue 模板与 DOM 控制器共用的参数定义；`ParameterRange.vue` 提供原生滑块与可直接编辑的数值输入，范围和步长均按参考页实测。直接输入保留精度，滑块与方向键按步长调整；Enter 提交、Escape 恢复最近有效值，空值恢复有效参数，越界值提交时限幅。六个预设为 Classic fan、Tight stack、Wide arc、Flat row、Square prints、Springy；保持当前卡宽、数量、入场与播放设置，手动改参后显示 Custom。

卡片数量支持所有 1–15 的整数；减少和增加数量时以中间卡片为基准保留已应用图片及编辑草稿。图片路径有待应用状态，点击“应用图片”才更新预览和交付；只接受公共图片库中实际存在的资源，并同步 alt 描述。“重置图片”恢复默认五张，不改变动效参数；全局重置恢复默认参数、数量和图片，保留主题及页签。

独立方向开关启用 viewportStartUp，默认取 100 - viewportStart；上下入场线均从视口顶部量起，关闭后省略可选上行参数。按住入场线滑块或使用方向键时显示两条视口辅助线，释放、取消、失焦或离开页面后清理。窄屏显示实际拟合间距和缩放比例，请求值仍保留在交付中；代码页签隐藏期间不报告零宽度拟合。

本地改动：为播放控制器补充外侧触屏、窗口失焦、操作取消、文档隐藏的清理；finish 与 reset 清除聚焦偏移；finish 标记已播放，防止重置后滚动观察器重新入场。适配器 reset 保留宿主的 onLayout 回调。原几何与六种入场保持不变。

复制代码与下载包嵌入同一组图片和 React 运行时，示例可离线打开。源码包包含当前参数的 Example.tsx、组件及构建文件与许可。示例不依赖图标和字体，沿用宿主字体。

在异步读取交付资源前截取参数、主题与已应用图片；未应用草稿和工作台控件不进入组件交付。网站构建后运行 `npm run test:browser`，本项目补充验证运行 `node scripts/fan-gallery-controls.browser.cjs` 和 `node scripts/fan-gallery.browser.cjs`（默认访问 8181 的 Vite 构建预览）。单元测试从真实 Vue SSR 模板读取控件，不维护第二份 HTML。

Vue 页面、外部控制器及交付资源使用同一构建版本缓存键；controls.js 从 app.js 的模块 URL 继承该版本。避免新版模板混用旧缓存控制器，重复生成参数和破坏 label / ID 关联。缓存回归使用 `node scripts/fan-gallery-cache.browser.cjs`。

保留 LICENSE.reactdrops.txt、React 和 ReactDOM MIT 许可。ReactDrops Component License 1.0 对组件库、可复用源码包等再分发有限制；本地安装不会提交、推送或发布。图片仅供界面演示。
