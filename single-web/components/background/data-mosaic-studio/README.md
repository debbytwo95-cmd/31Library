# Data Mosaic · 数据马赛克

Components / background。入口为 index.html，使用 Vue3 + Vite 工作台和独立的 WebGL2 运行时（effect.js）。

按 Unicorn Studio「Automations」模板的七个图层顺序重建，每层做一次全屏绘制，下一层读取上一层的结果：Noise Fill → Circle → Mondrian → Dither → Vignette → Blob Tracking（遮罩、峰值、槽位、标记四个通道）→ Outline。图层参数、算法和时间推进的依据见 [REFERENCE.md](./REFERENCE.md)。

| 参数 | 范围 / 默认值 | 对应原图层 |
| --- | --- | --- |
| speed | 0–200 / 100% | 所有图层的时钟倍率 |
| noiseScale · noiseDrift · noiseSpeed · threshold | 534 · 27 · 10 · 90% | Noise Fill：Scale / Drift / Speed / Threshold |
| mondrianAmount · mondrianCurve · mondrianSpeed | 82 · 98 · 17% | Mondrian：Amount / Curve / Speed |
| ditherMix · ditherSpeed | 39 · 50% | Dither：Mix / Speed |
| glowRadius · glowMix | 18.6 · 27% | Circle：Radius / Mix |
| bandPosition · bandRadius | 32 · 38.4% | Vignette：Position Y（距顶部）/ Radius |
| blobCount · blobThreshold · connectionDistance | 8 · 55 · 50% | Blob Tracking：Max blobs / Threshold / Max distance（0 个时关闭追踪） |
| outlineThickness · outlineOpacity | 39 · 67% | Outline：Thickness / Opacity |
| connections · labels | 开 · 开 | Connectors Loop straight 或 None；Labels Size 或 None |
| background · color · glow · highlight · outline | #000000 · #48c9fb · #05a6ec · #ddd3ff · #00a7da | 暗角、Color A、光晕、追踪、轮廓颜色 |

详情页和独立交付默认持续运动。封面使用同一运行时，autoplay=false：真实鼠标移入时运动，移出后回到首帧。光晕跟随鼠标、触点或笔，每帧移动剩余距离的 1/8；离开后停在最后位置。触屏按住时跟随，抬起、取消或窗口失焦后释放，仍允许纵向滚动。减少动态效果时冻结时钟，只保留光晕跟随；页面隐藏或离开视口时暂停。

实例由 mountDataMosaic(root, config) 创建，提供 update / getConfig / reset / replay / play / pause / destroy，以及只读的 getTrackers（读取 16 个槽位中有效的追踪点）和 getScene。reset 清空时钟、追踪纹理和指针并暂停，replay 从首帧重新播放。destroy 释放事件、观察器、RAF、帧缓冲、纹理、程序和 WebGL 上下文。WebGL 上下文丢失后可以恢复。

蓝噪阈值纹理（64×64 环面 void-and-cluster）和数字距离场字库在本地生成，同一页面的多个实例共用；不依赖外部图片或网络。追踪层需要 EXT_color_buffer_float，不支持时只省略追踪标记，状态栏显示“WebGL2 · 无追踪”。代码文档内嵌 Inter 字体及许可。

验证：构建并运行 `npm run preview`，然后执行 `node scripts/data-mosaic.browser.cjs`，覆盖双索引封面、真实移入移出、右向漂移速度、亮度分布、追踪槽位、光晕跟随、参数、主题、提示词、代码文档、离线双实例和手机触控。原生文件粘贴另用 `node scripts/data-mosaic-clipboard.browser.cjs` 验证。
