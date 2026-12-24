# 新增与维护清单

幻灯计数器专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/slide-counter.browser.cjs`，覆盖双索引滑块分类、搜索与拖动筛选、封面真实经过和移出复位、封面与标题跳转；正常动态效果下双边弹簧的拉长、中间帧、轻微过冲、反向与落定、逐位数字滚动、首尾循环、点按/拖动/键盘/触屏取消、减少动态效果、当前参数和主题交付、固定底栏、静态下载、离线已有页面双实例及销毁重挂载。Windows 原生 Ctrl+V 附件运行 `node scripts/slide-counter-clipboard.browser.cjs`。报告与截图位于 `output/slide-counter/`。

点赞按钮专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/like-button.browser.cjs`，覆盖双索引按钮分类、搜索和 press 筛选、封面真实悬停／移出复位及跳转；正常动态效果下 Bloom 圆环与七对彩点、Firework 十二粒子、数字正反滚动、只更新变化位与逐位进位、连续反转、键盘、触屏取消、减少动态效果、当前参数主题交付、固定底栏、静态下载、离线双实例及销毁重挂载。Windows 原生 Ctrl+V 附件另运行 `node scripts/like-button-clipboard.browser.cjs`；报告与截图位于 `output/like-button/`。心形使用共享 assets/icons/heart.svg，检查轮廓／填充切换、缩放回弹与离线内嵌资源。

环形图专项：构建并复用 `npm run preview` 后运行 `node scripts/donut-chart.browser.cjs`，验证双索引图表分类、搜索与筛选、封面真实悬停/复位和跳转；正常动态效果下角度变形中间帧、连续反向速度、落定、图例显隐与全环、归组增删、中心滚动计数、键盘固定和无图例路径、空数据、触屏取消与减少动态效果。检查当前参数/状态/主题交付、固定底栏、静态下载、离线已有页面双实例、受控确认/拒绝及销毁重挂载。Windows 原生附件粘贴运行 `node scripts/donut-chart-clipboard.browser.cjs`；报告、截图和公开参考源码位于 `output/donut-chart/`。

滑动日历专项：构建并复用或启动 `npm run preview` 后运行 `node scripts/calendar.browser.cjs`，覆盖双索引输入分类、搜索与筛选、封面悬停和移出复位及跳转；正常动态效果下选中盘滑移、月份连续反向与固定六周、结束和静止，日期限制、受控选择／月份、键盘跨月、Home/End和翻年、今天、本地日期、触屏取消与减少动态效果，参数主题重置、固定底栏、当前代码文档和实际提示词、静态下载、离线双实例及销毁重挂载。Windows 原生 Ctrl+V 附件另运行 `node scripts/calendar-clipboard.browser.cjs`。报告与截图位于 `output/calendar/`；公开 registry 与 motion tokens 原始资料保存在同目录。

分段控件专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/segmented-control.browser.cjs`，覆盖双索引输入分类、搜索和筛选、封面真实悬停意图及移出复位、封面和标题跳转；正常弹簧中间帧、结束和连续反转、点击及键盘循环、受控确认与拒绝、触屏取消、减少动态效果、横向溢出和渐隐、参数主题重置、固定底栏、当前文档及实际提示词、静态下载、离线双实例和销毁重挂载。Windows 原生 Ctrl+V 附件运行 `node scripts/segmented-control-clipboard.browser.cjs`，报告位于 `output/segmented-control/`。

惯性滑块专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/slider.browser.cjs`，覆盖双索引滑块分类、搜索／drag筛选、真实封面操作与复位、封面和标题跳转；正常动效下拖动跟手、轨道追赶、松手吸附、边界回弹、气泡和数字滚动、静止结束，单值／区间、间隔和重叠、键盘、触屏与取消、减少动态效果、当前参数和主题交付、静态下载、离线双实例、表单和销毁重挂载、宽窄屏与固定底栏。Windows原生Ctrl+V附件运行 `node scripts/slider-clipboard.browser.cjs`，报告、参考源码和截图位于 `output/slider/`。

弹簧单选组专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/radio-group.browser.cjs`，验证双索引输入分类、搜索与 input 筛选、封面真实悬停与移出复位、封面和标题跳转；正常动态效果下选中框与圆点的中间帧、结束、连续反向和静止，原生方向键／空格／Tab、焦点、禁用、失焦与取消、长描述即时重排、参数主题重置、固定底栏和 10px 间距、当前选择与参数的代码文档及实际提示词、静态下载、离线双实例、原生表单提交／reset、受控选择确认与拒绝、动画中销毁重挂载、390px 触屏取消及减少动态效果。Windows 原生 Ctrl+V 附件另运行 `node scripts/radio-group-clipboard.browser.cjs`。报告与截图位于 `output/radio-group/`；参考 TSX/CSS 与 motion tokens 原始资料保存在 `output/radio-group-reference.json` 和 `output/radio-group-motion-reference.json`。

滚动分页专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/pagination.browser.cjs`，验证双索引导航分类、搜索与筛选、封面真实悬停及复位、标题和封面跳转；正常动态效果下的胶囊滑动、双向按位数字滚动、固定宽度与末端换槽、跳页框展开／提交／取消、边界禁用、键盘与真实触屏、减少动态效果、参数主题重置及固定底栏、当前状态交付、静态下载、离线双实例和受控模式、动画中销毁重挂载。Windows 原生 Ctrl+V 附件运行 `node scripts/pagination-clipboard.browser.cjs`。报告和截图位于 `output/pagination/`；省略号使用公共 `assets/icons/dots.svg`（参考组件的 Tabler IconDots），同时核对封面、详情和离线交付的图标、主题颜色及 MIT 许可。

折叠面包屑专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/collapsing-breadcrumb.browser.cjs`，覆盖双索引导航分类、搜索和筛选、封面真实悬停及复位、封面与标题跳转；正常弹簧展开中间帧、逐项错峰、落定与反向收拢、自然宽度测量、边缘渐隐、键盘焦点与 Escape、原生触屏横向滚动及取消、减少动态效果、参数主题重置、固定底栏、当前参数交付、静态文档下载、离线双实例及销毁重挂载。Windows 原生 Ctrl+V 附件运行 `node scripts/collapsing-breadcrumb-clipboard.browser.cjs`，报告与截图位于 `output/collapsing-breadcrumb/`。省略号图标缺失时按规范保留可操作空位，不绘制替代图形。

飞入手写输入专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/type-fighter.browser.cjs`，覆盖双索引分类、搜索与筛选，封面真实输入与移出复位，正常动态效果下的并发字符飞入、模糊衰减、落点火花、轻弹及静止结束，手写路径逐笔进度与结束，原生选区编辑、撤销重做、中文／表情粘贴、IME 事件序列、手写选区定位、长文本滚动、模式切换、取消与减少动态效果；检查当前参数／内容／主题提示词与代码文档、静态下载、离线双实例及动画中销毁重挂载、固定底栏、390px 触屏与布局。另运行 `node scripts/type-fighter-ime.browser.cjs`，用浏览器原生 IME 协议验证中文候选变化不播放、确认后两种模式均播放、非可信结束事件的兼容、连续词组、中英混输、选区替换、取消与减少动态效果；不能只用合成 DOM 事件证明中文输入有效。Windows 原生附件运行 `node scripts/type-fighter-clipboard.browser.cjs`。报告与截图位于 `output/type-fighter/`。手写笔画按公开预览独立近似重绘，未获取 Pro 源码；中文保留原字逐字揭示，每字至少 160ms，不声称真实笔画书写。

标签输入专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/tag-input.browser.cjs`，覆盖双索引输入分类、搜索与筛选、封面真实输入和移出复位，正常动效下的镜像文字转移、标签底色生长、退出缩小模糊、布局补位、重复轻推、折行高度及结束；另测键盘选择删除、真实列表粘贴、IME、禁用与减少动态效果，当前标签／参数／主题交付、静态下载、独立离线双实例、受控值／transform、动画中销毁与重挂载、宽窄屏和触屏取消。Windows 附件粘贴另运行 `node scripts/tag-input-clipboard.browser.cjs`。报告和截图位于 `output/tag-input/`。

通知铃铛专项：构建并启动或复用 `npm run preview` 后，运行 `node scripts/notification-bell.browser.cjs`，检查双索引的按钮分类、搜索与筛选、封面真实移入及复位、正常摆铃／铃舌／声波／数字上卷、清零吞入和静止结束、连续反转、键盘与触屏取消、主题与参数重置、固定底栏、当前代码文档及实际提示词、静态下载、独立双实例与销毁重挂载、减少动态效果及资源请求。图标使用用户提供的 `assets/icons/bell-ringing-02.svg`，专项核对预览与独立交付使用相同路径和 1.5 描边。Windows 原生附件另运行 `node scripts/notification-bell-clipboard.browser.cjs`；报告与截图位于 `output/notification-bell/`。

渐变区块转场专项：构建并启动或复用 `npm run preview` 后，运行 `node scripts/gradient-section.browser.cjs`。覆盖双索引组件导航与区块转场分组、搜索和筛选、封面真实移入及复位、正常滚动转场的初态／中间态／末态和反向回溯、键盘与触屏、参数主题重置、当前参数代码文档和实际提示词、静态下载、离线双实例隔离与销毁、减少动态效果、宽窄屏和固定底栏。Windows 原生 Ctrl+V 附件另运行 `node scripts/gradient-section-clipboard.browser.cjs`。结果位于 `output/gradient-section/`。并行制作时可用 `npm run build -- --outDir output/gradient-section/site` 建立独立构建，按实际预览端口运行 `node scripts/gradient-section.browser.cjs <HTTP根地址> output/gradient-section/site`，全站复核可运行 `npm run test:browser -- output/gradient-section/site`。

热光标志专项：构建并复用或启动 `npm run preview` 后运行 `node scripts/heater-logo.browser.cjs`。覆盖双索引背景分类、搜索、筛选、封面真实移入与复位；按原参考 20 行、78% 基准粗细、77% 渐变校验真实 GPU 像素，并隔离验证轮廓辉光、横向拖光长度与暗红环境投光；验证 62.53ms 错峰、暗红细丝点火与长粗、全部长齐后继续升温、2.56s 结束、重播及取消，以及键盘、触屏取消、减少动态效果、参数与主题、固定底栏、当前参数交付、静态下载、离线双实例及销毁重挂载。原参考控制值与公式见项目内 `REFERENCE.md`。Windows 原生附件粘贴另运行 `node scripts/heater-logo-clipboard.browser.cjs`；报告与截图位于 `output/heater-logo/`。

液态渐变按钮专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/shader-button.browser.cjs`。覆盖双索引搜索、分类和交互筛选、封面默认持续流动及真实悬停，WebGL 2 正常动态画面、收暗过渡、移出不重置、暂停与恢复，键盘和触屏取消、参数与主题重置、代码文档下载与提示词、离线 HTML、双实例与销毁、减少动态效果及窄屏布局。Windows 附件粘贴另运行 `node scripts/shader-button-clipboard.browser.cjs`。报告与截图位于 `output/shader-button/`。

战术按钮专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/tactical-button.browser.cjs`。覆盖双索引搜索、分类筛选、封面真实悬停与复位、四角错峰运动、底板内收与解码结束、键盘及触屏取消、参数与主题重置、代码文档和提示词、离线示例、双实例与销毁、减少动态效果及窄屏布局。Windows 原生附件粘贴另运行 `node scripts/tactical-button-clipboard.browser.cjs`。报告与截图位于 `output/tactical-button/`。

字符光场图片专项：先 `npm run build`，再运行 `node scripts/ascii-field.browser.cjs`。覆盖本地图片上传、正常波动与暂停、显示方式／反相／对比度、损坏文件保留原图、当前图片和参数的代码文档、离线双实例、清除与重置、390px 触屏及减少动态效果。报告与截图位于 `output/ascii-field/`。

字符影像专项：先 `npm run build`，再运行 `node scripts/ascii-media.browser.cjs`（自行以 `/31Library/` 子路径提供构建产物；也可传入预览地址）。覆盖双索引、静止封面的真实指针拨散与复位、默认深色配色、载入动效从散点、汇聚、扫描、闪亮、亮波到静止的完整顺序、重播与循环、主体充满取景、主体与背景的墨量对比、更换三类图片与透明 PNG、损坏及不支持的文件、真实 WebM 上传的逐帧跟随与暂停、拨散后完全复原、当前参数的代码文档（视频内嵌当前帧）与提示词、重置、离线示例与补充视频、双实例和销毁、减少动态效果及 390px 触屏。报告与截图位于 `output/ascii-media/`。

弧环画廊专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/arc-ring-gallery.browser.cjs`。覆盖双索引搜索、分类与筛选、封面真实经过及移出复位，截图默认值、纯图片默认自动播放与速度、拖拽暂停及松手惯性恢复、滚轮、键盘、取消和降动效，当前参数代码文档与提示词、静态站文档下载、Windows 原生文件粘贴、离线双实例及销毁、窄屏真实触屏与纵向滚动。报告及截图位于 `output/arc-ring-gallery/`。

弧流画廊专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/arc-flow-gallery.browser.cjs`。覆盖双索引搜索、分类与筛选、封面真实经过流动及移出复位，WebGL 渲染与 12 张图片加载，打开时自动播放圆环开场的圆环／收拢／展开阶段及底色淡出、开场后自动流动，重播与关闭打开时开场，拖拽惯性、滚轮卡片带判定、方向键步进与 Home，点击放大与 Escape／关闭收回，自动流动开关与方向，当前参数代码文档与提示词、静态站文档下载、Windows 原生文件粘贴、离线双实例及重挂载销毁，减少动态效果和窄屏真实触屏与纵向滚动。报告及截图位于 `output/arc-flow-gallery/`。

悬挂轮播专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/hanging-carousel.browser.cjs`；挂链与摆动模型测试为 `node --test scripts/hanging-carousel.test.cjs`（已纳入 `npm test`）。覆盖默认隐藏文字（挂链居中、读屏播报、滚轮与按键切换）及「显示文字」开关，双索引分类、搜索和滚动筛选、封面移入摆到下一项及移出摆回静止、封面与标题跳转、未靠近的卡片之间不连接、绳子随指针远近由细线长粗或变细、细颈与绳端等宽并随绳倾斜、指针静止时停止循环、远离后变细断开，真实列表悬停的单步移动、过冲摆动与静止时间、挂链到位后才更换文字、快速扫过与中途反向不排队、滚轮限速且不滚动页面、方向键与 Home／End、点击上下卡片、指针风动、只写 transform 且无逐帧布局、当前参数提示词与代码文档、离线 HTML、双实例隔离与销毁、减少动态效果只做透明度淡入（绳子出现时不由细变粗），以及 390px 窄屏布局、真实轻触切换和纵向页面滚动。报告与截图位于 `output/hanging-carousel/`。

波浪轮播专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/waveflow-carousel.browser.cjs`。覆盖双索引分类、搜索和筛选、封面移入播放及移出复位、纯图片双排自动轮播、正常拖拽与惯性收敛、键盘、取消、减少动态效果、当前参数代码文档与提示词、离线 HTML、双实例隔离和销毁，以及窄屏真实触屏拖拽和松手恢复。报告与截图位于 `output/waveflow-carousel/`。

字符光冕专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/glyph-corona.browser.cjs`。覆盖双索引、封面悬停流转与移出停帧、指针拖尾、点击与键盘涟漪、详情默认光线流转及开关、按钮触发的开场、关闭流转后空闲不逐帧绘制、标志形状切换、降动效、当前参数三种交付（含内嵌标志）、离线 HTML、双实例与销毁及窄屏触屏；报告与截图位于 `output/glyph-corona/`。

拨弦下划线专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/plucked-underline.browser.cjs`。覆盖双索引、真实指针拨弦与宽度调音、固定路径的负向振荡及收起、键盘与触屏取消、降动效、当前参数三种交付、离线 HTML、双实例和销毁；报告与截图位于 `output/plucked-underline/`。

里程表数字专项：构建并复用或启动 `npm run preview` 后，运行 `node scripts/odometer-browser.cjs`。覆盖双索引、普通动效的滚动与模糊、进位与收拢、参数交付、离线 HTML、多实例与销毁、减少动态效果及手机触屏；结果见 `output/odometer/report.json`。

颜色选择器专项：构建并复用或启动 `npm run preview` 后，运行 `node scripts/color-picker-browser.cjs`；颜色转换与透明度对比度测试为 `node --test scripts/color-picker.test.cjs`（也纳入 `npm test`）。双索引、正常动效、触屏取消、交付及多实例验证结果见 `output/color-picker/report.json`。

执行依据为 [STANDARDS.md](./STANDARDS.md)、[DESIGN.md](./DESIGN.md) 与 [NAMING.md](./NAMING.md)。状态反馈及完整响应式规则仍待后续补充。

每次让 AI 复刻效果时，可复制[效果复刻指令模板](./REPLICATION.md)，其中包含登记、同步索引、双入口跳转及仓库子路径验证要求。

## 新增项目

金额输入专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/amount-pad.browser.cjs`，覆盖双索引输入分类、搜索与 input 筛选、封面真实键入和移出复位、数字落入及逗号滑动的正常弹簧中间帧、超限红字和提示结束、小数精度、退格与错峰清空、12 位限制、缩放与恢复、实际粘贴、失焦及取消、减少动态效果、参数与主题、固定底栏及 10px 间距、当前参数提示词和代码文档、静态下载、离线双实例与销毁重挂载，以及 390px 触屏与布局。Windows 原生文档附件粘贴运行 `node scripts/amount-pad-clipboard.browser.cjs`；截图与报告位于 `output/amount-pad/`。

组合搜索框专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/combobox.browser.cjs`，覆盖双索引输入分类、搜索与 input 筛选、封面真实移入展开、点击选择和移出复位，正常动态效果下面板弹出、高亮滑动落位、箭头旋转与淡出关闭的中间帧，行内补全与 Tab 接受、Enter 选择、键盘导航与 Escape 恢复、新建选项、多选标签与勾选描边、Backspace 及移除按钮、异步防抖骨架与淡化旧结果、上方展开、宽度、深色主题、禁用、固定底栏、当前参数提示词和代码文档、离线双实例与销毁重挂载、减少动态效果，以及 390px 触屏与布局。截图与报告位于 `output/combobox/`。

柱镜照片卡片专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/lenticular-card.browser.cjs`。覆盖双索引卡片分类、搜索与 hover 筛选，封面真实移动及回正，正常弹簧与三图换帧，键盘、触屏取消、减少动态效果、参数与主题重置、固定底栏、离线代码文档与双实例销毁。Windows 原生文件粘贴另运行 `node scripts/lenticular-card-clipboard.browser.cjs`。结果位于 `output/lenticular-card/`。

价格切换专项：构建并启动或复用 `npm run preview` 后，运行 `node scripts/price-switch.browser.cjs`，验证双索引的输入分类、搜索及 press 筛选，封面真实悬停及回位，Free／Monthly／Annual 三态和正常弹簧的展开、滑动、结束与复位，连续反转、键盘、触屏取消和减少动态效果，当前参数文档及提示词、静态下载、离线双实例及销毁、宽窄屏与固定底栏。Windows 原生文件粘贴另运行 `node scripts/price-switch-clipboard.browser.cjs`。结果位于 `output/price-switch/`。

滚动链接专项：构建并启动或复用 `npm run preview` 后，运行 `node scripts/roll-links.browser.cjs`。覆盖双索引的分类、搜索、封面真实交互和跳转；正常弹簧的逐字错峰、结束与回滚；键盘、触屏取消、减少动态效果、参数与三种交付、离线示例、窄屏长菜单及双实例销毁。报告与截图位于 `output/roll-links/`。

1. 判断属于组件、区块或实验室，确定稳定英文标识；同结构的参数变化保留在项目内部。
2. 组件放在 `single-web/components/<分类>/<项目>/`；新分类先建立分类目录，空分类保留 `.gitkeep`。在项目内建立轻量入口 `index.html`、Vue 工作台 `Studio.vue`、独立效果实现和必要资源；参考相邻项目的 `data-page`、`data-root` 与模块入口。预览与导出调用同一效果实现。
3. 在 `assets/catalog-data.js` 登记项目名称、实际交互和技术标签、简介、来源及初始封面高度，再运行 `node scripts/sync-catalog.mjs`，按文件夹同步路径、分类及 `assets/catalog-categories.js`；新分类可在生成清单中补充中文展示名，下一次同步会保留。项目自带预览服务启动时自动同步。无法确认的来源如实标记。
4. `src/SiteApp.vue` 自动组合公共导航及页脚，`Studio.vue` 不重复创建外框。复用 `src/components/` 的工作台组件，特有操作通过插槽提供；通过 `useStudioRuntime` 按顺序接入效果和交付脚本。HTML head 同步加载 `assets/cover.js`、`assets/site-motion.js`（标记 `vite-ignore`），封面样式引用 `assets/cover.css`，公共外框引用 `assets/site.css`。封面只保留主体，真实操作触发，移出后静止。
5. 通过 `assets/delivery.js` 登记交付：`bundle()` 在异步读取资源前取得当前参数，返回组件结构、隔离样式和初始化逻辑；`prompt()` 描述同一组参数、单位、依赖和操作约束。下载为源码包时，`bundle(true)` 同时返回必要文件及许可。
6. 详情页说明输入能力、依赖、最少接入步骤，以及 `reset()`、`destroy()` 等实际提供的操作；没有可调参数时不增加空面板。
7. 参数区使用 `.settings` 与关联原生输入的 `label`；`useStudioRuntime` 在页面挂载后自动接入 `assets/property-controls.js`，样式由公共外框导入，统一滑块、开关、下拉、文本和颜色属性外观。使用 `SettingsHeading` 时，动态状态放入默认插槽，特殊工具栏操作放入 `StudioToolbar` 插槽，不丢失控件 ID 或事件。程序修改滑块值时同步原有 `--progress`，或提供 `input` / `change` 及预设、重置入口，使公共进度同步。
8. 背景分类使用 `data-category="background"`；公共外框会按 URL 中的分类目录同步标记。背景铺满圆角预览面板，外层浅灰模块仍保留 20px 留白。
9. 公用工作台基础样式放在 `assets/workbench-base.css`，字体、图标与共用示例图片放在 `assets/fonts/`、`assets/icons/`、`assets/images/`。项目只维护自身效果和必要的布局差异，不从其他项目目录借用公共样式或字体。

10. 所有图标均从仓库根目录的 `assets/icons/` 选取实际存在且含义匹配的资源，并使用相对 URL。需要的图标缺失时留空，等待用户补充；不自行绘制，不使用其他图标库、Emoji、Unicode 符号、CSS 图形或临时 SVG 替代，不创建不存在的资源引用。保留必要布局空间、文字及可访问名称；代码文档与下载示例同步遵循此规则，详见 `DESIGN.md` 的“图标”一节。

## 修改、改名与删除

- 修改效果：同时核对默认值、封面、详情预览、代码文档、示例与提示词。公共实现修改后检查所有调用项目。
- 改名或迁移：同步登记、浏览器标题、详情标题、交付名称、资源引用和说明；迁移路径时处理旧入口。
- 删除：清理索引与关联入口，再核对资源使用者，不能删除其他项目仍在使用的字体、图标或脚本。
- 普通迭代由 Git 保存；需要并列收录的不同设计使用有意义的名称。

## 发布前检查

```powershell
npm run check
npm test
npm run build
npm run test:browser
npm --prefix single-web/components/button/magnetic-button-studio run check
npm --prefix single-web/components/button/icon-button-studio run check
npm --prefix single-web/components/button/curve-fill-button-studio run check
npm --prefix single-web/components/slider/scrubber-studio run check
node scripts/sync-catalog.mjs --check
node scripts/catalog-structure.test.mjs
node scripts/check.mjs
node scripts/runtime.test.cjs
node scripts/tab-pill.test.cjs
node scripts/word-roll.test.cjs
node scripts/pixel-word-swap.test.cjs
node scripts/weight-wave.test.cjs
node scripts/scrubber.test.cjs
node scripts/delivery.test.cjs
node scripts/prompt-copy.test.cjs
node scripts/curve-fill.test.cjs
node scripts/ascii-field.test.cjs
node scripts/design.test.cjs
```

日常制作在仓库根目录运行 `npm run dev`，默认地址为 `http://127.0.0.1:8080/`。检查仓库子路径时，先 `npm run build`，另开终端执行 `npm run preview`，再运行 `node scripts/check.mjs http://127.0.0.1:8181/31Library/`。不要用静态服务直接托管 Vue 源码。构建后 `npm run test:browser` 自行启动仅提供真实文件的临时 HTTP 服务，在 `/31Library/` 与另一仓库子路径检查全部工作台，结果和截图写入 `output/vue-migration/`；Windows 使用 Edge，其他系统需先安装 Playwright Chromium。

该完整浏览器回归设置禁用后台联网与遥测的浏览器启动参数，仅允许测试页面访问本机回环地址；页面外部请求直接中止，来源记录在报告的 `blockedExternalRequests` 中，测试期间不临时加载远程资源。页面拦截不覆盖宿主或浏览器运行时的独立网络连接；如果自动审批仍检测到外部遥测，应停止并注明完整回归未完成。网站索引的介绍区检查无悬停局部聚拢与游移、真实悬停吸附方向、自动吸附与鼠标重叠及快速反向移动时的规则点距和无折叠形变、移出后继续流动、隐藏暂停、减少动态效果和窄屏排版，截图为 `website-hero-hover.png` 与 `website-hero-mobile.png`。

`npm test` 会先渲染真实 Vue 工作台，为现有运行时测试提供控件；单独执行 `node scripts/runtime.test.cjs` 等入口也会自动渲染。缓存位于 `.cache/`，不入库。子项目的独立 React 源码检查仍需安装对应项目开发依赖，顶层构建直接使用已入库的效果引擎。

参考包含 React、Tailwind 或 TypeScript 环境时，按 [参考技术栈与运行验收](./STANDARDS.md#参考技术栈与运行验收) 检查实际接入。独立子项目从干净安装到编译、挂载及导出均需可重复，CI 需包含对应步骤；浏览器还要在正常动态效果设置下真实触发新组件，观察运动与复位，再验证减少动态效果，不能只测静态或降动效结果。

GitHub Pages 由 `.github/workflows/pages.yml` 在 master 推送时构建发布根目录 `dist/`。首次迁移发布需配合将 Pages Source 切换为 GitHub Actions；具体步骤见 README。工作流不把构建产物提交回 master，PR 只检查，不部署。

浏览器手动检查：

- 图标来源统一为 `assets/icons/`，相对路径有效；缺失图标保持空白，无替代图标、破图或占位符号，控件文字、可访问名称与功能保留；导出中的实际图标资源可用。

- 索引搜索、筛选、封面跳转、返回后的筛选与滚动恢复。
- 封面与详情初始参数一致，无自动演示；组件自身的真实反馈保留。
- 鼠标、键盘、触屏、取消、失焦及系统减少动态效果；重置保留演示主题与页签。
- 调整一组明显不同的参数，检查代码文档和提示词，取出文档中的组件代码独立运行。
- Windows 本地通过“复制代码文档”验证 Ctrl+V 收到 `.md` 文件附件，且无浏览器下载或内联文本；静态网页验证文档下载且不改写剪贴板。取出其中的代码放入已有页面并创建两个实例，确认样式隔离、独立操作及销毁后无残留事件或动画。

- 宽屏首屏容纳标题和工作区；滚动 `.settings-scroll` 时复制提示词和下方 10px 的说明保持不动，检查长标题、首个参数、末个参数及键盘操作。窄屏保留上下布局，底栏不遮挡参数。
- 列表和各详情页的导航、页脚左右对齐，字体和内边距一致；短页与长页切换不因滚动条出现而横向跳动。

Windows 文件剪贴板由 `scripts/file-clipboard.mjs` 接入 Vite 开发与预览服务，仅接受本机、同源、携带页面令牌的文档写入请求。代码以数据写入系统临时目录，不作为脚本执行；保留临时文件供稍后粘贴。构建出的静态 HTML 不包含本机能力标记或令牌。服务重启后刷新页面。运行 `node scripts/file-clipboard.browser.cjs` 验证真实系统文件粘贴；无头浏览器隔离系统剪贴板，不能替代此检查。

脚本检查覆盖登记、链接、部分交互状态及交付逻辑；不覆盖浏览器排版、真实设备输入或 WebGL 画面。

背景详情的全屏功能在构建后运行 `node scripts/stage-fullscreen.browser.cjs`。脚本自行提供仓库子路径服务，在正常动态效果下从真实索引进入各背景效果，检查按钮对齐、原生全屏与 Esc、画布铺满与真实输入、参数和焦点保留、封面及导出隔离，以及手机视口的替代全屏、焦点约束和卸载清理。截图与报告位于 `output/stage-fullscreen/`。

共用参数颜色面板在构建后运行 `node scripts/property-color-pickers.browser.cjs`。检查所有含颜色参数的工作台、面板真实展开与拖动、格式和 Hex 双向同步、无效草稿、六位色值、重置与焦点恢复、手机视口定位、禁用与卸载，以及独立 Color Picker 的透明度和面板 ID。截图与报告位于 `output/property-color-pickers/`。

公共配色巡检：启动 `npm run dev` 后运行 `node scripts/color-audit.browser.cjs`；也可传入正在运行的构建预览地址，例如 `node scripts/color-audit.browser.cjs http://127.0.0.1:8181/31Library/`。按目录检查两个索引入口及全部详情页，切换演示明暗模式、代码页签和参数颜色面板；对可见公共界面的文字、填充、描边以及选中、开关和焦点状态检查语义色值。色域、色块和效果自身配色独立维护，不做全局灰阶替换。报告位于 `output/color-audit/`，发现偏差或运行错误时脚本失败。

黑白组件内容另运行 `node scripts/monochrome.browser.cjs`，可在末尾传入同样的构建预览地址。按 `assets/monochrome-components.json` 检查实际演示元素的文字、背景、描边和 SVG 填充，覆盖浅／深演示、悬停、焦点、重置与真实 iframe 封面。读取代码页签中的当前组件代码，在没有站点样式的独立页面运行并复查两种主题；有颜色参数时另确认自定义色仍能导出。结果写入 `output/monochrome/report.json`。检查不能只排除 `.field` 后验证外部工作台。

像素流光按钮专项：构建并复用或启动 `npm run preview` 后运行 `node scripts/pixel-button.browser.cjs`，验证双索引搜索、分类与筛选，真实封面交互及复位，悬停前后持续循环的描边及 72° / 288° 亮弧范围、偏底部与两端的 8px 外扩裁切内光晕、On Hover / Always 两种像素模式及切换、径向显现、闪烁、点击涟漪与收敛，Get Started 默认文字、键盘与 390px 触屏取消，当前参数代码文档与提示词、离线双实例与销毁、减少动态效果和资源加载。Windows 原生附件粘贴另运行 `node scripts/pixel-button-clipboard.browser.cjs`。报告与截图位于 `output/pixel-button/`。

地平线辉光专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/horizon-glow.browser.cjs`，覆盖双索引分类、搜索与筛选，封面真实移入升亮与移出回落，1142×714 参考像素对照，三条接近曲线，星云流动与冻结，参数与主题，固定底栏，当前代码文档与提示词，重置与重播，离线双实例与销毁，减少动态效果，离开视口暂停和手机触控。图层依据与对照数据见组件 REFERENCE.md；报告与截图位于 `output/horizon-glow/`。

熔炉辉光专项：构建并启动或复用 `npm run preview` 后运行 `node scripts/furnace-glow.browser.cjs`，覆盖双索引分类、搜索与筛选，封面真实移入运动与移出缓停，953×814 三个时刻的参考像素对照，两道脉冲的方向与周期，参数、文字与主题，固定底栏，当前代码文档与提示词，重置与重播，仅悬停运动，离线双实例与销毁，减少动态效果，离开视口暂停和手机触控。图层依据与对照数据见组件 REFERENCE.md；报告与截图位于 `output/furnace-glow/`。

数据马赛克专项：构建并启动或复用 npm run preview 后运行 node scripts/data-mosaic.browser.cjs，覆盖双索引分类、搜索与筛选、黑色封面真实移入运动与移出后回到首帧、两种跳转、WebGL2 七层输出、按 60fps 时钟推进的右向漂移速度、录屏亮度分布对照、追踪槽位与方点连线、光晕跟随指针、参数与主题、固定底栏、当前代码文档及提示词、重置与重播、离线双实例与销毁重挂载、减少动态效果、离开视口暂停和手机触控。图层依据与统计对照见组件 REFERENCE.md。Windows 原生文件附件粘贴运行 node scripts/data-mosaic-clipboard.browser.cjs；报告与截图位于 output/data-mosaic/。

曲面轮播专项：构建并启动或复用 npm run preview 后运行 node scripts/curved-carousel.browser.cjs，覆盖双索引分类／搜索／拖拽筛选、封面真实拖拽及移出复位、详情正常动效中的拖拽／惯性／停止、键盘、参数主题与固定底栏、实际提示词剪贴板、代码文档文件与静态下载、离线执行、已有页面双实例独立操作与销毁重挂载、减少动态效果、移动布局与真实触屏取消。Windows 原生附件粘贴运行 node scripts/curved-carousel-clipboard.browser.cjs；报告和截图位于 output/curved-carousel/。
