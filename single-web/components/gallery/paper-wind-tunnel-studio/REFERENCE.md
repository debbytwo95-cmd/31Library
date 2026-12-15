# 参考校准记录

来源：Unicorn Studio「IN FOCUS (Remix)」https://www.unicorn.studio/edit/Jqjy4l5giucW6nTLi0IE（编辑器需要登录）。2026-12-14 在用户登录的编辑器中只读读取场景图层数据与实际编译、正在运行的着色器，未修改原作。公开嵌入未发布（两个嵌入地址均返回 404）。

## 图层（由下至上）

| 图层 | 参数 |
| --- | --- |
| Background（gradient） | 单色 #FFFFFF |
| Paper Wind Tunnel（custom，三通道） | Speed 50%；Cards 16；Card Size 82%；Tunnel Radius 75%；Scatter 64%；Depth 55%；Travel Speed 40%；Swirl 41%；Fan Out 100%；Wind Strength 45%、Gust Size 40%、Gust Speed 50%；Tumble 45%、Curl 72%、Flutter 35%、Shading 73%、Back Color #FFFFFF；Track mouse 100%、Push Strength 60%、Trail Radius 33%、Persistence 66%、Depth Focus 50%；Vanishing Point 50/50%；3D Rotation (0, 0.00191, 0)；Blend Normal |
| IN FOCUS（text，GPU MSDF） | Fixel Display Regular 400；#868686；字号 0.096 × 画布宽（1440 → 138.24px）；行高 1；居中；框 left 18.1%、width 63.8%、top 42.32%；子效果 Mini Blur 99.6%（降采样 0.5，横、纵两遍） |
| Chromatic abb. | Spread 78%；Radial；Blue/Green；Blend On；Mix radius 69% 反转；Easing linear；Position 50/50% |
| 2D SDF Shape | Viewport（13）；Scale 100%；Refraction 60%；Curvature 0；Dispersion 50%；Magnify 0；Show background On；Mix 0 |

## 时间与坐标

- 每帧 uTime += 图层 Speed（实测 1 秒内 4280 → 4310，即 0.5 × 60fps）。本实现 uTime = 秒数 × speed × 60；气流场按 1/60 秒定步推进。
- 指针 uMousePos 为画布 0–1、y 向上（实测指针靠近左上时为 0.277, 0.930）；Momentum 0，前一帧位置作为 uPreviousMousePos。
- Cursor Trail 目标尺寸 128×80，half-float，不预乘。Paper Cards 通道 2400×1 段平面（24 张 × 100 格 × 6 顶点），独立几何、深度测试、不剔除、开启混合（输出为预乘颜色）。

## 着色器

- Paper Cards 顶点 / 片元、Cursor Trail 片元：逐行沿用原场景（只把 uniform 声明合并成紧凑写法）。照片纹理上传时 flipY 并生成 mipmap。
- Composite：预乘叠加（Normal）。
- Mini Blur：9 采样指数权重，offset = i × amount × 1.5 × 0.001，纵向乘画布宽高比。
- Chromatic abb.：保留 Radial、Blue/Green（r 取中心加权、g 左、b 右）、8 次抖动采样、反转 Mix radius 的公式；未用到的分支（线性方向、遮罩、鼠标跟随）删去。
- 2D SDF Viewport：sdBox(uv-.5,.5)-.0025，curvature 0 时 p=1、pivot .0025，±.2/±.4 fwidth 的 5 次平均；其他形状分支删去。

## 替换与校准

- 2026-12-14 按用户要求去掉中央 IN FOCUS 文字层（连同 Mini Blur），项目由背景分类移至画廊分类。下方文字校准记录仅作历史保留。

- 字体：Fixel Display 改为仓库 Inter 400。在两个 16:10 画面上去掉纸片、同为 uTime 3000 时比较模糊后文字（灰度 < 200 的范围）：原版 x 0.290–0.714、y 0.442–0.548、墨色重心 y 0.4947。Inter 同字号宽、高约大 5%，因此以 0.952 倍字号绘制，并把大写字高中心下移 0.04em；校准后为 x 0.2875–0.7125、y 0.4417–0.5493、重心 y 0.4948。Inter 笔画较粗，墨量约多 11%。
- 照片：原场景 8 张 AI 生成照片改为 assets/images 的 8 张示例 JPEG；纸片宽高按 sqrt(照片宽高比) 计算，与原版公式相同，因此单张纸片形状随照片不同。
- 同为 uTime 3000、16:10 画面时，各纸片的位置、纵深、卷曲与淡出与原版截图逐一对应。
- 原场景纸片持续飞行；按用户选择，详情与交付默认持续飞行，封面只在真实移入时运动、移出回到首帧。
