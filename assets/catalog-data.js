/* Project metadata; paths and category IDs follow the component folders. */
window.LibraryCatalog = [
  {
    "id": "curved-carousel-studio",
    "section": "components",
    "category": "gallery",
    "title": "Curved Carousel · 曲面轮播",
    "interactions": [
      "drag",
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "图片沿曲面透视展开，真实拖拽驱动循环接续，松手惯性逐渐收敛。",
    "source": "用户提供 Framer CurvedCarousel 模块：https://framer.com/m/CurvedCarousel-6Vfn6S.js@CFLWGhRLCdNq6k2tnwOY 。2026-12-15 读取公开源码，沿用逐列非线性投影公式、透视与纹理循环算法，适配原生 Canvas 运行时与 Vue 3 工作台；按仓库要求关闭自动播放、使用共享图片及浅色封面。",
    "keywords": "曲面 弧形 轮播 图片 拖拽 惯性 curved carousel canvas projection",
    "previewHeight": 360,
    "href": "./single-web/components/gallery/curved-carousel-studio/index.html"
  },
  {
    "id": "slide-counter-studio",
    "section": "components",
    "category": "slider",
    "title": "Slide Counter · 幻灯计数器",
    "interactions": [
      "drag",
      "press",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS",
      "Web Animations API"
    ],
    "description": "数字逐位滚动，细线滑块的前沿先行、后沿跟进，轻微回弹后落定；点按、拖动或键盘循环翻页。",
    "source": "Tobia Donadon Construct Design Slide counter：https://www.tobiadonadon.com/projects/construct/design?kind=component&block=slide-counter。2026-12-15 操作公开预览与可见样式，依据公开双边弹簧片段独立实现：前沿420、后沿150、阻尼比0.72，数字620ms与十位70ms延迟。完整React源码为付费内容，未获取。适配Vue3+Vite、浅色封面与Inter数字，不继承自动演示。",
    "keywords": "幻灯 计数器 分页 轨道 滑块 数字 滚动 弹簧 毛毛虫 slide counter odometer caterpillar scrub navigation",
    "previewHeight": 280,
    "href": "./single-web/components/slider/slide-counter-studio/index.html"
  },
  {
    "id": "like-button-studio",
    "section": "components",
    "category": "button",
    "title": "Like Button · 点赞按钮",
    "interactions": [
      "press",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS",
      "Web Animations API"
    ],
    "description": "点赞绽放圆环彩点或抛射烟花，计数只滚动变化位数；取消时反向回落，心形在轮廓与填充间切换。",
    "source": "用户提供 React / Framer Motion / Lucide Heart TSX 附件，未提供来源链接与 CSS。420ms 数字滚动、曲线和40ms逐位延迟取自源码；Bloom/Firework 样式与粒子时间曲线按源码阶段补齐，适配 Vue 3 工作台与独立 Web Animations API 运行时。心形使用用户补充的共享 assets/icons/heart.svg 原始路径，预览、封面及交付一致。",
    "keywords": "点赞 喜欢 心形 计数 翻滚 彩点 烟花 like heart bloom firework confetti roll counter",
    "previewHeight": 280,
    "href": "./single-web/components/button/like-button-studio/index.html"
  },
  {
    "id": "furnace-glow-studio",
    "section": "components",
    "category": "background",
    "title": "Furnace Glow · 熔炉辉光",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "红色光槽托起翻涌的薄雾，两道光脉冲沿地线对向流过，像素微粒随噪声明灭；立壁贴边，适配任意比例。",
    "source": "Unicorn Studio「FURNACE (Remix)」：https://www.unicorn.studio/edit/Mn79nQ16BzKfjpM4NVnC。2026-12-15 在用户的编辑器中只读核对各图层参数与运行时 uniform；算法参照编辑器公开前端脚本，重写为多通道 WebGL2。原场景的两张 PNG 未收录，光槽与像素点遮罩改为程序化重绘；标题字体 Delight 以 Inter 代替。详情与交付保留原作的持续流动，封面只在真实移入时运动。",
    "keywords": "背景 熔炉 炉火 光槽 辉光 流光 光脉冲 雾气 像素点 红色 标题 furnace glow trough fog beam pulse pixel dots red hero unicorn webgl2",
    "previewHeight": 340,
    "href": "./single-web/components/background/furnace-glow-studio/index.html"
  },
  {
    "id": "horizon-glow-studio",
    "section": "components",
    "category": "background",
    "title": "Horizon Glow · 地平线辉光",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "光源藏在微弯的地平线后，随指针靠近升起；体积星云与横向光晕按各自曲线同步点亮，再统一映射为深蓝渐变。",
    "source": "Unicorn Studio「Beyond Horizons (Remix)」：https://www.unicorn.studio/edit/3i7roqQISflYlMEd6aBJ?template=true。2026-12-15 在用户登录的编辑器中只读核对各图层参数与三个 Mousemove 接近度事件；算法参照编辑器公开前端脚本，重写为单通道 WebGL2。按用户要求去掉 Beyond Horizon 文字层；详情与交付保留原作的星云持续流动，封面只在真实移入时运动。",
    "keywords": "背景 地平线 日出 光源 辉光 光晕 星云 体积光 接近 蓝色 horizon glow sunrise beam nebula flare proximity gradient map beyond horizons unicorn webgl2",
    "previewHeight": 340,
    "href": "./single-web/components/background/horizon-glow-studio/index.html"
  },
  {
    "id": "donut-chart-studio",
    "section": "components",
    "category": "chart",
    "title": "Donut Chart · 环形图",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS",
      "SVG"
    ],
    "description": "弧段随数据平滑变形，图例显隐联动；停留或固定份额，中心数值滚动呈现。",
    "source": "Arc UI Donut Chart：https://uiarc.dev/components/donut-chart；用户提供Markdown与公开registry https://uiarc.dev/r/donut-chart.json，已读取TSX/CSS并操作公开周期预览。圆角扇环与归组算法适配Vue3工作台和独立DOM/SVG解析临界阻尼运行时，角度500ms、lift200ms、计数400ms。初始静止，不继承自动扫入；真实操作触发。",
    "keywords": "环形图 甜甜圈 饼图 份额 占比 数据 图表 图例 donut chart pie ring data arc",
    "previewHeight": 320,
    "href": "./single-web/components/chart/donut-chart-studio/index.html"
  },
  {
    "id": "calendar-studio",
    "section": "components",
    "category": "input",
    "title": "Calendar · 滑动日历",
    "interactions": [
      "press",
      "input",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "紧凑六周月视图，月份横向滑动，选中圆片连续落位；支持日期限制、键盘跨月与今天操作。",
    "source": "Arc UI Calendar：https://uiarc.dev/components/calendar；公开 registry calendar.json 与 arc-motion-tokens。已读取 TSX/CSS、弹簧参数并操作真实预览。当前源码固定六周、标题12px交叉滑移，优先于旧Markdown描述。Vue 3工作台与独立DOM解析弹簧，smooth/morph300ms、snappy200ms、bounce0；默认今天后第三天，真实操作触发，无自动演示。",
    "keywords": "日期 日历 月份 选择 预约 今天 calendar date month picker booking arc",
    "previewHeight": 420,
    "href": "./single-web/components/input/calendar-studio/index.html"
  },
  {
    "id": "segmented-control-studio",
    "section": "components",
    "category": "input",
    "title": "Segmented Control · 分段控件",
    "interactions": [
      "press",
      "input",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "选中胶囊在相关视图间平滑滑动，宽度随文案变化；支持键盘循环、意图通知与横向溢出。",
    "source": "Arc UI Segmented Control：https://uiarc.dev/components/segmented-control；公开 registry https://uiarc.dev/r/segmented-control.json 和 arc-motion-tokens。已读取 TSX/CSS、弹簧参数并核对真实预览。适配 Vue 3 工作台与独立 DOM 临界阻尼弹簧，morph 300ms、bounce 0；受控选择、悬停仅通知意图，无自动演示。",
    "keywords": "分段 控件 视图 切换 胶囊 选择 segmented control view switcher toggle group arc",
    "previewHeight": 180,
    "href": "./single-web/components/input/segmented-control-studio/index.html"
  },
  {
    "id": "slider-studio",
    "section": "components",
    "category": "slider",
    "title": "Slider · 惯性滑块",
    "interactions": [
      "drag",
      "press",
      "input",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "单值与区间随指尖移动，松手惯性吸附，气泡浮起与数字按位滚动，边界轻推回弹。",
    "source": "Arc UI Slider：https://uiarc.dev/components/slider；公开源码 https://uiarc.dev/r/slider.json 和 arc-motion-tokens。已读取 TSX/CSS、弹簧参数并查看公开预览，适配为 Vue 3 工作台和独立 DOM 临界阻尼弹簧；snappy 200ms、bounce 0。默认预算区间，提供单值模式；不继承自动演示。",
    "keywords": "滑块 惯性 区间 范围 输入 音量 预算 价格 数字 滚动 slider range momentum marks thumb arc",
    "previewHeight": 240,
    "href": "./single-web/components/slider/slider-studio/index.html"
  },
  {
    "id": "radio-group-studio",
    "section": "components",
    "category": "input",
    "title": "Radio Group · 弹簧单选组",
    "interactions": [
      "input",
      "press",
      "hover"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "一个选中框在选项间平滑滑动，圆点同步收放，保留原生单选框的键盘与表单语义。",
    "source": "Arc UI Radio Group：https://uiarc.dev/components/radio-group；公开 registry https://uiarc.dev/r/radio-group.json 与其 arc-motion-tokens 依赖。已读取 TSX/CSS 和 motion tokens 并核对公开预览，适配 Vue 3 工作台与独立 DOM 临界阻尼弹簧。默认 morph 300ms、snappy 200ms、bounce 0；Inter 按仓库使用 400/600。封面只响应真实悬停，移出复位，无自动演示。",
    "keywords": "单选 单选框 选择 表单 原生 圆点 弹簧 radio group review mode fieldset choice arc",
    "previewHeight": 300,
    "href": "./single-web/components/input/radio-group-studio/index.html"
  },
  {
    "id": "pagination-studio",
    "section": "components",
    "category": "navigation",
    "href": "./single-web/components/navigation/pagination-studio/index.html",
    "title": "Pagination · 滚动分页",
    "interactions": [
      "press",
      "input",
      "hover"
    ],
    "technologies": [
      "JavaScript",
      "CSS"
    ],
    "description": "胶囊在固定槽位间滑动，页码按方向滚动，展开跳页框直达目标。",
    "source": "https://uibrik.com/components/pagination（用户提供的 Pagination 源码）",
    "keywords": "分页 页码 导航 滚动 跳页 pagination odometer navigation spring",
    "previewHeight": 180
  },
  {
    "id": "collapsing-breadcrumb-studio",
    "section": "components",
    "category": "navigation",
    "href": "./single-web/components/navigation/collapsing-breadcrumb-studio/index.html",
    "title": "Collapsing Breadcrumb · 折叠面包屑",
    "interactions": [
      "hover",
      "press",
      "scroll"
    ],
    "technologies": [
      "JavaScript",
      "CSS"
    ],
    "description": "空间不足时收起中间路径，悬停或轻触后沿自然宽度逐项展开。",
    "source": "https://uibrik.com/components/collapsing-breadcrumb",
    "keywords": "面包屑 导航 折叠 路径 breadcrumb collapsing navigation spring",
    "previewHeight": 180
  },
  {
    "id": "type-fighter-studio",
    "section": "components",
    "category": "input",
    "title": "Type Fighter · 飞入手写输入",
    "interactions": [
      "input"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript",
      "SVG"
    ],
    "description": "字符从框外飞入并散出落点火花，或按路径逐笔手写；支持原生选区编辑、中文合成与粘贴。",
    "source": "uibrik Type Fighter（Pro）公开实时预览与参数说明：https://uibrik.com/components/type-fighter。已观察彗星字符从框外飞入、落定及逐笔手写显现；未获取 Pro 源码，使用原生 DOM/SVG/requestAnimationFrame 独立实现并接入 Vue 3 工作台。默认 flyDuration=0.3s、sparkCount=14、penSpeed=380px/s，420×48px 输入框；手写笔画独立近似重绘，中文与未覆盖字形采用原字揭示。字体使用仓库 Inter，封面只聚焦真实输入，移出复位；无自动输入或演示。",
    "keywords": "输入 彗星 飞入 手写 笔画 火花 中文 选区 type fighter comet cursive input typing uibrik",
    "previewHeight": 232,
    "href": "./single-web/components/input/type-fighter-studio/index.html"
  },
  {
    "id": "tag-input-studio",
    "section": "components",
    "category": "input",
    "title": "Tag Input · 标签输入",
    "interactions": [
      "input",
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "文字飞入胶囊标签，增删与折行以无回弹弹簧衔接；支持批量粘贴、键盘选择移除和重复轻推。",
    "source": "用户提供的 uibrik Tag Input React 源码及公开实时预览：https://uibrik.com/components/tag-input。已核对真实输入、标签显示与两步 Backspace 删除，依据源码适配 Vue 工作台及原生 DOM/Web Animations API，保留镜像文字转移、无回弹布局、160ms 缩小退出与300ms 重复轻推。字体采用 Inter 400/600，关闭图标使用 assets/icons/x-close.svg；无自动输入或演示。",
    "keywords": "标签 输入 胶囊 粘贴 键盘 去重 tag input chips paste uibrik",
    "previewHeight": 232,
    "href": "./single-web/components/input/tag-input-studio/index.html"
  },
  {
    "id": "combobox-studio",
    "section": "components",
    "category": "input",
    "title": "Combobox · 组合搜索框",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "输入时行内补全最佳匹配，高亮块随指针与方向键弹簧滑动；支持多选标签、即时新建与防抖异步搜索。",
    "source": "uibrik Combobox（Pro）公开实时预览：https://uibrik.com/components/combobox。源码未公开，依据实际交互、DOM 结构与逐帧取样的面板、高亮及箭头运动独立实现，适配 Vue 工作台与原生 DOM 弹簧；品牌图标与关闭图标缺失，位置留空。默认无自动展开或演示。",
    "keywords": "组合框 搜索 下拉 选择 自动补全 多选 标签 新建 异步 combobox autocomplete select search multiselect creatable async uibrik",
    "previewHeight": 340,
    "href": "./single-web/components/input/combobox-studio/index.html"
  },
  {
    "id": "amount-pad-studio",
    "section": "components",
    "category": "input",
    "title": "Amount Pad · 金额输入",
    "interactions": [
      "input"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "数字逐位落定、千分位平滑滑动，金额自动缩放适应宽度，超限数字变红并弹离。",
    "source": "用户提供的 uibrik Amount Pad React 源码：https://uibrik.com/components/amount-pad。按附件的布局、字形标识与运动阶段适配 Vue 工作台及原生 DOM 弹簧；原站不可访问，未宣称核对实时预览。默认空金额，无自动输入或演示。",
    "keywords": "金额 输入 数字 千分位 小数 限额 弹簧 amount pad money currency uibrik",
    "previewHeight": 232,
    "href": "./single-web/components/input/amount-pad-studio/index.html"
  },
  {
    "id": "notification-bell-studio",
    "section": "components",
    "category": "button",
    "title": "Notification Bell · 通知铃铛",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "新增通知时铃身衰减摆动、铃舌滞后，角标轻跳并逐位上卷；读完后角标缩小落入铃中。",
    "source": "用户提供的 uibrik Notification Bell React 源码：https://uibrik.com/components/notification-bell。以源码为依据适配 Vue 工作台及独立 DOM 动效运行时；原站未能访问，未宣称比对实时预览。数字改为原生逐位滚动，角标按用户后续要求缩小为 Inter 11px/600，默认按钮区域为 46px、图标放大为 28px；保留 650ms 摆动、40ms 铃舌延迟、声波及清零吞入阶段，无自动演示。使用用户补充的 assets/icons/bell-ringing-02.svg，按用户要求转回中心线描边并设为 1.5，声波裁切揭示、铃身轮廓微光适配原图标。",
    "keywords": "通知 铃铛 未读 数字 角标 摆动 已读 notification bell badge uibrik",
    "previewHeight": 232,
    "href": "./single-web/components/button/notification-bell-studio/index.html"
  },
  {
    "id": "data-mosaic-studio",
    "section": "components",
    "category": "background",
    "title": "Data Mosaic · 数据马赛克",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "青蓝 Perlin 噪声被 16 层像素网格切成方块并向右流动，叠加蓝噪抖色、运动追踪方点与连线、Sobel 轮廓和跟随指针的光晕。",
    "source": "Unicorn Studio Automations (Remix)：https://www.unicorn.studio/edit/o6gBpTC5eliilDPkuj2v?template=true。按原模板七个图层（Noise Fill、Circle、Mondrian、Dither、Vignette、Blob Tracking、Outline）的顺序和面板参数重建为 WebGL2 多通道绘制；各层算法与时间推进参照编辑器公开前端脚本中的效果实现，蓝噪纹理和数字字库在本地生成。成熟画面亮度分布与此前录屏的测量结果吻合。用户要求持续运动；封面只在真实移入时运动、移出后回到首帧；省略营销文字。",
    "keywords": "背景 数据 马赛克 像素 矩形 噪点 抖色 追踪 轮廓 光晕 蓝色 青色 data mosaic noise fill perlin dither mondrian blob tracking outline vignette automations unicorn webgl2",
    "previewHeight": 340,
    "href": "./single-web/components/background/data-mosaic-studio/index.html"
  },
  {
    "id": "paper-wind-tunnel-studio",
    "section": "components",
    "category": "gallery",
    "title": "Paper Wind Tunnel · 纸片风洞",
    "interactions": [
      "hover",
      "drag"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "照片纸片从远处沿风洞飞向镜头，卷曲、翻转并随风抖动；指针扫过留下持续气流把纸片吹开，叠加径向色散与画框折射。",
    "source": "Unicorn Studio「IN FOCUS (Remix)」：https://www.unicorn.studio/edit/Jqjy4l5giucW6nTLi0IE。2026-12-14 在用户登录的编辑器中只读核对图层参数与实际编译的着色器；保留 Background #FFFFFF、Paper Wind Tunnel 自定义三通道、Chromatic abb. 与 2D SDF Shape Viewport，纸片与气流着色器原样沿用；按用户要求去掉中央 IN FOCUS 文字层并归入画廊分类，八张 AI 生成照片改为仓库 assets/images 示例图片。按用户选择，详情与交付默认持续飞行，封面只在真实移入时运动、移出回到首帧。",
    "keywords": "画廊 照片 纸片 风洞 飞行 卷曲 翻转 气流 色散 折射 gallery paper wind tunnel photo cards cursor trail chromatic aberration refraction unicorn webgl2",
    "previewHeight": 340,
    "href": "./single-web/components/gallery/paper-wind-tunnel-studio/index.html"
  },
  {
    "id": "navbar-announce-studio",
    "section": "components",
    "category": "navigation",
    "categoryLabel": "导航",
    "title": "Navbar Announce · 公告导航",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "折叠公告并记住关闭状态，按公告标识更新消息。可编辑文案、链接、折叠时长与响应式导航菜单。",
    "source": "Prestige UI · https://prestigeui.com/components/navbar-announce",
    "keywords": "公告栏 通知 吸顶 折叠 菜单 navbar announce dismiss banner",
    "previewHeight": 340,
    "href": "./single-web/components/navigation/navbar-announce-studio/index.html"
  },
  {
    "id": "navbar-condense-studio",
    "section": "components",
    "category": "navigation",
    "categoryLabel": "导航",
    "title": "Navbar Condense · 收缩导航",
    "interactions": [
      "scroll",
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "向下滚动时导航收窄为半透明悬浮条，回到顶部展开。可调整收放距离、宽度、圆角、时长与导航链接。",
    "source": "Prestige UI · https://prestigeui.com/components/navbar-condense",
    "keywords": "吸顶 滚动 悬浮 导航栏 菜单 navbar condense sticky",
    "previewHeight": 340,
    "href": "./single-web/components/navigation/navbar-condense-studio/index.html"
  },
  {
    "id": "navbar-pill-studio",
    "section": "components",
    "category": "navigation",
    "categoryLabel": "导航",
    "title": "Navbar Pill · 胶囊导航",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "悬停或聚焦时胶囊弹性滑动并匹配文字宽度，点击选中，移出回到当前页。支持增删导航项、编辑文字和链接、指定默认项。",
    "source": "Prestige UI · https://prestigeui.com/components/navbar-pill",
    "keywords": "页面导航 胶囊 弹簧 navbar pill navigation sticky",
    "previewHeight": 340,
    "href": "./single-web/components/navigation/navbar-pill-studio/index.html"
  },
  {
    "id": "research-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Research Sidebar · 研究侧边栏",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "折叠笔记目录，筛选研究历史，切换模型、数据来源与工作区。",
    "source": "用户提供的研究侧边栏 · Logoipsum，企业标识来自 https://svgl.app/directory/ai",
    "keywords": "侧栏 导航 研究 折叠 下拉 sidebar notebook claude",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/research-sidebar-studio/index.html"
  },
  {
    "id": "audio-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Audio Sidebar · 音频制作侧边栏",
    "interactions": [
      "hover",
      "press",
      "drag"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS",
      "Web Audio"
    ],
    "description": "选择音色和引擎，控制试听进度与播放速度。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-2",
    "keywords": "侧栏 导航 侧边栏 audio 音频制作 选择音色和引擎，控制试听进度与播放速度。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/audio-sidebar-studio/index.html"
  },
  {
    "id": "workflow-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Workflow Sidebar · 工作流侧边栏",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "搜索置顶工作流，切换运行状态，查看每小时的执行次数。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-3",
    "keywords": "侧栏 导航 侧边栏 workflow 工作流 搜索置顶工作流，切换运行状态，查看每小时的执行次数。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/workflow-sidebar-studio/index.html"
  },
  {
    "id": "hiring-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Hiring Sidebar · 招聘侧边栏",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换招聘视图和岗位，查看候选人分布与当天的面试安排。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-4",
    "keywords": "侧栏 导航 侧边栏 hiring 招聘 切换招聘视图和岗位，查看候选人分布与当天的面试安排。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/hiring-sidebar-studio/index.html"
  },
  {
    "id": "traffic-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Traffic Sidebar · 流量分析侧边栏",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换数据视图，探索每小时的访客热力图和已保存的报告。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-5",
    "keywords": "侧栏 导航 侧边栏 traffic 流量分析 切换数据视图，探索每小时的访客热力图和已保存的报告。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/traffic-sidebar-studio/index.html"
  },
  {
    "id": "evaluation-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Model Evaluation Sidebar · 模型评测侧边栏",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "选择参与评测的模型，搜索最近的运行记录并对比结果。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-6",
    "keywords": "侧栏 导航 侧边栏 evaluation 模型评测 选择参与评测的模型，搜索最近的运行记录并对比结果。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/evaluation-sidebar-studio/index.html"
  },
  {
    "id": "sales-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Sales Sidebar · 销售侧边栏",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换销售视图，查看季度目标和本周预计成交的订单。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-7",
    "keywords": "侧栏 导航 侧边栏 sales 销售 切换销售视图，查看季度目标和本周预计成交的订单。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/sales-sidebar-studio/index.html"
  },
  {
    "id": "warehouse-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Warehouse Sidebar · 仓储侧边栏",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换仓库，筛选订单与库存，查看拣货进度。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-8",
    "keywords": "侧栏 导航 侧边栏 warehouse 仓储 切换仓库，筛选订单与库存，查看拣货进度。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/warehouse-sidebar-studio/index.html"
  },
  {
    "id": "architecture-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Architecture Sidebar · 建筑项目侧边栏",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换项目，展开图纸目录，查看图纸版本与审阅状态。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-9",
    "keywords": "侧栏 导航 侧边栏 architecture 建筑项目 切换项目，展开图纸目录，查看图纸版本与审阅状态。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/architecture-sidebar-studio/index.html"
  },
  {
    "id": "calendar-sidebar-studio",
    "section": "blocks",
    "category": "sidebar",
    "categoryLabel": "侧边栏",
    "title": "Calendar Sidebar · 日历侧边栏",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "JavaScript",
      "CSS"
    ],
    "description": "切换月份并选择日期，查看当天的日程和本地时间。",
    "source": "用户提供的 Figma 侧边栏设计 https://www.figma.com/design/GXpJQtwCryFHTBvDyfBNqn/?node-id=9-11",
    "keywords": "侧栏 导航 侧边栏 calendar 日历 切换月份并选择日期，查看当天的日程和本地时间。",
    "previewHeight": 480,
    "href": "./single-web/blocks/sidebar/calendar-sidebar-studio/index.html"
  },
  {
    "id": "gradient-section-studio",
    "section": "components",
    "category": "section-transition",
    "title": "Gradient Section · 渐变区块转场",
    "interactions": [
      "hover",
      "press",
      "scroll"
    ],
    "technologies": [
      "Vue",
      "Canvas",
      "JavaScript",
      "CSS"
    ],
    "description": "滚动时苔绿曲面的中间与两侧错位拉伸，末段长弧独立回收、展平后退出；支持惯性跟随、反向回溯、键盘和触屏。",
    "source": "Julian Fella 的 Gradient Section Transition：https://visualexplorer.app/p/one-of-my-favorite-animations-from-our-new-annnima-6c7ef6；原帖 https://x.com/juli_fella/status/2123482530040971658。根据可见循环视频独立实现明暗曲面与苔绿光晕，未取得原始源码，原始触发方式无法确认；采用真实滚动驱动，封面移入展开、移出复位，无闲置循环。",
    "keywords": "区块 转场 渐变 柔边 曲面 苔绿 光晕 滚动 惯性 阻尼 gradient section transition inertia annnimate julian fella",
    "previewHeight": 340,
    "href": "./single-web/components/section-transition/gradient-section-studio/index.html"
  },
  {
    "id": "heater-logo-studio",
    "section": "components",
    "category": "background",
    "title": "Heater Logo · 热光标志",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "JavaScript",
      "CSS"
    ],
    "description": "从上到下逐渐变细、间隙逐渐扩大的横向灯丝，逐节点亮入场，叠加橙红热光、柔光、颗粒与重影。",
    "source": "Aryna Livadari（@aryna）的 Unicorn Studio Scene / Animated logo as heater effect：https://www.unicorn.studio/dashboard/remix/5ci97b6SheXbBBMWLBh1。已核对 Electric Heater Mark 控制值及 GLSL：20 行、基准粗细 78%、渐变 77%、2.56s 入场、62.53ms 行错峰、细丝点燃并长粗后持续升温。使用用户确认的 assets/icons/31logo.png；WebGL 1 适配的随机点火样本不保证逐帧相同，详情入场一次，封面真实移入触发，无闲置循环。",
    "keywords": "背景 标志 加热 热光 灯丝 光栅 光晕 橙红 heater logo glow thermal scanlines unicorn",
    "previewHeight": 340,
    "href": "./single-web/components/background/heater-logo-studio/index.html"
  },
  {
    "id": "hanging-carousel-studio",
    "section": "components",
    "category": "gallery",
    "title": "Hanging Carousel · 悬挂轮播",
    "interactions": [
      "hover",
      "press",
      "scroll"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "图片卡片纵向垂挂，指针靠近两张卡片之间时拉出取色的黏稠绳子，越近越粗，远离后变细断开；悬停列表或滚动切换，卡片落入、过冲并像钟摆一样摆几下后静止。",
    "source": "Yousuf Soomro 的作品集录屏：https://x.com/YousufSoomroDev/status/2088657289410687111（关键帧 https://kitesmotion.com/a/carousel-of-images-hanging-on-strings-687111）；按录屏独立实现循环挂链、取色细绳与弹簧摆动，未复刻加载计数与圆环开场，项目名与图片使用仓库示例内容。",
    "keywords": "画廊 图片 悬挂 挂绳 细绳 轮播 钟摆 弹簧 摆动 列表 hanging string carousel pendulum gallery portfolio",
    "previewHeight": 340,
    "href": "./single-web/components/gallery/hanging-carousel-studio/index.html"
  },
  {
    "id": "lenticular-card-studio",
    "section": "components",
    "category": "card",
    "title": "Lenticular Card · 柱镜照片卡片",
    "interactions": [
      "hover",
      "drag"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "随倾角切换三张照片，竖向棱纹、彩虹反光与双轴弹簧共同模拟柱镜卡片。",
    "source": "Kites Motion 收录的 danqi（@ohhdanqi）视频及六帧图：https://kitesmotion.com/a/lenticular-photo-card-that-changes-as-it-tilts-086256；原帖 https://x.com/ohhdanqi/status/2085777273920086256。根据可见参考独立适配 CSS 分层与弹簧，未取得原始源码；使用仓库花卉图片代替人像连续帧。",
    "keywords": "卡片 柱镜 照片 光栅 倾斜 彩虹 变图 lenticular photo card tilt holographic",
    "previewHeight": 420,
    "href": "./single-web/components/card/lenticular-card-studio/index.html"
  },
  {
    "id": "price-switch-studio",
    "section": "components",
    "category": "input",
    "title": "Price Switch · 价格切换",
    "interactions": [
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "免费与月付、年付之间的双层弹簧胶囊切换，付费周期随主胶囊滑动展开。",
    "source": "Framer Price Switch：https://framer.com/m/Price-Switch-Kcqii4.js@3X5t8yeU84KTXYN2YQfO；根据公开模块的三态布局、400ms/0.2 弹簧参数与默认配色适配为 Vue 工作台及独立 DOM 运行时，作者未确认。",
    "keywords": "价格 切换 免费 付费 月付 年付 订阅 price switch pricing premium monthly annual framer",
    "previewHeight": 216,
    "href": "./single-web/components/input/price-switch-studio/index.html"
  },
  {
    "id": "shader-button-studio",
    "section": "components",
    "category": "button",
    "title": "Shader Button · 液态渐变按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "JavaScript",
      "CSS"
    ],
    "description": "黄绿色液态着色器持续流动，真实交互时内发光柔和收暗，离开后恢复亮度并继续流动。",
    "source": "Shouvik Biswas 的 Framer Shader Button：https://framer.com/m/Shader-Button-v12VJe.js@PhehsfTqnG7o5bWDuNUT；适配其 Liquid Gradient GLSL，按用户要求保留默认持续流动，Inter 15px/600，箭头使用公共 assets/icons/arrow-right.svg。",
    "keywords": "按钮 液态 渐变 流动 着色器 shader liquid gradient framer",
    "previewHeight": 232,
    "href": "./single-web/components/button/shader-button-studio/index.html"
  },
  {
    "id": "pixel-button-studio",
    "section": "components",
    "category": "button",
    "title": "Pixel Button · 像素流光按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript",
      "Canvas"
    ],
    "description": "描边光线持续循环；像素支持悬停径向显现与始终显示两种模式，点击扩散涟漪。",
    "source": "Imesh Dilshan 的 Framer Pixel Button：https://www.framer.com/marketplace/components/pixel-button/；根据公开预览独立实现，未使用付费源码；按用户要求保留循环描边及 On Hover / Always 两种像素模式。",
    "keywords": "像素 粒子 流光 按钮 pixel button framer canvas",
    "previewHeight": 216,
    "href": "./single-web/components/button/pixel-button-studio/index.html"
  },
  {
    "id": "tactical-button-studio",
    "section": "components",
    "category": "button",
    "title": "Tactical Button · 战术按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "四角边框错峰外扩，底板收拢与模糊，文字由乱码逐字解码；支持 L/M 尺寸与真实按压。",
    "source": "Till Janek 的 Framer Tactical Button：https://framer.com/m/Tactical-Button-Ju8bob.js@cRxLcWE6wl3I8NBE0htu；根据公开模块与 Text Scramble、Corner 子模块适配 Vue 工作台及独立 DOM 运行时。",
    "keywords": "按钮 战术 四角 边框 乱码 解码 tactical button scramble framer",
    "previewHeight": 199,
    "href": "./single-web/components/button/tactical-button-studio/index.html"
  },
  {
    "id": "arc-ring-gallery-studio",
    "section": "components",
    "category": "gallery",
    "title": "Arc Ring Gallery · 弧环画廊",
    "interactions": [
      "hover",
      "drag",
      "swipe",
      "scroll"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "横向图片沿大圆环自动流转，悬停轻转、拖拽惯性及滚轮转动，纯图片无可见文字。",
    "source": "Details MCP 页面 https://www.details.so/mcp 及用户截图；独立实现弧形圆环布局，观察到原页持续转动与滚动位移，按用户要求默认自动播放，保留真实拖拽、滚轮和键盘操作。",
    "keywords": "图片 画廊 弧形 圆环 轮播 拖拽 arc ring gallery details mcp",
    "previewHeight": 340,
    "href": "./single-web/components/gallery/arc-ring-gallery-studio/index.html"
  },
  {
    "id": "arc-flow-gallery-studio",
    "section": "components",
    "category": "gallery",
    "title": "Arc Flow Gallery · 弧流画廊",
    "interactions": [
      "press",
      "drag",
      "swipe",
      "scroll"
    ],
    "technologies": [
      "Vue",
      "WebGL",
      "GLSL",
      "Canvas 2D",
      "CSS",
      "JavaScript"
    ],
    "description": "纯图片横向长廊，越靠两侧越被拉高；拖拽惯性、滚轮与键盘浏览，点击放大；打开时播放圆环展开开场并持续自动流动。",
    "source": "Framer 站点 CMS Arc Flow Gallery：https://cmsarcflowgallery.framer.website/；根据公开页面与运行模块的顶点曲率公式、圆环开场时间轴、拖拽惯性及点击放大适配为原生 WebGL 运行时，作者未确认。按用户要求保留原页加载自动开场与持续流动（封面仍由经过触发），去除视频与标签文字，改用 assets/images 公共图片。",
    "keywords": "画廊 图片 弧形 曲面 长廊 拉伸 拖拽 惯性 开场 圆环 放大 arc flow gallery webgl framer",
    "previewHeight": 340,
    "href": "./single-web/components/gallery/arc-flow-gallery-studio/index.html"
  },
  {
    "id": "waveflow-carousel-studio",
    "section": "components",
    "category": "gallery",
    "title": "Waveflow Carousel · 波浪轮播",
    "interactions": [
      "hover",
      "drag",
      "swipe"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "纯图片双排波浪自动轮播，可独立拖拽与滑动，支持播放速度、双排方向及镜像、平行和错相。",
    "source": "Interface Studio 的 Framer Waveflow Carousel：https://www.framer.com/marketplace/components/waveflow-carousel/；根据公开预览独立实现，未使用付费源码，按用户要求自动播放并移除可见文字。",
    "keywords": "画廊 图片 波浪 轮播 双排 拖拽 惯性 waveflow carousel gallery framer",
    "previewHeight": 340,
    "href": "./single-web/components/gallery/waveflow-carousel-studio/index.html"
  },
  {
    "id": "plucked-underline-studio",
    "section": "components",
    "category": "text",
    "title": "Plucked Underline · 拨弦下划线",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript",
      "SVG"
    ],
    "description": "指针经过时从入弦点展开下划线，链接越长余振越慢；CSS 衰减振荡拨弦，键盘即时聚焦、触屏轻触收起。",
    "source": "用户提供的 Microinteractions Plucked underline HTML 与实现链接：https://microinteractions.dev/plucked-underline/#implementation；保留宽度调音与 CSS linear() 振荡，适配 Vue 工作台及独立交付。",
    "keywords": "文字 链接 导航 下划线 拨弦 琴弦 振荡 plucked underline string microinteractions",
    "previewHeight": 316,
    "href": "./single-web/components/text/plucked-underline-studio/index.html"
  },
  {
    "id": "roll-links-studio",
    "section": "components",
    "category": "text",
    "title": "Roll Links · 滚动链接",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "菜单文字逐字弹簧上滚，当前行高亮、其余行变淡，移出逐字回滚；支持键盘聚焦和轻触播放。",
    "source": "用户提供的 DesignBookmark Roll Links 单文件源码：https://designbookmark.com/motion/roll-links；保留逐字弹簧并按仓库规范移除闲置自动轮播。",
    "keywords": "文字 菜单 链接 滚动 逐字 弹簧 错峰 roll links designbookmark",
    "previewHeight": 307,
    "href": "./single-web/components/text/roll-links-studio/index.html"
  },
  {
    "id": "odometer-studio",
    "section": "components",
    "category": "text",
    "title": "Odometer · 里程表数字",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript",
      "SVG"
    ],
    "description": "逐位弹簧驱动的浅鼓面数字，进位向左错峰传递，速度模糊与位宽伸缩随真实点击变化。",
    "source": "用户提供的 DesignBookmark Odometer 完整 HTML 源码：https://designbookmark.com/motion/odometer；保留数字弹簧与鼓面算法，按仓库规范改为真实操作触发。",
    "keywords": "数字 里程表 计数器 滚动 进位 弹簧 鼓面 odometer rolling counter DesignBookmark",
    "previewHeight": 240,
    "href": "./single-web/components/text/odometer-studio/index.html"
  },
  {
    "id": "color-picker-studio",
    "section": "components",
    "category": "input",
    "title": "Color Picker · 颜色选择器",
    "interactions": [
      "hover",
      "press",
      "drag",
      "input"
    ],
    "technologies": [
      "Vue",
      "CSS",
      "JavaScript"
    ],
    "description": "色块弹簧展开为颜色面板，支持四种格式变形、透明度、屏幕取色、色板排序与实时对比度。",
    "source": "Arc UI Color picker：https://uiarc.dev/components/color-picker；根据公开 registry 源码适配 Vue 工作台与独立 DOM 弹簧运行时。",
    "keywords": "颜色 色彩 取色器 色板 对比度 hex rgb hsl oklch eyedropper color picker",
    "previewHeight": 560,
    "href": "./single-web/components/input/color-picker-studio/index.html"
  },
  {
    "id": "sequin-orrery-studio",
    "section": "components",
    "category": "background",
    "title": "Sequin Orrery · 光珠星环",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "JavaScript"
    ],
    "description": "透视光珠环带与柔焦散景，指针透镜放大扭转，横扫带动轨道、点击扩散冲击波；默认自动旋转。",
    "source": "用户提供的 Originkit Sequin Orrery React / TypeScript 源码（未附公开来源链接）；保留 WebGL2 着色器、色带 LUT 与环表算法。",
    "keywords": "背景 星环 光珠 星轨 轨道 透镜 冲击波 散景 sequin orrery originkit webgl2",
    "previewHeight": 260,
    "href": "./single-web/components/background/sequin-orrery-studio/index.html"
  },
  {
    "id": "light-bloom-studio",
    "section": "components",
    "category": "background",
    "title": "Light Bloom · 边缘光晕",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "JavaScript"
    ],
    "description": "紫色边缘光晕与光束默认自动呼吸、漂移，光源沿出光边缘跟随指针；移出后居中并继续流动。",
    "source": "用户提供的 Originkit Light Bloom React / TypeScript 源码（未附公开来源链接），保留片元着色器并适配 Vue 工作台与原生交付。",
    "keywords": "背景 紫色 边缘 光晕 光束 呼吸 漂移 light bloom shafts originkit shader",
    "previewHeight": 280,
    "href": "./single-web/components/background/light-bloom-studio/index.html"
  },
  {
    "id": "data-pixel-arc-studio",
    "section": "components",
    "category": "background",
    "title": "Data Pixel Arc · 数据像素弧",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "JavaScript"
    ],
    "description": "固定方形像素组成光带与弧线，真实指针探针局部提亮，交互时波动、移出后复位停帧。",
    "source": "用户提供的 Originkit Data Pixel Arc React / TypeScript 源码（未附公开来源链接），保留片元着色器并适配 Vue 工作台与原生交付。",
    "keywords": "数据 像素 方格 弧线 光带 探针 绿色 荧光 data pixel arc originkit shader mosaic probe",
    "previewHeight": 280,
    "href": "./single-web/components/background/data-pixel-arc-studio/index.html"
  },
  {
    "id": "smoky-text-studio",
    "section": "components",
    "category": "text",
    "title": "Smoky Text · 烟雾文字",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "每个字母化作模糊烟团斜向飘入并收束成清晰字形，可调浓度、错峰、起烟方向与聚拢模式。",
    "source": "用户提供的 Originkit Smoky Text React 源码（未附公开来源链接），保留关键帧与浓度算法并适配 Vue 工作台与原生交付。",
    "keywords": "文字 烟雾 烟团 聚拢 模糊 阴影 散开 各处 标题 smoky text originkit text shadow smoke",
    "previewHeight": 292,
    "href": "./single-web/components/text/smoky-text-studio/index.html"
  },
  {
    "id": "line-rise-studio",
    "section": "components",
    "category": "text",
    "title": "Line-by-line Rise · 逐行上升",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript",
      "Web Animations API"
    ],
    "description": "自然换行的文字从各自行裁切窗口依次升起，真实悬停或点击触发，可调宽度、时长与行间延迟。",
    "source": "https://uibrik.com/components/line-rise（用户提供的源码参考，按仓库 Vue 与原生交付规范重写）",
    "keywords": "文字 逐行 上升 裁切 换行 错峰 line by line rise text stagger uibrik",
    "previewHeight": 295,
    "href": "./single-web/components/text/line-rise-studio/index.html"
  },
  {
    "id": "fade-left-to-right-studio",
    "section": "components",
    "category": "text",
    "title": "Fade In Left to Right · 从左向右渐显",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "柔边渐变遮罩从左向右揭示文字，真实悬停或点击触发，可调时长与柔边宽度。",
    "source": "https://uibrik.com/components/fade-left-to-right（基于用户提供的源码，按仓库规范适配）",
    "keywords": "文字 柔边 遮罩 渐显 揭示 从左到右 fade in left to right text mask uibrik",
    "previewHeight": 212,
    "href": "./single-web/components/text/fade-left-to-right-studio/index.html"
  },
  {
    "id": "download-button-studio",
    "section": "components",
    "category": "button",
    "title": "Download Button · 下载按钮",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript",
      "Web Animations API"
    ],
    "description": "点击开始，进度填充与百分比逐位滚动，完成后勾选揭示并切换为 Open；支持取消、受控进度与完成态复位。",
    "source": "https://uibrik.com/components/download-button（用户提供的源码参考，按仓库规范适配）",
    "keywords": "下载 按钮 进度 百分比 数字 滚动 取消 完成 打开 胶囊 download button uibrik progress open",
    "previewHeight": 180,
    "href": "./single-web/components/button/download-button-studio/index.html"
  },
  {
    "id": "lanyard-badge-studio",
    "section": "components",
    "category": "card",
    "title": "Lanyard Badge · 挂绳工牌",
    "interactions": [
      "hover",
      "drag"
    ],
    "technologies": [
      "three.js",
      "WebGL",
      "JavaScript"
    ],
    "description": "立体挂绳悬挂工牌，拖拽卡片拉动挂绳，松手后摆荡回弹；文字分层浮在卡面并随视线视差。",
    "source": "https://alert-business-169150.framer.app/",
    "keywords": "挂绳 工牌 胸牌 证件 卡片 物理 摆动 拖拽 3D lanyard badge card three.js webgl framer",
    "previewHeight": 240,
    "href": "./single-web/components/card/lanyard-badge-studio/index.html"
  },
  {
    "id": "dot-button-studio",
    "section": "components",
    "category": "button",
    "title": "Dot Button · 圆点扩展按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "右侧圆点扩展为胶囊底色，文字反色并轻移；真实悬停展开、移出收回，支持键盘与触屏。",
    "source": "https://framer.com/m/Dot-Button-MC30l2.js@tYg8ONT5dYenbwZvkeZJ",
    "keywords": "圆点 扩展 胶囊 反色 按钮 dot button Zelo Studio Framer hover pill",
    "previewHeight": 203,
    "href": "./single-web/components/button/dot-button-studio/index.html"
  },
  {
    "id": "brand-signals",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/brand-signals/index.html",
    "title": "Brand Signals · 品牌信号",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Canvas 2D"
    ],
    "description": "品牌图形栅格化为 56 × 112 半透明短竖线，指针进入触发一次自上而下的扫描，检测框在同一网格上放大当前画面。",
    "source": "用户提供的需求说明与 oguzyagizkara 参考视频（背景图形动效视觉研究）；Formance、Xata、Postqued 图形由用户提供，位于 assets/icons/",
    "keywords": "品牌 标志 logo 竖线 扫描 信号 噪声 检测框 放大 栅格 Formance Xata Postqued brand signals scan lines detection lens canvas",
    "previewHeight": 166
  },
  {
    "id": "fan-gallery-studio",
    "section": "components",
    "category": "gallery",
    "title": "Fan Gallery · 扇形画廊",
    "interactions": [
      "hover",
      "press",
      "scroll"
    ],
    "technologies": [
      "React",
      "CSS",
      "JavaScript"
    ],
    "description": "等尺寸图片沿对称曲线铺开，悬停与聚焦时抬起转正、两侧整体让位；六种弹簧入场，窄屏自动拟合。",
    "source": "https://reactdrops.dev/r/fan-gallery.json",
    "keywords": "fan gallery ReactDrops 扇形 画廊 卡片 色卡 弹簧 曲线 让位 stack deal rise flip circular deck",
    "previewHeight": 360,
    "href": "./single-web/components/gallery/fan-gallery-studio/index.html"
  },
  {
    "id": "depth-field-studio",
    "section": "components",
    "category": "gallery",
    "title": "Depth Field · 纵深图场",
    "interactions": [
      "scroll"
    ],
    "technologies": [
      "React",
      "CSS",
      "JavaScript"
    ],
    "description": "图片从画面中心逐张浮现，旋转中持续向前穿行；原生 CSS 透视与自然图片比例，真实滚动平滑加速。",
    "source": "https://reactdrops.dev/r/depth-field.json",
    "keywords": "depth field ReactDrops 深度 纵深 图场 图片云 透视 穿行 旋转 标题 hero",
    "previewHeight": 380,
    "href": "./single-web/components/gallery/depth-field-studio/index.html"
  },
  {
    "id": "elliptical-gallery-studio",
    "section": "components",
    "category": "gallery",
    "title": "Elliptical Gallery · 椭圆环绕画廊",
    "interactions": [
      "hover",
      "press",
      "drag"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "图片沿椭圆轨道旋入并自动环绕，近大远小、后景柔化；悬停减速放大，拖拽松手带惯性滑行。",
    "source": "https://www.melius.com/?ref=minimal.gallery",
    "keywords": "椭圆 环绕 画廊 图片 照片 旋转 轨道 自动 纵深 惯性 拖拽 开场 Melius elliptical gallery orbit carousel image photo inertia",
    "previewHeight": 320,
    "href": "./single-web/components/gallery/elliptical-gallery-studio/index.html"
  },
  {
    "id": "pixel-word-swap-studio",
    "section": "components",
    "category": "text",
    "title": "Pixel Word Swap · 像素换词",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Canvas 2D",
      "JavaScript"
    ],
    "description": "句中关键词经像素马赛克自动轮换，前后文字随词宽平滑让位；悬停、点击或 Enter／空格立即切换下一个词。",
    "source": "https://www.melius.com/",
    "keywords": "文字 标题 像素 马赛克 换词 轮换 词组 衬线 画布 Melius pixel mosaic pixelate word swap rotate headline serif canvas",
    "previewHeight": 352,
    "href": "./single-web/components/text/pixel-word-swap-studio/index.html"
  },
  {
    "id": "orbit-gallery-studio",
    "section": "components",
    "category": "gallery",
    "title": "Orbit Gallery · 环绕画廊",
    "interactions": [
      "hover",
      "press",
      "drag",
      "scroll"
    ],
    "technologies": [
      "CSS",
      "JavaScript",
      "Web Animations API"
    ],
    "description": "竖幅作品散布成空间球面，真实指针视差、拖拽与键盘旋转，点击居中聚焦；初始和闲置静止。",
    "source": "https://www.gionatannese.com/?ref=minimal.gallery",
    "keywords": "画廊 图片 作品集 环绕 球面 空间 视差 拖拽 聚焦 orbit gallery creative space Gionatan Nese",
    "previewHeight": 380,
    "href": "./single-web/components/gallery/orbit-gallery-studio/index.html"
  },
  {
    "id": "trail-logo",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/trail-logo/index.html",
    "title": "Trail Logo · 拖尾标志",
    "interactions": [
      "hover",
      "press",
      "drag",
      "input"
    ],
    "technologies": [
      "WebGL",
      "Canvas 2D"
    ],
    "description": "31Library 字标与蓝色缎面拖尾，真实指针牵引路径，点击播放流动，支持文字、颜色与拖尾参数调整。",
    "source": "用户提供的 secondeight_ 发布的 Sixfold 标志动效视频视觉研究",
    "keywords": "31Library logo 拖尾 标志 字标 蓝色 流光 缎面 指针 路径 WebGL2 trail logo Sixfold",
    "previewHeight": 240
  },
  {
    "id": "spectral-logo",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/spectral-logo/index.html",
    "title": "Spectral Logo · 光谱字标",
    "interactions": [
      "hover",
      "press",
      "input"
    ],
    "technologies": [
      "WebGL",
      "Canvas 2D"
    ],
    "description": "31Library 镂空字标、蓝色体积光拖影与细线追踪框，真实悬停流动，点击锁定播放。",
    "source": "用户提供的 secondeight 视频（10.1 秒）视觉研究",
    "keywords": "31Library logo 光谱 字标 蓝色 体积光 轮廓 拖影 波动 追踪 spectral logo typography glow trail",
    "previewHeight": 240
  },
  {
    "id": "sand-gather",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/sand-gather/index.html",
    "title": "Sand Gather · 聚沙成像",
    "interactions": [
      "hover",
      "press",
      "drag",
      "scroll",
      "input"
    ],
    "technologies": [
      "WebGL",
      "Canvas 2D"
    ],
    "description": "标志与图形化作数万颗沙点，持续呼吸浮动、越过吹散线的沙粒随风飘散，鼠标划过推开沙粒，点击爆散后聚成下一幅，滚轮缩放，支持上传标志、更换图形与追踪读数。",
    "source": "Gather 聚 Lite（https://gather.be-of-dao.com/）点云成像与沙粒吹散视觉研究",
    "keywords": "沙点 点云 粒子 聚合 爆散 吹散 标志 logo 上传 图形 追踪 坐标 纵深 sand gather particles point cloud swarm webgl",
    "previewHeight": 240
  },
  {
    "id": "direction-aware-selection-studio",
    "section": "components",
    "category": "text",
    "title": "Direction Aware Selection · 方向感知选择",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "手写 hover here 与箭头指向 Evelyn Gao，经过姓名和 31Library 时显示透明弹性选框、四角手柄和尺寸标签。",
    "source": "https://ui.aceternity.com/interactions/direction-aware-selection",
    "keywords": "文字 选择 方向 选框 透明 图层 手写 箭头 Hi I'm Evelyn Gao 31Library direction aware selection text spring hover here",
    "previewHeight": 415,
    "href": "./single-web/components/text/direction-aware-selection-studio/index.html"
  },
  {
    "id": "blur-reveal-studio",
    "section": "components",
    "category": "text",
    "title": "Blur Reveal · 模糊显现",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript",
      "Web Animations API"
    ],
    "description": "文字自动从左向右逐字由模糊和透明变得清晰，停驻后循环；真实悬停或点击可立即重播。",
    "source": "https://uibrik.com/components/blur-reveal",
    "keywords": "文字 模糊 显现 逐字 柔焦 blur reveal text focus stagger",
    "previewHeight": 252,
    "href": "./single-web/components/text/blur-reveal-studio/index.html"
  },
  {
    "id": "goo-morph-studio",
    "section": "components",
    "category": "text",
    "href": "./single-web/components/text/goo-morph-studio/index.html",
    "title": "Goo Morph · 液态文字变形",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "SVG",
      "JavaScript"
    ],
    "description": "封面与详情自动循环播放液态文字变形，无需鼠标操作，点击可立即切换。",
    "source": "https://designbookmark.com/motion#db-goo-morph",
    "keywords": "文字 液态 变形 融合 模糊 单词 阈值 goo morph text blur svg",
    "previewHeight": 237
  },
  {
    "id": "weight-wave-studio",
    "section": "components",
    "category": "text",
    "href": "./single-web/components/text/weight-wave-studio/index.html",
    "title": "Weight Wave · 字重波浪",
    "interactions": [
      "hover",
      "press",
      "drag"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "指针附近的字母弹性增重、渐亮，形成跟随指针流动的字重波峰；闲置时自动往返扫动。",
    "source": "https://designbookmark.com/motion#db-weight-wave",
    "keywords": "文字 字重 波浪 指针 跟随 可变字体 高斯 弹簧 weight wave text typography variable font spring",
    "previewHeight": 225
  },
  {
    "id": "word-roll-studio",
    "section": "components",
    "category": "text",
    "href": "./single-web/components/text/word-roll-studio/index.html",
    "title": "Word Roll · 单词滚动",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "词组自动逐字向上轮换，点击也可立即切换，文字槽宽度随内容弹性舒展。",
    "source": "https://designbookmark.com/motion#db-word-roll",
    "keywords": "文字 单词 滚动 逐字 词组 切换 弹簧 word roll text typography spring",
    "previewHeight": 215
  },
  {
    "id": "copy-button-studio",
    "section": "components",
    "category": "button",
    "href": "./single-web/components/button/copy-button-studio/index.html",
    "title": "Copy Button · 复制按钮",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "复制成功后文字向上滚动、勾选弹入，按钮宽度随内容弹性舒展。",
    "source": "https://designbookmark.com/motion#db-copy-button",
    "keywords": "复制 命令 按钮 剪贴板 确认 滚动 弹簧 copy button clipboard command spring",
    "previewHeight": 196
  },
  {
    "id": "scrubber-studio",
    "section": "components",
    "category": "slider",
    "href": "./single-web/components/slider/scrubber-studio/index.html",
    "title": "Scrubber · 数值拖动滑块",
    "interactions": [
      "hover",
      "press",
      "drag",
      "input"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "带标签、实时数值与刻度的轻量滑块，真实悬停和拖动时弹性显现手柄。",
    "source": "https://smoothui.dev/docs/components/scrubber",
    "keywords": "滑块 数值 拖动 刻度 弹簧 参数 scrubber slider value spring",
    "previewHeight": 196
  },
  {
    "id": "tab-pill-studio",
    "section": "components",
    "category": "tabs",
    "href": "./single-web/components/tabs/tab-pill-studio/index.html",
    "title": "Tab Pill · 弹性胶囊标签页",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "点击切换时，胶囊前缘先行、后缘追随，双边弹簧形成弹性拉伸与收拢。",
    "source": "https://designbookmark.com/motion#db-tab-pill",
    "keywords": "标签页 胶囊 弹性 切换 弹簧 tab pill tabs spring",
    "previewHeight": 206
  },
  {
    "id": "hold-button-studio",
    "section": "components",
    "category": "button",
    "href": "./single-web/components/button/hold-button-studio/index.html",
    "title": "Hold Button · 长按确认按钮",
    "interactions": [
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "持续按压填充进度，提前松开弹性回退，完成后收缩为绿色勾选圆形。",
    "source": "https://designbookmark.com/motion#db-hold-button",
    "keywords": "长按 确认 按钮 进度 回弹 发布 hold button press confirm progress",
    "previewHeight": 216
  },
  {
    "id": "halftone-cube-studio",
    "section": "components",
    "category": "background",
    "href": "./single-web/components/background/halftone-cube-studio/index.html",
    "title": "Halftone Cube · 半调立方体",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Canvas 2D",
      "JavaScript"
    ],
    "description": "等距立方体由半调网点显影，随指针转向，点击逐级拆成小方块再合拢。",
    "source": "https://prestigeui.com/backgrounds/background-cube",
    "keywords": "半调 网点 立方体 拆分 阴影 背景 halftone cube grid canvas",
    "previewHeight": 180
  },
  {
    "id": "halftone-horizon-studio",
    "section": "components",
    "category": "background",
    "href": "./single-web/components/background/halftone-horizon-studio/index.html",
    "title": "Halftone Horizon · 半调地平线",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "WebGL",
      "JavaScript"
    ],
    "description": "弧形半调网点融入橙色地平线，指针经过产生透镜与拖尾，点击扩散网点涟漪。",
    "source": "https://uibrik.com/components/halftone-horizon",
    "keywords": "半调 网点 地平线 背景 渐变 透镜 涟漪 halftone horizon webgl",
    "previewHeight": 180
  },
  {
    "id": "curve-fill-button-studio",
    "section": "components",
    "category": "button",
    "href": "./single-web/components/button/curve-fill-button-studio/index.html",
    "title": "Curve Fill Button · 曲线填充按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "SVG",
      "GSAP",
      "JavaScript"
    ],
    "description": "根据鼠标进出方向展开与退回的弧形填充，保留原版曲率与节奏。",
    "source": "https://annnimate.com/api/sandbox/iframe/curve-fill-button",
    "keywords": "曲线 填充 方向 按钮 curve fill button gsap svg",
    "previewHeight": 208
  },
  {
    "id": "icon-button-studio",
    "section": "components",
    "category": "button",
    "href": "./single-web/components/button/icon-button-studio/index.html",
    "title": "Icon Button · 扩散箭头按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "CSS",
      "JavaScript"
    ],
    "description": "圆形底色扩散与箭头穿梭，可调节时间、尺寸和缓动。",
    "source": "已有按钮演示整理；外部参考来源待补充",
    "keywords": "图标 圆形 扩散 箭头 按钮 icon button circle",
    "previewHeight": 224
  },
  {
    "id": "magnetic-button-studio",
    "section": "components",
    "category": "button",
    "href": "./single-web/components/button/magnetic-button-studio/index.html",
    "title": "Magnetic Button · 磁吸按钮",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "JavaScript"
    ],
    "description": "靠近时吸引，按钮与文字分层跟随并弹性复位。",
    "source": "https://designbookmark.com/motion#db-magnetic-button",
    "keywords": "磁吸 鼠标 按钮 spring 弹簧 magnetic button",
    "previewHeight": 216
  },
  {
    "id": "earth-replica",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/earth-replica/dist/index.html",
    "title": "Connected Earth · 交互地球",
    "interactions": [
      "drag",
      "hover",
      "press"
    ],
    "technologies": [
      "Three.js"
    ],
    "description": "点阵地球、地点标记与环绕卡片的交互实验。",
    "source": "https://www.connected.earth/",
    "keywords": "3D 地球 粒子 earth webgl",
    "previewHeight": 354
  },
  {
    "id": "ascii-field",
    "section": "components",
    "category": "background",
    "href": "./single-web/components/background/ascii-field/index.html",
    "title": "ASCII Field · 字符光场",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "Canvas 2D"
    ],
    "description": "字符密度描绘的漂移光场，指针透镜放大重排字符，点击发出涟漪。",
    "source": "https://uibrik.com/components/ascii-field",
    "keywords": "ascii 字符 光场 背景 噪声 透镜 涟漪 ascii field background canvas",
    "previewHeight": 180
  },
  {
    "id": "glyph-corona-studio",
    "section": "components",
    "category": "background",
    "href": "./single-web/components/background/glyph-corona-studio/index.html",
    "title": "Glyph Corona · 字符光冕",
    "interactions": [
      "hover",
      "press"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "JavaScript"
    ],
    "description": "光从中央标志背后放射，印成等宽字符点阵并拖出光隙阴影；指针划过字符闪烁，点击发出字符涟漪。",
    "source": "仓库内实现：原生 WebGL 1 两遍着色器，标志使用 assets/icons/31logo.png",
    "keywords": "字符 ascii 光束 光冕 日冕 标志 阴影 点阵 涟漪 等宽 glyph corona light rays logo shader",
    "previewHeight": 180
  },
  {
    "id": "ascii-media-studio",
    "section": "components",
    "category": "background",
    "href": "./single-web/components/background/ascii-media-studio/index.html",
    "title": "ASCII Media · 字符影像",
    "interactions": [
      "hover"
    ],
    "technologies": [
      "Canvas 2D"
    ],
    "description": "散落的圆点汇聚成图片或视频，光线扫过后亮波扩散；自动分离主体与背景，换素材后轮廓依然清楚，指针划过圆点散开再聚拢。",
    "source": "用户提供的视频截图（网页首屏的点阵字符背景），原始链接待补充；仓库内以原生 Canvas 2D 实现",
    "keywords": "ascii 字符 影像 图片 视频 粒子 汇聚 扫描 抖动 点阵 半调 上传 背景 主体 轮廓 ascii media image video halftone dither canvas",
    "previewHeight": 180
  },
  {
    "id": "fluid-glow",
    "section": "lab",
    "category": "all",
    "href": "./single-web/motion-lab/fluid-glow/index.html",
    "title": "Fluid Glow · 流体光效",
    "interactions": [
      "press",
      "input"
    ],
    "technologies": [
      "Canvas 2D"
    ],
    "description": "参数曲线、相位波动和三层辉光组成的光带实验。",
    "source": "uiuxarih 视频视觉研究",
    "keywords": "光效 光带 流体 fluid glow canvas",
    "previewHeight": 180
  }
];
