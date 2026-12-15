# 示例图片

本目录统一提供仓库所有版块、公共界面、封面、详情及组件使用的图片，包括画廊、卡片、轮播等演示内容。后续需要图片时从本目录选取实际存在的资源，不引用外部图片或在项目内另存一份。网页通过相对 URL 引用这些图片，路径按页面或样式文件的位置计算，例如组件目录 `single-web/components/<category>/<project>/` 引用 `../../../../assets/images/<file>`。

图片由仓库维护者提供，文件名描述画面内容。JPEG 保持原始压缩和尺寸，只去除 EXIF 元数据。版权归原作者，仓库内仅作界面演示素材，对外发布前请替换或确认授权。

| 文件 | 尺寸 | 宽高比 | 画面 |
| --- | --- | --- | --- |
| `apple-gradient-blur.jpg` | 896 × 1344 | 0.667（2:3） | 红苹果柔焦渐变 |
| `orange-petals-macro.jpg` | 1080 × 720 | 1.500（3:2） | 橙色花瓣微距 |
| `red-flower-motion-blur.jpg` | 1200 × 1593 | 0.753（约 3:4） | 红色花影动态模糊 |
| `yellow-lily-sky.jpg` | 928 × 1201 | 0.773（约 3:4） | 黄色百合与蓝天 |
| `face-orange-petals-blur.jpg` | 1200 × 675 | 1.778（16:9） | 橙色花影中的侧脸 |
| `peach-gradient-blur.jpg` | 1080 × 1920 | 0.562（9:16） | 粉橙渐变柔焦 |
| `orange-lily-blur.jpg` | 1200 × 1593 | 0.753（约 3:4） | 橙色百合柔焦 |
| `white-flower-motion-blur.jpg` | 1160 × 776 | 1.495（约 3:2） | 白色花朵动态模糊 |
| `coral-bloom-grain.jpg` | 736 × 1308 | 0.563（9:16） | 珊瑚色花蕊颗粒渐变 |
| `peach-flower-blur.jpg` | 1200 × 1593 | 0.753（约 3:4） | 浅橙花朵与蓝天柔焦 |
| `pink-petals-motion-blur.jpg` | 499 × 333 | 1.498（3:2） | 粉色花瓣动态模糊 |
| `doves-orange-silhouette.jpg` | 736 × 919 | 0.801（4:5） | 橙色人影与白鸽 |

## 使用位置

- `single-web/components/card/lenticular-card-studio/`（Lenticular Card · 柱镜照片卡片）：默认左／中／右图为 orange-lily-blur、yellow-lily-sky、peach-flower-blur；柔焦组合为 red-flower-motion-blur、orange-lily-blur、white-flower-motion-blur。封面与预览共用，代码文档内嵌当前三张 JPEG。

- `single-web/components/gallery/arc-ring-gallery-studio/`（Arc Ring Gallery · 弧环画廊）：yellow-lily-sky、white-flower-motion-blur、orange-petals-macro、face-orange-petals-blur、pink-petals-motion-blur、doves-orange-silhouette、peach-flower-blur、red-flower-motion-blur 八张 JPEG 重复两组，组成 16 张圆环卡片；封面、预览和交付使用同一组图片，离线 HTML 内嵌。

- `single-web/components/gallery/arc-flow-gallery-studio/`（Arc Flow Gallery · 弧流画廊）：按上表顺序循环使用全部 12 张 JPEG，卡片按比例居中裁切，点击放大时显示原比例；圆环开场使用同一组前 12 张。封面、预览与交付共用；代码文档及独立 HTML 以 data URI 内嵌同一组图片。

- `single-web/components/gallery/hanging-carousel-studio/`（Hanging Carousel · 悬挂轮播）：12 个示例项目按上表顺序各用一张 JPEG，挂链循环使用全部 12 张，卡片按所选比例居中裁切，绳子与细颈取样可见裁切边缘颜色。封面与实时预览共用；代码文档及独立 HTML 交付以 data URI 内嵌同一组图片。

- `single-web/components/gallery/waveflow-carousel-studio/`（Waveflow Carousel · 波浪轮播）：上下两排按上表顺序及半组偏移循环使用全部 12 张 JPEG。封面与实时预览共用；代码文档及独立 HTML 交付内嵌同一组图片。

- `single-web/components/gallery/fan-gallery-studio/`（Fan Gallery · 扇形画廊）：默认五张卡片依次使用 apple-gradient-blur、red-flower-motion-blur、yellow-lily-sky、peach-gradient-blur、doves-orange-silhouette 五张 JPEG；数量可调 1–15，图片编辑可选上表全部 12 张资源。封面与默认预览共用，复制代码与下载示例以 data URI 内嵌当前已应用图片。

- `single-web/components/gallery/elliptical-gallery-studio/`（Elliptical Gallery · 椭圆环绕画廊）：17 张卡片按上表顺序循环使用，复制代码与下载示例以 data URI 内嵌。
- `single-web/components/gallery/orbit-gallery-studio/`（Orbit Gallery · 环绕画廊）：18 张卡片按上表顺序循环使用 12 张图片，封面与预览共用；复制代码与下载示例以 data URI 内嵌。
- `single-web/components/card/lanyard-badge-studio/`（Lanyard Badge · 挂绳工牌）：卡面默认使用 doves-orange-silhouette，可切换为上表全部 12 张或无图片渐变；封面与预览共用，复制代码与下载示例以 data URI 内嵌当前图片。

- `single-web/components/gallery/depth-field-studio/`（Depth Field · 纵深图场）：36 张图片面片独立分配 apple-gradient-blur、orange-petals-macro、face-orange-petals-blur、white-flower-motion-blur、coral-bloom-grain、doves-orange-silhouette 六张 JPEG，封面与预览共用；复制代码与下载示例以 data URI 内嵌。
- `single-web/motion-lab/sand-gather/`（Sand Gather · 聚沙成像）：画面槽可选 white-flower-motion-blur 作为“花影照片”，按亮度采样为沙点；默认序列不含照片。复制代码与下载示例仅在选中时以 data URI 内嵌。

- `single-web/components/background/ascii-media-studio/`（ASCII Media · 字符影像）：默认素材使用 doves-orange-silhouette，按区域取样印成字符点阵；封面与预览共用，代码文档以 data URI 内嵌当前图片。用户上传的图片与视频只在浏览器本地处理，不写入本目录。

- `single-web/components/gallery/paper-wind-tunnel-studio/`（Paper Wind Tunnel · 纸片风洞）：yellow-lily-sky、white-flower-motion-blur、orange-petals-macro、face-orange-petals-blur、pink-petals-motion-blur、doves-orange-silhouette、peach-flower-blur、red-flower-motion-blur 八张 JPEG 按纸片序号循环贴在飞行纸片正面，纸片宽高随照片比例；封面与预览共用，代码文档以 data URI 内嵌。

新增使用位置时，在上方列表中补充。新增图片时，使用描述画面内容的 kebab-case 文件名，并在表格中登记尺寸与宽高比；删除图片前，先确认没有页面仍在引用。
