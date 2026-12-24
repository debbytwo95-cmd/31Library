import { cubeDefaults, cubeInk, drawCubeDots, mountHalftoneCube } from './effect.js';

const byId = id => document.getElementById(id);
const root = byId('halftone-cube');
const stage = byId('preview-panel');
const effect = mountHalftoneCube(root);

if (!document.documentElement.hasAttribute('data-cover')) {
    const events = new AbortController();
    const panel = document.querySelector('.settings');
    const controls = [...panel.querySelectorAll('input, select')];
    const themes = [...stage.querySelectorAll('[data-stage-theme]')];
    const listen = (element, type, callback) => element.addEventListener(type, callback, { signal: events.signal });
    const delivery = mountLabWorkbench({
        id: 'halftone-cube',
        title: 'Halftone Cube · 半调立方体',
        clear: effect.clear,
        async bundle() {
            const snapshot = effect.getConfig();
            const css = await LibraryDelivery.read(new URL('component.css', location.href).href);
            return {
                html: '<div class="library-halftone-cube" role="button" aria-label="切换立方体拆分阶数"></div>',
                css,
                background: snapshot.theme === 'dark' ? '#18181c' : '#ffffff',
                js: [
                    '(() => {',
                    'const cubeDefaults = Object.freeze(' + JSON.stringify(cubeDefaults) + ');',
                    'const cubeInk = Object.freeze(' + JSON.stringify(cubeInk) + ');',
                    drawCubeDots.toString(),
                    mountHalftoneCube.toString(),
                    'document.querySelectorAll(".library-halftone-cube").forEach(root => mountHalftoneCube(root, ' + JSON.stringify(snapshot) + '));',
                    '})();'
                ].join('\n')
            };
        },
        prompt() {
            const current = effect.getConfig();
            return [
                '实现 Halftone Cube · 半调立方体。使用原生 JavaScript 和 Canvas 2D，在透明画布的固定网点中心采样，绘制等距立方体与带投影的渐隐地面。画面无外部素材。',
                '从正交视角沿视线求交立方体分格；在屏幕固定的交错圆点阵列中心采样，按面光照、接缝遮蔽和地面阴影调整点径。浅色用深墨点，深色用浅粉笔点，自定义颜色覆盖当前主题点色。',
                '指针位置驱动偏航和俯仰，移出或取消后平滑回正。鼠标点击、触屏轻触、键盘 Enter 或空格依次切换单块、2³、3³、4³，再回到单块，最大阶数由 maxGrid 决定。拆分以闭合旧缝、切换分格、张开新缝的顺序进行，保持外包络尺寸。触屏保留纵向滚动。空闲、离开视口或窗口隐藏时停止绘制。减少动态效果时直接完成状态切换。',
                '参数单位：dotSize 为 CSS px 并随小容器适度收密，size 和 tilt 为倍数，duration 为毫秒，positionX 与 positionY 为从左上角起算的百分比，maxGrid 为单轴格数。color 为六位 Hex 或 null（随主题），interactive 控制转向与拆分。当前配置：' + JSON.stringify(current),
                '放置 .library-halftone-cube 容器并加载隔离样式，然后调用 mountHalftoneCube(root, config)。保留透明画布，使底色由宿主决定。每个实例独立，卸载时调用 destroy() 清理监听、动画帧、观察器和画布。'
            ].join('\n\n');
        }
    });

    function sync() {
        const config = effect.getConfig();
        controls.forEach(input => {
            const value = config[input.id];
            if (input.type === 'checkbox') input.checked = value;
            else input.value = input.type === 'color' ? value ?? cubeInk[config.theme] : value;
            if (input.type === 'range') {
                const ratio = (value - Number(input.min)) / (Number(input.max) - Number(input.min));
                input.style.setProperty('--progress', ratio * 100 + '%');
                const output = byId(input.id + '-value');
                output.value = value + ' ' + output.dataset.unit;
            }
        });
        panel.dispatchEvent(new Event('change'));
        delivery.refresh();
    }

    controls.forEach(input => listen(input, 'input', () => {
        let value = input.value;
        if (input.type === 'checkbox') value = input.checked;
        if (input.type === 'range' || input.tagName === 'SELECT') value = Number(value);
        effect.update({ [input.id]: value });
        sync();
    }));
    themes.forEach(button => listen(button, 'click', () => {
        stage.dataset.theme = button.dataset.stageTheme;
        themes.forEach(other => {
            other.classList.toggle('selected', other === button);
            other.setAttribute('aria-pressed', String(other === button));
        });
        effect.update({ theme: stage.dataset.theme });
        sync();
    }));
    listen(byId('reset'), 'click', () => {
        effect.update({ ...cubeDefaults, theme: stage.dataset.theme });
        effect.reset();
        sync();
    });
    byId('cube-renderer').textContent = root.dataset.renderer === 'canvas2d' ? 'Canvas 2D' : '当前浏览器无法创建画布';
    const destroy = effect.destroy;
    effect.destroy = () => {
        events.abort();
        destroy();
    };
    sync();
}
