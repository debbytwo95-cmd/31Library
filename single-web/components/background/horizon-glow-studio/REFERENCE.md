# 图层依据

参考：https://www.unicorn.studio/edit/3i7roqQISflYlMEd6aBJ?template=true（Beyond Horizons，Remix 模板）。编辑器需要登录才能打开。按要求不复刻其中的文字图层。

## 图层参数（2026-12-15 在原编辑器逐层读取，画板 1440×900）

| 图层（由底向上） | 参数 | 指针接近时 |
| --- | --- | --- |
| Background | #000000 | — |
| Beam（Point） | 50/77.8%；#6619FF；Phase 50；Skew 50；Opacity 100；Add | Scale 0 → 95；Curve 75；Momentum 51 |
| Nebula | 50/77.7%；Scale 65；Amplitude 75；Base #C29CFF；Emission #535353；Circle，Scale 50，Amount 50；3D depth Off；Speed 20；Direction 0/0/Z100；Add | Brightness 0 → 38；Curve 29；Momentum 25 |
| Silhouette | 黑色椭圆；50/77.7%，锚点在顶部中央；宽 152.9%；Feather 0；Normal | — |
| Beam（Line） | 50/78%；#1F1B8C；Scale 55；Phase 50；Opacity 40；Screen | Thickness 0 → 120；Curve 125；Momentum 25 |
| Gradient Map | Phase 25；Scale 50；Mirror；Mix 100；#00070F@0、#002651@18.1、#00478C@36.6、#006DD3@53.8、#459AFF@70、#9CC7FF@85、#E8F2FF@100 | — |

三个指针事件均为 Proximity，中心 50/78%，Axes both，Spring 0。

## 算法依据

编辑器公开加载的前端脚本包含各效果的片元着色器和运行时，effect.js 按这些实现重写：

- 接近度 near = 1 − min(1, 像素距离 / 画面对角线)，进度 = near^(1+4×Curve)。0 < Momentum < 100% 时每帧走完剩余距离的 1/4；本实现用 follow=25% 表示，并按实际帧间隔换算。
- 原效果的指针初始位于画面左上角，在 16:10 画面上 near≈0.41，因此 rest 默认 41%。原效果在指针离开画面后保留最后位置，本实现改为回落到 rest，以符合本库的复位规则。
- 时间：uTime 在每个 60Hz 帧增加 Speed，星云沿 Z 轴以 uTime×0.05 前进。
- 渐变映射的 Phase、Scale 和 Mirror 组合后等价于 smoothstep(0, 1, 明度)，色标之间用 OKLab 插值。
- 横向光晕的长度衰减中心在 53%，比光源略偏右。此值由左右两端的像素对照得出。
- 原着色器使用边界颠倒的 smoothstep（GLSL 未定义行为），这里改写为等价的正向形式。
- 原效果用远程蓝噪图片抖动光线步进起点，这里改用交错梯度噪声，颗粒图案不同，不影响形态。

## 像素对照（2026-12-15）

以编辑器预览画布的相同尺寸渲染，比较 RGB 三通道的平均绝对误差（0–255）。

不受星云影响的区域（地平线以下及画面左缘），1142×714：

| 指针位置 | near | 取样点 | 平均误差 | 最大误差 |
| --- | ---: | ---: | ---: | ---: |
| 光源处 | 1.00 | 66 | 0.17 | 2.7 |
| 右上方 | 0.71 | 66 | 0.22 | 2.0 |
| 光源正上方 | 0.83 | 60 | 0.13 | 1.3 |

星云区域（204 个点，1222×764，near≈0.836）：参考页每隔约 8 秒取一帧，在本实现的时间轴上搜索最接近的时刻。三帧分别对应 2.66、3.02、3.36 秒，间隔均匀，平均误差 1.4、1.2、1.0；0–120 秒内其他时刻的误差中位数为 10–11。后台页面的帧率较低，所以参考页的 8 秒只推进约 0.35 秒的动画时间。
