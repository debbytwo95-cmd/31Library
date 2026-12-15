# Hanging Carousel · 悬挂轮播

分类：组件 / 画廊。Vue 3 + Vite 工作台，原生 HTML/CSS/JavaScript，无第三方运行库。

参考：[Yousuf Soomro 发布的作品集录屏](https://x.com/YousufSoomroDev/status/2088657289410687111)，[kitesmotion 关键帧](https://kitesmotion.com/a/carousel-of-images-hanging-on-strings-687111)。按录屏逐帧测量独立实现：卡片约为画面高的 30%，相邻卡片静止倾角约 16°，单步移动约 0.3 秒，到位后约 1 秒内摆动静止，左右文字在挂链到位后才压扁淡出、淡入更换。绳子只在指针靠近两张卡片之间时出现，先是一根细线再长成取色的黏稠绳子；绳子和两端细颈的粗细随指针远近变化：指针在两卡之间时最粗，在卡片中央约一半，按录屏量得约 360px（1080px 画面）外归零，延迟约 0.4 秒变粗、0.3 秒变细，细到一根线时断开；没有靠近的卡片之间不连接，卡片边缘保持平整。绳子中段收窄，拉长或快速移动时也会变细。说明与录屏不一致时以录屏为准，绳子取图片颜色而不是说明中的深色细线。绳与卡片边缘的细颈等宽相接、颜色一致，细颈随绳子方向倾斜，过渡平滑。录屏中的“View”跟随标签、加载计数与圆环开场不属于本组件，未复刻；项目名与图片使用仓库示例内容。

容器设明确高度，引入 carousel.css 和 effect.js，再调用 `LibraryHangingCarousel.mount(root,config,items)`。items 含 src/title/category/year。支持 update、goTo、next、prev、reset（回到首项）、settle（立即静止）、getConfig、inspect、destroy，切换时派发 `hangingchange`。重复挂载自动销毁旧实例，多实例操作独立。

演示区默认隐藏文字（`showText: false`），只显示居中的挂链，切换时由屏幕阅读器播报；打开「显示文字」后显示左右两侧的编号、名称、分类、年份与右上角项目列表。一个弹簧驱动整条循环挂链（速度上限每秒 14 格）；每张卡片另有一个以上方绳点为支点的摆动弹簧，目标角度随挂链速度变化，停下后过冲并摆几下。显示文字时悬停或点击列表、滚轮（阈值 40px，每 140ms 至多一步）、点击上下露出的卡片、方向键与 Home／End 都只重设弹簧目标，中途新输入从当前位置与速度平滑转向，不排队。指针扫过卡片附近时按速度推动卡片摆动与侧移。每帧只写 transform（另有层级与隐藏切换），静止后停止循环。减少动态效果时直接切换，场景、文字与绳子的出现和断开只做透明度变化，风动关闭。窄容器中挂链移到列表左侧，文字移到底部说明栏；触屏可轻触列表或上下卡片，纵向页面滚动不受影响。

封面、预览与交付共用效果。封面移入摆到下一项，移出摆回首项。代码文档及提示词同步当前参数与主题，图片及 Inter 字体和许可内嵌，可离线使用。重置恢复默认参数并回到首项，保留主题和页签。

挂链模型测试为 `node --test scripts/hanging-carousel.test.cjs`（已纳入 `npm test`）。构建并启动预览后运行 `node scripts/hanging-carousel.browser.cjs`，报告和截图在 `output/hanging-carousel/`。
