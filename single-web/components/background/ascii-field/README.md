# ASCII Field · 字符光场

参考 https://uibrik.com/components/ascii-field 的公开预览与属性说明（源码为付费内容，未参考）。使用原生 Canvas 2D，按画面与属性描述建立近似实现，不代表原作者代码。

在仓库根目录运行 `npm run dev`，进入“组件 → 背景”分类，或访问 `http://127.0.0.1:8080/single-web/components/background/ascii-field/index.html`。按分类调整不改变稳定路径的约定，保留原页面地址。

- `index.html`：背景组件详情；演示区在上，参数面板在下（宽屏三列、中屏两列、窄屏单列），参数行由公共 property-controls 统一样式。沿用公共 lab-workbench 与 lab 封面尺寸样式，界面归属为组件。
- `effect.js`：预览、封面与交付共用的渲染器 `mountAsciiField(root, config)`，提供 `update`、`setImage`、`play`、`reset`、`getConfig`、`destroy`；`ready` 等待初始图片解码。
- `app.js`：参数同步、重置、封面唤起与三种交付登记。
- `styles.css`：仅工作台使用的样式。

参数沿用参考组件的属性：color / colors（多色）、pattern（flow、waves、rings）、characters、cellSize、scale、density、fade、glow、twinkle、speed、seed、animate、interactive、radius、magnify、wake、background。

“图片转字符”面板支持上传或拖入 10 MB 以内的 PNG、JPG、WebP。浏览器本地读取，最长边缩至 1280px 并转为 PNG，不发送服务器，也不持久保存上传记录。图片模式按亮度与透明度生成字符，保留透镜、拖尾、涟漪及已有播放开关；新增 source（field / image）、image（内嵌 data URI）、imageFit（contain / cover）、imageInvert、imageContrast、imageMotion。图片波动只改变采样位置，不产生视频动作。生成光场模式保留原有参数；图片模式禁用不参与渲染的形态、尺度与种子。

代码文档和独立示例内嵌当前启用的图片；切回生成光场时不导出未使用的图片。提示词描述相同的图片参数，改编时需另附同一原图。`await instance.setImage(dataURI)` 解码成功后再 `instance.update({ source: 'image' })`；只接受内嵌 PNG、JPEG、WebP。新读取会取消旧读取，失败保留之前图片，销毁会取消未完成解码。清除图片返回生成光场，工作台重置清除上传并恢复默认参数、暂停动画。

按用户要求保存当前调节为默认值：行高 9px、形状尺度 0.4、辉光 0.53、闪烁 0.23、种子 28，漂移动画默认开启，其余参数保持当前值。真实指针移入显示透镜与拖尾、点击发出涟漪；关闭漂移后初始静止，重置恢复默认外观参数并暂停漂移；封面在指针移入时漂移，移出回到静止。静止透镜收敛、交互余波结束后停止逐帧绘制，离开视口或切到后台暂停。减少动态效果时不漂移、不发出涟漪。

触屏只在按住时显示透镜，并捕获当前触点；松手、取消、失焦后释放。纵向滑动仍可滚动页面。键盘聚焦光场后按 Enter / 空格，从中心发出涟漪，不模拟悬停。自定义背景开关及色板均同步至三种交付。

修改后运行 `node scripts/ascii-field.test.cjs`、`node --check` 与仓库检查脚本，并在浏览器核对三种形态、透镜、拖尾、点击涟漪、多色、窄屏布局与导出示例。专项检查覆盖默认参数、暂停时无循环、静止透镜收敛、余波衰减、触点释放、后台暂停、减少动态效果、多实例销毁，以及实际工作台参数的代码与提示词同步。

构建后运行 `node scripts/ascii-field.browser.cjs`，验证真实图片上传、正常动画和暂停、显示模式与反相、损坏文件保留旧图、内嵌图片的代码文档与离线双实例、清除及重置、390px 触屏与减少动态效果。报告与截图写入 `output/ascii-field/`。
