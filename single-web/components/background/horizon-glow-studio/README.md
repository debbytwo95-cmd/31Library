# Horizon Glow · 地平线辉光

Components / background。入口为 index.html，使用 Vue 3 + Vite 工作台和独立的 WebGL2 运行时（effect.js）。

光源藏在微弯的黑色地平线后，指针越靠近地平线中央，点光越大、星云越亮、横向光晕越厚。五个图层与最后的渐变映射在一个全屏片元着色器内合成。图层参数、算法和对照数据见 [REFERENCE.md](./REFERENCE.md)。

| 参数 | 范围 / 默认值 | 作用 |
| --- | --- | --- |
| rest | 0–100 / 41% | 没有指针时的接近度，也是接近度的下限；调高后调参时光源保持可见 |
| follow | 2–100 / 25% | 每个 60Hz 帧走完剩余距离的比例 |
| beamScale · beamCurve | 0–150 / 95 · 0–200 / 75% | 点光大小及其接近曲线 |
| nebulaBrightness · nebulaCurve | 0–100 / 38 · 0–200 / 29% | 星云亮度及其接近曲线 |
| nebulaScale · nebulaAmplitude · nebulaSize · nebulaSpeed | 65 · 75 · 50 · 20%（均为 0–100） | 星云的纹理密度、起伏、范围与流速 |
| flareThickness · flareCurve | 0–200 / 120 · 0–200 / 125% | 横向光晕厚度及其接近曲线 |
| flareLength · flareOpacity | 0–150 / 55 · 0–100 / 40% | 横向光晕的长度与不透明度 |
| horizon · horizonWidth | 40–95 / 77.7 · 100–400 / 152.9% | 地平线高度（距顶部）与弧面宽度，宽度越大越平 |
| stop0–stop6 | #00070f → #e8f2ff | 渐变映射的七个色标，位置固定为 0 / 18.1 / 36.6 / 53.8 / 70 / 85 / 100% |
| autoplay | 开 | 没有指针时星云是否继续流动 |

详情页和独立交付默认持续流动，指针移出后光照回落到 rest。封面使用同一运行时，autoplay=false、rest=80、horizon=62（避开卡片标题）：只在真实鼠标移入时运动，移出后回落并静止。触屏按住时跟随，抬起、取消或窗口失焦后释放，仍允许纵向滚动。减少动态效果时星云静止，光照直接到位。页面隐藏或离开视口时暂停。

实例由 mountHorizonGlow(root, config) 创建，提供 update / getConfig / getLight / reset / replay / play / pause / destroy。reset 清空时钟并暂停，replay 从首帧重新播放；destroy 释放事件、观察器、RAF、缓冲、程序和 WebGL 上下文。WebGL 上下文丢失后可以恢复。不依赖图片、字体或网络。

验证：构建并运行 `npm run preview`，然后执行 `node scripts/horizon-glow.browser.cjs`。
