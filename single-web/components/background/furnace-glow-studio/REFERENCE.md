# 图层依据

参考：https://www.unicorn.studio/edit/Mn79nQ16BzKfjpM4NVnC（FURNACE，Remix）。场景没有鼠标、滚动、悬停或出场动画，全部运动来自各层自身的 Speed。

## 图层参数（2026-12-15 在原编辑器逐层读取）

| 图层 | 参数 |
| --- | --- |
| Background | #000000 |
| Image（光槽） | 整幅底图，Fit to artboard，Normal |
| Text box「FURNACE」 | 50/43.8%；Delight regular 37px；字距 105px；#FFFFFF；Normal |
| Fog | 47.6/52.7%；Scale 59；Diffusion 50；Density 49；Turbulence 76；Luminance 32；Chrom. Disp. 36；Scatter 28；Tint #FF8285；Octaves 6；Mix radius 55；Speed 50；Drift 50；Add |
| LeftBeam（Line） | -0.8/78.2%；#FF5458；Scale 14.6；Thickness 13；Phase 100；Skew 17；Opacity 52；Speed 21；Add |
| MiddleBeam（Line） | 61.8/80.1%；#FF5458；Scale 41.4；Thickness 23；Phase 46；Skew 17；Opacity 96；Speed 0；Add |
| RightBeam（Line） | 94.9/81.8%；#FF5458；Scale 22.4；Angle 180；Thickness 3；Phase 45；Skew 17；Opacity 100；Speed 15；Add |
| Noise Fill | 50.6/70.6%；Simplex 2S；Scale 34.4；Amplitude 50；Skew 50；Angle -2；Threshold 50；#FFAAA5 / #AE0020；Position 30；Chroma 52；Speed 25；Pin light |
| Image（像素点遮罩） | 作为 Noise Fill 的遮罩；Screen；Displace 9 |

## 算法依据

编辑器公开加载的前端脚本包含各效果的片元着色器和运行时，effect.js 参照这些实现重写：

- 时间：uTime 在每个 60Hz 帧增加该层 Speed。下文的「5415.5」指雾层的 uTime，等于 5415.5 ÷ 30 秒。
- 雾是六层旋转点噪声，先决定光槽各处的漫射半径，再做 ACES 色调映射并叠加。
- 光脉冲的亮度与纵距成反比，再取 tanh；一个周期横跨三个画面宽度。
- 像素点的颜色来自 OpenSimplex2S，用 Pin light 混合，采样位置随画面颜色偏移。

## 与原作的差别

- **不使用原作的两张图片。** 光槽改为 26 个旋转高斯光核与 18 根 softplus 弯曲光丝，参数由最小二乘拟合得到；立壁与弯角的拉丝质感由数值噪声生成，只对应疏密和方向，不逐根对应原图的笔触。像素点遮罩改为程序化网格。
- 标题字体由 Delight 换成本库统一的 Inter，首字母位置约差 4px，笔画略粗。
- 原作固定裁切画面，本实现在变宽时保持立壁贴边，只拉长地面。
- 另加了浅色背景、仅悬停运动、缓停和减少动态效果，原作没有这些行为。

## 像素对照（2026-12-15）

两边都以 953×814 渲染，划分为 24×21 格取平均色，比较 RGB 的平均绝对误差（0–255）。

静帧（5415.5）：自上而下第 5–21 行共 408 格，平均误差 1.02，最差一行 1.86；画面中线 y=560–758 每隔 2px 取一点，平均 2.1，最大 20。

运动：在同一次录制的三个时刻比较光槽所在的四行。

| 原作 ＼ 本实现 | 5415.5 | 5461 | 5506.5 |
| --- | ---: | ---: | ---: |
| 5415.5 | **1.25** | 12.03 | 8.95 |
| 5461 | 12.12 | **1.19** | 6.31 |
| 5506.5 | 9.51 | 6.46 | **1.25** |

5461 处错开 0.2 秒时误差升到 3.0–3.5，错开 0.5 秒时升到 5.3–6.0，说明速度、方向和起始相位一致。三个时刻前后相隔约 3 秒，没有对照更长时间跨度。
