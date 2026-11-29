# 示例图片

本目录存放可跨项目复用的示例图片，用于画廊、卡片、轮播等组件的演示内容。网页通过相对 URL 引用这些图片，路径按页面或样式文件的位置计算，例如组件目录 `single-web/components/<category>/<project>/` 引用 `../../../../assets/images/<file>`。

图片由仓库维护者提供，文件名描述画面内容：
- JPEG 原图保持原始压缩，只去除 EXIF 元数据；
- 原始 AVIF 转为 JPEG（质量 88、渐进式）；
- 尺寸保持原图。

版权归原作者，仓库内仅作界面演示素材，对外发布前请替换或确认授权。

| 文件 | 尺寸 | 宽高比 | 画面 |
| --- | --- | --- | --- |
| `flower-field-vortex.jpg` | 960 × 1280 | 0.750（3:4） | 花海中的人与旋涡天空 |
| `tennis-motion-blur.jpg` | 1122 × 1402 | 0.800（4:5） | 网球运动动态模糊 |
| `reaching-hand-blur.jpg` | 1199 × 672 | 1.784（约 16:9） | 伸手的模糊人影 |
| `earphones-cable.jpg` | 1080 × 1357 | 0.796（4:5） | 入耳式耳机与线缆 |
| `doves-orange-silhouette.jpg` | 736 × 919 | 0.801（4:5） | 橙色人影与白鸽 |
| `pink-bottle.jpg` | 1700 × 1152 | 1.476（约 3:2） | 粉色产品瓶 |
| `hand-metal-pebble.jpg` | 736 × 984 | 0.748（3:4） | 手持金属卵石 |

## 使用位置

- `single-web/components/gallery/elliptical-gallery-studio/`（Elliptical Gallery · 椭圆环绕画廊）：17 张卡片按上表顺序循环使用。复制代码与下载示例以 data URI 内嵌。

新增使用位置时，在上方列表中补充；新增图片时，使用描述画面内容的 kebab-case 文件名，并在表格中登记尺寸与宽高比。
