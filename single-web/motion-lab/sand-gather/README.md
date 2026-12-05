# Sand Gather · 聚沙成像

实验室中的沙点成像动效。参考 Gather 聚 Lite（https://gather.be-of-dao.com/）的点云成像、沙粒吹散与追踪读数，以代码独立重建；画面改用本仓库标志和自绘图形，没有复制参考站点的图片、标识或代码。

在仓库根目录运行 `npm run dev`，访问 `http://127.0.0.1:8080/single-web/motion-lab/sand-gather/index.html`。

- 原生 WebGL 点精灵 + Canvas 2D 追踪层，无第三方运行依赖。每幅画面绘入 256×256 画布，按亮度概率采样 1 万–16 万颗沙点；亮度模糊后作为高度并计算左上光照，形成纵深浮雕。
- 顶点着色器同时保存起点、终点和随机种子：切换时沿二次曲线先爆散成云（飞散重组），或按 Morton 空间顺序就近流动，再聚成下一幅。悬停时以指针所在竖线为界，右侧沙粒按各自寿命随风飘散后落回。
- 初始静止；真实悬停吹散、移出回落；点击、轻触或 Enter／空格切换下一幅；拖动旋转点云，松开回弹。失焦、取消和页面隐藏时复位。减少动态效果时直接切换画面且不吹散。
- 四个画面槽可选标志、字标、三形、球体、环纹、花影照片或不使用。默认标志为 `assets/icons/site-logo.png`，“上传标志”接受 PNG、JPG、WebP、SVG，缩放到 512px 后以 data URI 保存；透明底按形状成沙，实底图片自动判断主体深浅，可用“图片反相”纠正。照片来自 `assets/images/white-flower-motion-blur.jpg`。
- 复制代码、下载单文件 HTML、复制提示词同步当前参数；所用标志与照片以 data URI 内嵌，可离线打开。
- `mountSandGather(root, config)` 返回 `getConfig()`、`update(config)`、`next()`、`show(index)`、`clear()`、`reset()`、`destroy()`，同时挂载到 `root.libraryComponent`；状态通过 `gatherstate` 事件发出。每个容器包含 `.gather-points` 与 `.gather-marks` 两个 canvas。
- `reset()` 恢复默认画面与参数、保留主题；`destroy()` 移除监听、ResizeObserver、动画与 WebGL 缓冲。WebGL 不可用时以 Canvas 2D 绘制静态沙点，上下文恢复后重建资源。
