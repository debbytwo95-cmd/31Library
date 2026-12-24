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
| `vitality-orange-poster.jpg` | 736 × 981 | 0.750（约 3:4） | 活力橙色文字海报 |
| `growth-green-poster.jpg` | 736 × 981 | 0.750（约 3:4） | 成长绿色文字海报 |
| `white-butterfly-blue.jpg` | 1009 × 1344 | 0.751（约 3:4） | 蓝底白蝶与倒影 |
| `star-multicolor-gradient.jpg` | 736 × 981 | 0.750（约 3:4） | 彩色颗粒渐变与黑色星形 |
| `clarity-blue-poster.jpg` | 736 × 981 | 0.750（约 3:4） | 清晰蓝色文字海报 |
| `connection-pink-poster.jpg` | 736 × 981 | 0.750（约 3:4） | 联结粉色文字海报 |

已删除的 `doves-orange-silhouette.jpg` 不再用于页面；原有图片槽位统一替换为 `orange-lily-blur.jpg`，封面、预览与交付保持一致。

## 使用位置

- `single-web/components/card/lenticular-card-studio/`（Lenticular Card · 柱镜照片卡片）：默认左／中／右图为 orange-lily-blur、yellow-lily-sky、peach-flower-blur；柔焦组合为 red-flower-motion-blur、orange-lily-blur、white-flower-motion-blur。封面与预览共用，代码文档内嵌当前三张 JPEG。

- `single-web/components/gallery/arc-ring-gallery-studio/`（Arc Ring Gallery · 弧环画廊）：yellow-lily-sky、white-flower-motion-blur、orange-petals-macro、face-orange-petals-blur、pink-petals-motion-blur、orange-lily-blur、peach-flower-blur、red-flower-motion-blur 八张 JPEG 重复两组，组成 16 张圆环卡片；封面、预览和交付使用同一组图片，离线 HTML 内嵌。

- `single-web/components/gallery/arc-flow-gallery-studio/`（Arc Flow Gallery · 弧流画廊）：使用现有 11 种 JPEG，保留 12 个图片槽位并循环使用，卡片按比例居中裁切，点击放大时显示原比例；圆环开场使用同一组前 12 张。封面、预览与交付共用；代码文档及独立 HTML 以 data URI 内嵌同一组图片。

- `single-web/components/gallery/hanging-carousel-studio/`（Hanging Carousel · 悬挂轮播）：12 个示例项目使用现有 11 种 JPEG，其中橙色百合柔焦重复使用，挂链循环使用这 12 个图片槽位，卡片按所选比例居中裁切，绳子与细颈取样可见裁切边缘颜色。封面与实时预览共用；代码文档及独立 HTML 交付以 data URI 内嵌同一组图片。

- `single-web/components/gallery/waveflow-carousel-studio/`（Waveflow Carousel · 波浪轮播）：上下两排循环使用 12 个图片槽位并错开半组，素材为现有 11 种 JPEG，其中橙色百合柔焦重复使用。封面与实时预览共用；代码文档及独立 HTML 交付内嵌同一组图片。

- `single-web/components/gallery/fan-gallery-studio/`（Fan Gallery · 扇形画廊）：默认五张卡片依次使用 apple-gradient-blur、red-flower-motion-blur、yellow-lily-sky、peach-gradient-blur、orange-lily-blur 五张 JPEG；数量可调 1–15，图片编辑可选上表中的 11 张花卉与渐变资源。封面与默认预览共用，复制代码与下载示例以 data URI 内嵌当前已应用图片。

- `single-web/components/gallery/elliptical-gallery-studio/`（Elliptical Gallery · 椭圆环绕画廊）：17 张卡片按上表顺序循环使用，复制代码与下载示例以 data URI 内嵌。
- `single-web/components/gallery/orbit-gallery-studio/`（Orbit Gallery · 环绕画廊）：18 张卡片循环使用上表 17 张图片，包含新增的海报、星形与白蝶，封面与预览共用；复制代码与下载示例以 data URI 内嵌。
- `single-web/components/card/lanyard-badge-studio/`（Lanyard Badge · 挂绳工牌）：卡面默认使用 white-butterfly-blue（蓝底白蝶），可上传本地 PNG、JPG 或 WebP 替换，或移除图片使用渐变；封面与预览共用，复制代码与下载示例以 data URI 内嵌当前图片。

- `single-web/components/gallery/depth-field-studio/`（Depth Field · 纵深图场）：36 张图片面片独立分配 apple-gradient-blur、orange-petals-macro、face-orange-petals-blur、white-flower-motion-blur、coral-bloom-grain、orange-lily-blur 六张 JPEG，封面与预览共用；复制代码与下载示例以 data URI 内嵌。
- `single-web/motion-lab/sand-gather/`（Sand Gather · 聚沙成像）：画面槽可选 white-flower-motion-blur 作为“花影照片”，按亮度采样为沙点；默认序列不含照片。复制代码与下载示例仅在选中时以 data URI 内嵌。

- `single-web/components/background/ascii-media-studio/`（ASCII Media · 字符影像）：默认素材使用 orange-lily-blur，按区域取样印成字符点阵；封面与预览共用，代码文档以 data URI 内嵌当前图片。用户上传的图片与视频只在浏览器本地处理，不写入本目录。

- `single-web/components/gallery/paper-wind-tunnel-studio/`（Paper Wind Tunnel · 纸片风洞）：yellow-lily-sky、white-flower-motion-blur、orange-petals-macro、face-orange-petals-blur、pink-petals-motion-blur、orange-lily-blur、peach-flower-blur、red-flower-motion-blur 八张 JPEG 按纸片序号循环贴在飞行纸片正面，纸片宽高随照片比例；封面与预览共用，代码文档以 data URI 内嵌。

新增使用位置时，在上方列表中补充。新增图片时，使用描述画面内容的 kebab-case 文件名，并在表格中登记尺寸与宽高比；删除图片前，先确认没有页面仍在引用。

- `single-web/components/gallery/curved-carousel-studio/`（Curved Carousel · 曲面轮播）：使用现有11种JPEG组成12个图片槽位（橙色百合重复），封面、预览与代码文档共用；离线文档内嵌同组图片。

- `single-web/blocks/sidebar/research-sidebar-studio/`（研究侧边栏）使用 `face-orange-petals-blur.jpg` 作为账户头像，封面、预览与离线交付共用。

- `single-web/blocks/sidebar/` 下其余九款侧边栏共用 `face-orange-petals-blur.jpg` 作为账户示例头像。音色、候选人和头像组使用 `face-orange-petals-blur.jpg`、`pink-petals-motion-blur.jpg`、`white-butterfly-blue.jpg` 和 `yellow-lily-sky.jpg`。
- 仓储侧边栏的三张示例商品缩略图使用 `red-flower-motion-blur.jpg`、`white-flower-motion-blur.jpg` 和 `yellow-lily-sky.jpg`。建筑项目的封面与图纸示例使用 `white-butterfly-blue.jpg` 和 `clarity-blue-poster.jpg`。封面、预览和离线交付共用这些文件。

- `single-web/blocks/sidebar/` 中音频制作、工作流、招聘、流量分析、模型评测、销售、仓储、建筑项目和日历共用 `face-orange-petals-blur.jpg` 作为账户头像，封面、预览和独立交付使用同一资源。

## 网站案例

- `websites/logo/logo-01.svg` 至 `logo-12.svg` 来自案例原始素材。Web3 页面用于品牌与合作伙伴，SaaS 和 AI 页面分别使用 09 和 12 作为品牌标志。
- 网站索引顶部的案例胶囊复用上述 08、09、12 三个品牌标志。
