# Paper Wind Tunnel · 纸片风洞

Components / gallery。入口为 index.html，使用 Vue3 + Vite 工作台和独立的 WebGL2 运行时（effect.js）。

画面由下至上：纯色背景 → 纸片风洞（Cursor Trail 气流场、Paper Cards、Composite）→ 径向色散 → 画框折射（Viewport）。原场景中央的 IN FOCUS 文字层按用户要求不保留。图层参数、着色器与校准依据见 [REFERENCE.md](./REFERENCE.md)。

| 参数 | 范围 / 默认值 | 作用 |
| --- | --- | --- |
| autoplay | 开 | 持续飞行；关闭后只在指针停留或按住时运动，移出回到首帧 |
| speed · flySpeed | 0–100 / 50 · 40% | 时钟（每帧推进 speed，按 60 帧／秒）与纸片从远到近的行程速度 |
| cardCount · cardSize | 8–24 / 16 张 · 82% | 纸片数量与尺寸，宽高随照片比例 |
| bend · flutter · tumble · shading · fan | 72 · 35 · 45 · 73 · 100% | 卷曲、边缘抖动、翻转、折面明暗、对角展开 |
| radius · scatter · depth · swirl | 75 · 64 · 55 · 41% | 风洞半径、散布、纵深、旋绕 |
| windStrength · windScale · gustSpeed | 45 · 40 · 50% | 共享风场的强度、尺度与变化速度 |
| trackMouse · pushStrength · trailRadius · trailDecay · mouseDepth | 100 · 60 · 33 · 66 · 50% | 指针气流的影响、推力、半径、持续和作用纵深 |
| aberration · aberrationRadius | 78 · 69% | 径向色散强度与中心清晰区 |
| refraction · dispersion | 60 · 50% | 画框折射与折射色散 |
| background · backColor | #ffffff · #ffffff | 背景与纸背颜色；深色主题背景为 #18181c |

挂载：`mountPaperWindTunnel(root, config, images)`，images 为 8 张照片地址（按 i mod 8 分配给纸片）。实例提供 update / getConfig / reset / replay / play / pause / seek / destroy 与只读的 getScene、getMouse；reset 清空时钟与气流并暂停，replay 从首帧播放，seek(秒) 跳到指定时刻（用于测试）。destroy 释放事件、观察器、RAF、帧缓冲、纹理、程序和 WebGL 上下文；上下文丢失后可以恢复。

指针气流需要 EXT_color_buffer_float（RGBA16F 渲染目标），不支持时纸片照常飞行，状态栏显示“WebGL2 · 无指针气流”。照片来自仓库 assets/images，代码文档以 data URI 内嵌照片，无字体依赖。

验证：构建并运行 `npm run preview`，然后执行 `node scripts/paper-wind-tunnel.browser.cjs`，覆盖双索引封面、真实移入移出、持续飞行、画面中央无文字、指针气流、参数、主题、重置、提示词、代码文档、离线双实例、降动效与手机布局。
