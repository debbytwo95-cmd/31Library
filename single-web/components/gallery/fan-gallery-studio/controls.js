// Observed in the ReactDrops Fan Gallery customizer on 2026-11-30.
// Shared by the real Vue template and its DOM controller.
export const numericControls = [
    { key: 'speed', label: '弹簧速度（s）', min: 0.2, max: 2, step: 0.05, group: 'motion', help: '控制弹簧节奏；弹性越高，实际停稳时间越长，并非固定动画时长。' },
    { key: 'stagger', label: '逐张延迟（s）', min: 0, max: 0.3, step: 0.005, group: 'motion', help: '从前方叠放侧依次入场；整叠展开时指抵达后的逐张展开延迟。' },
    { key: 'bounce', label: '入场弹性', min: 0, max: 1, step: 0.05, group: 'motion', help: '0 柔和停稳，较高数值会越过目标并回弹。' },
    { key: 'hoverSpeed', label: '聚焦响应（s）', min: 0.05, max: 1, step: 0.01, group: 'motion', help: '每张卡片独立弹簧的跟随速度。' },
    { key: 'spacing', label: '卡片中心间距', min: 0.15, max: 3, step: 0.01, group: 'motion', help: '中心距离 / 卡片宽度；窄屏先压缩到请求值的 40%，再缩小卡片。' },
    { key: 'curve', label: '曲线下落深度', min: 0, max: 1, step: 0.01, group: 'motion', help: '外侧卡片下落距离 / 卡片高度。' },
    { key: 'tilt', label: '外倾角度（°）', min: 0, max: 60, step: 0.5, group: 'motion', help: '最外侧卡片的倾角，内侧按距中心的比例递减。' },
    { key: 'lift', label: '悬停抬升（px）', min: 0, max: 120, step: 1, group: 'motion', help: '选中卡片抬起、转正并置顶，上方提前预留空间。' },
    { key: 'spread', label: '悬停留白（卡宽）', min: 0, max: 0.5, step: 0.01, group: 'motion', help: '左右两侧先整体移至无重叠，再各自多留此比例的卡片宽度。' },
    { key: 'viewportStart', label: '滚动入场线（%）', min: 1, max: 100, step: 0.01, group: 'playback', help: '从视口顶部量起；按住滑块查看上下滚动入场线。' },
    { key: 'viewportStartUp', label: '向上滚动入场线（%）', min: 0, max: 100, step: 0.01, group: 'playback', help: '向上滚动时，组件底部需到达此线；从视口顶部量起。' },
    { key: 'cardWidth', label: '卡片宽度（px）', min: 120, max: 420, step: 2, group: 'appearance', help: '请求的原始卡宽；无法适配容器时才等比缩小。' },
    { key: 'aspectRatio', label: '图片宽高比', min: 0.3, max: 3, step: 0.01, group: 'appearance', help: '图片宽度 / 高度。' },
    { key: 'radius', label: '图片圆角（px）', min: 0, max: 100, step: 1, group: 'appearance', help: '响应式等比缩放前的圆角。' },
];
export const presetBase = {
    cardWidth: 162, aspectRatio: 0.8, spacing: 0.69, curve: 0.14, tilt: 14.5,
    lift: 42, spread: 0.2, stackFrom: 'left', speed: 0.7, stagger: 0.09,
    bounce: 0.35, hoverSpeed: 0.28, radius: 18,
};
export const presets = [
    { value: 'fan', label: '经典扇形 · Classic fan', values: { ...presetBase } },
    { value: 'tight', label: '紧密堆叠 · Tight stack', values: { ...presetBase, spacing: 0.36, curve: 0.1, tilt: 12, lift: 48, spread: 0.08 } },
    { value: 'wide', label: '宽幅圆弧 · Wide arc', values: { ...presetBase, spacing: 1.8, curve: 0.3, tilt: 26, lift: 30, spread: 0.12 } },
    { value: 'flat', label: '平铺队列 · Flat row', values: { ...presetBase, spacing: 0.72, curve: 0, tilt: 0, lift: 36, spread: 0.05 } },
    { value: 'prints', label: '方形照片 · Square prints', values: { ...presetBase, aspectRatio: 1, radius: 10 } },
    { value: 'springy', label: '弹性展开 · Springy', values: { ...presetBase, bounce: 0.75, speed: 0.9, stagger: 0.07, lift: 52 } },
];
export const imageLibrary = [
    ['apple-gradient-blur.jpg', '红苹果柔焦渐变'], ['red-flower-motion-blur.jpg', '红色花影动态模糊'],
    ['yellow-lily-sky.jpg', '黄色百合与蓝天'], ['peach-gradient-blur.jpg', '粉橙渐变柔焦'],
    ['doves-orange-silhouette.jpg', '橙色人影与白鸽'], ['orange-petals-macro.jpg', '橙色花瓣微距'],
    ['face-orange-petals-blur.jpg', '橙色花影中的侧脸'], ['orange-lily-blur.jpg', '橙色百合柔焦'],
    ['white-flower-motion-blur.jpg', '白色花朵动态模糊'], ['coral-bloom-grain.jpg', '珊瑚色花蕊颗粒渐变'],
    ['peach-flower-blur.jpg', '浅橙花朵与蓝天柔焦'], ['pink-petals-motion-blur.jpg', '粉色花瓣动态模糊'],
].map(([file, alt]) => ({ src: '../../../../assets/images/' + file, alt }));
export const defaultItems = imageLibrary.slice(0, 5);
export function resizeItems(items, count) {
    const center = Math.floor(items.length / 2);
    return Array.from({ length: count }, (_, i) => ({ ...items[center + i - Math.floor(count / 2)] || defaultItems[i % defaultItems.length] }));
}
export function currentPreset(config) {
    return presets.find(preset => Object.entries(preset.values).every(([key, value]) => key === 'cardWidth' || config[key] === value))?.value || 'custom';
}
