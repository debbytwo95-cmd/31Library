# Furnace Glow · 熔炉辉光

Components / background。入口为 index.html，使用 Vue 3 + Vite 工作台和独立的 WebGL2 运行时（effect.js）。

黑色背景上一道 U 形红色光槽，薄雾在槽内翻涌，两道光脉冲沿地线对向流过，像素点随噪声明灭，标题立在光后。光槽由光核与弯曲光丝程序化绘制，不使用图片。图层参数、算法和对照数据见 [REFERENCE.md](./REFERENCE.md)。

| 参数 | 范围 / 默认值 | 作用 |
| --- | --- | --- |
| flow | 0–300 / 100% | 整体流速，同时作用于雾、脉冲和像素点；0 为静止 |
| glow | 0–200 / 100% | 光槽曝光 |
| fogDensity · fogTurbulence · fogScale · fogRadius | 49 · 76 · 59 · 55% | 雾的浓度、翻涌、纹理大小与范围 |
| fogDiffusion · fogLuminance · fogScatter · fogSpeed | 50 · 32 · 28 · 50% | 光槽漫射半径、雾的曝光、散射颗粒与流速 |
| coreThickness · coreLength | 23 · 41.4% | 地线中央的静止白热光 |
| leftThickness · leftLength · leftSpeed | 13 · 14.6 · 21% | 从左向右的脉冲 |
| rightThickness · rightLength · rightSpeed | 3 · 22.4 · 15% | 从右向左的脉冲 |
| dots · dotPitch · dotSpeed | 100% · 8 · 25% | 像素点的强度、间距与闪动速度 |
| title · titleSize · titleSpacing · titleY | FURNACE · 37 · 105 · 43.8% | 标题文字、字号、字距与高度 |
| glowColor · fogColor · beamColor · dotLight · dotDeep · titleColor · background | #f6342b · #ff8285 · #ff5458 · #ffaaa5 · #ae0020 · #ffffff · #000000 | 各层颜色 |
| autoplay | 开 | 没有指针时是否继续流动 |

dotPitch、titleSize、titleSpacing 以画面高度 1230 为单位，随画面等比缩放。画面变宽时立壁仍贴住两侧、形状不变，只拉长地面；标题放不下时等比缩小。

详情页和独立交付默认持续流动。封面使用同一运行时，autoplay=false：只在真实鼠标移入时运动，移出后缓停；画面整体上移 18%，让白热的地线避开卡片标题。触屏按住时运动，抬起、取消或窗口失焦后缓停，仍允许纵向滚动。减少动态效果时画面静止。页面隐藏或离开视口时暂停。

实例由 mountFurnaceGlow(root, config) 创建，提供 update / getConfig / getPulses / seek / reset / replay / play / pause / destroy。seek(秒) 定位到指定时刻；reset 回到首帧并暂停，replay 从首帧重新播放；destroy 释放事件、观察器、RAF、纹理、帧缓冲、程序和 WebGL 上下文。WebGL 上下文丢失后可以恢复。独立代码内嵌 Inter 字体及许可，不依赖图片或网络。

验证：构建并运行 `npm run preview`，然后执行 `node scripts/furnace-glow.browser.cjs`。
