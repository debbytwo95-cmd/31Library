# Depth Field · 纵深图场

分类：Components / Gallery。来源：ReactDrops `depth-field` 1.4.19。
使用用户指定的 `npx shadcn@latest add https://reactdrops.dev/r/depth-field.json` 安装四个原文件；未修改原始空间构造、投影、DOM 渲染及 React 时钟。

## 预览与构建

先在仓库根目录运行 `npm ci`、`npm run dev`，打开 `http://127.0.0.1:8080/single-web/components/gallery/depth-field-studio/index.html`。`Studio.vue` 是 Vue 工作台，`dist/` 保留已构建的 React 效果引擎。修改该效果的 TypeScript 后，在本目录运行 `npm install`、`npm run build`、`npm run check`；网站发布仍需在仓库根目录执行 `npm run build`。

默认使用用户给定配置（speed 5、entryBurst 70、entryDuration 2.8、scrollBoost 50、rotationSpeed 11、spread 12、depth 96、count 36、imageSize 3.8），连续自动穿行与逆时针旋转。默认 showText=false，隐藏中央标题、副标题与两个按钮；图片解码后从空场入场。封面仅真实悬停播放，移出回静态。重置恢复默认参数并暂停，保留主题与页签。

六张公共 JPEG：apple-gradient-blur、orange-petals-macro、face-orange-petals-blur、white-flower-motion-blur、coral-bloom-grain、doves-orange-silhouette。字体栈保留指定值，由本地 Inter Variable 回退；Plus Jakarta Sans 不在仓库内。可选文案开启后，按钮主链接改为 `../../index.html`，兼容仓库子路径；离线示例改为示例内锚点。

## 接入与交付

React 项目导入 components/depth-field.tsx（自动加载 CSS），传入 images 和配置。静态项目引入 dist/depth-field.css、dist/depth-field.js；调用 LibraryDepthField.mount(element,config,images)。返回 update、pause、resume、replay、reset、setVisible、getConfig、destroy。多实例独立，重复挂载自动销毁旧实例，卸载前调用 destroy。

三种交付均在读取异步资源前截取参数及主题。复制代码只含效果结构、CSS、React/ReactDOM 生产包和初始化代码；图片及字体以 data URI 内嵌。源码包增加四个原组件文件、当前 Example.tsx、adapter、构建配置与许可；index.html 可离线直接打开。重建源码需要 Node 与 npm，浏览器运行无需外部依赖。

## 许可

保留 LICENSE.reactdrops.txt、LICENSE.react.txt、LICENSE.react-dom.txt。ReactDrops Component License 1.0 第 3 节限制在组件库、模板或可复用源码包中再分发（包括免费分发）；本地研究后，对外分发前需要相应授权。没有自动提交、推送或发布。示例图片仅作界面演示，版权归原作者；字体遵循 Inter OFL。

## 验证

参见 verification/README.md 与仓库 scripts/depth-field.test.cjs、scripts/depth-field.browser.cjs。
