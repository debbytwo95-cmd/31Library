# Data Mosaic · 数据马赛克

Components / background，入口 index.html，Vue3 + Vite 工作台，独立 WebGL1 + Canvas2D 运行时。

参考与原编辑器实读参数、独立计算公式、近似边界见 [REFERENCE.md](./REFERENCE.md)。已移除上一版的扫描亮带，改为底层双层 Perlin 噪声向右漂移、共享边界的母格分区、独立蓝噪抖色和真实的第二次 GPU 轮廓处理。依据81个录屏样本测量漂移和成熟阶段亮度。

| 参数 | 范围 / 默认值 | 含义 |
| --- | --- | --- |
| flow | 0–100 / 27 | 底层噪声漂移速度 |
| noiseSpeed | 0–100 / 10 | 噪声梯度相位演化 |
| partitionSpeed | 0–100 / 17 | 共享边界变化与分区输送 |
| dither | 0–100 / 39 | 蓝噪阈值与原亮度的混合 |
| ditherSpeed | 0–100 / 50 | 蓝噪阈值相位更新速度 |
| tracking | 0–24 / 8 | GPU测得的活跃网格目标上限，标签表示信号覆盖率的线性尺度 |
| gradient | 0–100 / 90 | 块内渐变 |
| connectionBrightness | 0–200 / 130 | 连线亮度，0不隐藏节点 |
| entranceDuration | 0–3000 / 1500ms | 入场时长，0关闭 |

其余速度、尺寸、散点、噪声细节、颜色、指针反馈、主题、重置保持可调。详情及独立交付默认连续运动；封面使用同一黑底运行时，真实移入运动、移出静止复位。触屏按住或 Enter/空格按住探测光晕，取消与失焦正常释放。减少动态效果、页面隐藏和离开视口暂停时钟。

实例由 mountDataMosaic(root, config) 创建，提供 update/getConfig/reset/replay/play/pause/destroy 与只读 getRegions/getTrackingCells/getTrackers。reset暂停完整初始画面；replay重新入场；重挂载清理旧实例。destroy释放事件、观察器、RAF、缓冲、中间帧缓冲与纹理，支持WebGL上下文恢复。

预览与交付使用同一实现，代码文档内嵌Inter字体及许可；无外部图片或网络依赖，可离线运行。运行 node scripts/data-mosaic.browser.cjs 验证双索引、真实运动、固定分块内的右向纹理相关性、蓝噪独立变化与完全冻结、渐变、指针、连线、参数、离线双实例和手机触控；原生文件粘贴另用 scripts/data-mosaic-clipboard.browser.cjs。
