# 图层依据

参考：https://www.unicorn.studio/edit/o6gBpTC5eliilDPkuj2v?template=true（Automations，Remix 模板）。编辑器需要登录才能打开。

## 图层参数（2026-12-12 在原编辑器逐层读取 Design 面板）

| 图层（由底向上） | 参数 |
| --- | --- |
| Background | 黑色 |
| Noise Fill | Perlin；Position 50/50%；Scale 534%；Amplitude 100%；Skew 79%；Angle 90°；Phase 0%；Threshold 90%；Mix 100%；Color A #48c9fb / B #000000；Speed 10%；Drift 27%；Color Shift 0；Track mouse 0 |
| Circle | #05a6ec；Radius 18.6%；Falloff 109%；Skew 50%；Angle 14°；Mix 27%；Displace 0；Blend Add；Track mouse 100%；Momentum 100%；Spring 0 |
| Mondrian | Position 50/50%；Amount 82%；Curve 98%；Angle 0°；Strength/Opacity 100%；Speed 17%；Mix radius 100%；Mouse mix radius/offset/momentum/spring 0 |
| Dither | Type Blue Noise；Threshold 100%；Mix 39%；Speed 50% |
| Vignette | #000000；Position 51/32%；Radius 38.4%；Falloff 100%；Skew 0；Angle 0°；Mix 100%；Displace 0 |
| Blob Tracking | Max blobs 8；Smoothing 18%；Threshold 55%；Persistence 100%；Square Point；Size 50%；Fill 46%；Color #ddd3ff；Line width 20%；Labels Type Size / Scale 20%；Connectors Loop Straight；Max distance 50% |
| Outline | Thickness 39%；Threshold 100%；Softness 0；Intensity 100%；Color #00a7da；Opacity 67%；Blend Overlay |

模板另有两层营销文字，本项目只实现背景。面板未读取的值使用该效果的默认值：Noise Fill Chroma 50%、Color Position 0；Blob Tracking 的连线 Stroke 为 Dotted、Mix 100%、显示背景；Circle 的 Position 50/50%。

## 算法依据（2026-12-13）

编辑器公开加载的前端脚本包含各效果的片段着色器和运行时（未读取任何账户或项目数据）。effect.js 按这些实现重写了以下内容：

- 时间：每个图层的 uTime 在每个渲染帧加上该层的 speed（60fps），首帧即为 1×speed。本实现用 uTime = speed × (1 + 60 × 秒数)，并把渲染限制在 60fps。整体速度控件缩放这个秒数。
- Noise Fill（Perlin）：st = (uv − pos) × aspect × mix(1,14,scale) × rot(angle)；噪声 = perlin(st × (skew, 1−skew) − (0, drift × t × 0.0125 × scale), phase + t × 0.03)，振幅 mix(0.5, n/2+0.5, 3.2 × amplitude)，阈值 smoothstep(noise−0.5, noise+0.5, threshold)；颜色为 mid + amp × cos(TAU × t)，加上 chroma 波纹后经 1/(1+exp(−4c+0.25) × 7.5) 压缩，并加 ±0.5/255 去色带。Scale 534% 时 scale≈70.4，在 1152×720 画面上漂移约 69px/s，与此前录屏测得的 60–70px/s 一致。
- Circle：按 skew 和 angle 变换后的距离 smoothstep，内外边缘为 r/2 ∓ falloff × r/4，Add 混合，乘以 Mix。指针跟随为 Momentum 100% 时的两次折半：每帧移动剩余距离的 1/8。
- Mondrian（UV 扭曲）：16 层网格，权重 exp(−i/3)；curve = exp(−(15−i)/3)^mix(0, −0.5, Curve)；像素尺寸 mix(1+50 × Amount, 1, curve)，以短边的 1/1000 为单位；偏移为 15 组固定向量 × mix(0.35, 0, curve)，并沿垂直方向以 sin(t × 0.035 + i × 1.618) × |strength| × 0.18 摆动。各层像素中心 UV 加权平均后采样下层。
- Dither：蓝噪阈值每个纹素覆盖 2 个画面像素，阈值相位 mod((b−0.5) × TAU + floor(t)/TAU, TAU)/TAU；Threshold 100% 为一级量化 floor(c + noise)，再以 Mix 混回。原效果使用远程 PNG，本实现在本地生成 64×64 void-and-cluster 蓝噪，逐像素图案与原版不同，统计特性一致。
- Vignette：Skew 0 使距离只取纵向分量，形成水平光带；Position Y 32% 按距顶部计算（与录屏中位于上部的数据带一致）。
- Blob Tracking：(1) 四分之一分辨率下用前后帧亮度差生成运动遮罩，上升 0.6、按 Persistence 衰减；(2) 8 方向搜索的填充与峰值场；(3) 16×1 浮点状态纹理，按 8×8 网格的加权重心分配槽位，包含最小间距、跟踪半径、区域偏好和平滑；(4) 方点、Loop straight 点线连接与 Size 数字标签。原版字库为远程 MSDF 图集，本实现在本地按相同 8×8 ASCII 布局生成单通道距离场，以 0.7 作为字形边缘。
- Outline：Sobel 亮度边缘，采样偏移为 Thickness × 4 个画面像素，并加 10% 交错梯度噪声抖动；Threshold/Softness 用 smoothstep，Intensity × 2，Overlay 混合后按 Opacity 叠加。

## 与录屏统计对照

此前从用户提供的 10 秒录屏（1152×720，25fps）中抽取成熟阶段的 68 帧，统计 y=72–384 区域的蓝通道。本实现以相同尺寸渲染，未做额外校准，三个时刻的结果如下：

| 指标 | 录屏 | 本实现 |
| --- | ---: | ---: |
| 蓝通道均值 | 36.42 | 32.7–37.7 |
| 第 75 / 90 / 95 百分位 | 33 / 118 / 195 | 32–37 / 91–143 / 200–217 |
| 大于 25 / 70 / 140 的占比 | 30.2 / 14.1 / 8.6% | 27.7–29.7 / 12.0–14.6 / 7.6–10.1% |
| 光带高度（行能量 > 最大值 10%） | 319px | 279–316px |

录屏中暗部的中位数（12）高于本实现（7），可能来自视频压缩对暗部的抬升。蓝噪纹理、字库和随机布局不同，因此不同帧的画面不会逐像素相同。
