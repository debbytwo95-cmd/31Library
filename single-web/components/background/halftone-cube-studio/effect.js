// Visual reference: https://prestigeui.com/backgrounds/background-cube
export const cubeDefaults = Object.freeze({
    theme: 'light', color: null, dotSize: 7, size: 1.1, tilt: 1,
    positionX: 50, positionY: 48, maxGrid: 4, duration: 680, interactive: true
});
export const cubeInk = Object.freeze({ light: '#18181c', dark: '#e9e9ed' });

// Sample the scene once per dot on the screen-space lattice.
export function drawCubeDots(ctx, frame) {
    const { w, h, centerX, centerY, yaw, elevation, scale, pitch, grid, gap, dark, color } = frame;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(elevation), sp = Math.sin(elevation);
    const camera = [sy * cp, sp, cy * cp];
    const right = [cy, 0, -sy];
    const up = [-sy * sp, cp, -cy * sp];
    const invView = camera.map(value => -1 / value);
    const turn = yaw - Math.PI / 4;
    const light = [-.69 + turn * .85, 1, .42 - turn * .80];
    const strength = Math.hypot(...light);
    const invLight = light.map(value => 1 / (value || 1e-8));
    const halfCell = .5 / grid;
    const cellInset = gap / grid;

    function hitBox(x, y, z, inv, x0, y0, z0, x1, y1, z1) {
        const a = (x0 - x) * inv[0], b = (x1 - x) * inv[0];
        const c = (y0 - y) * inv[1], d = (y1 - y) * inv[1];
        const e = (z0 - z) * inv[2], f = (z1 - z) * inv[2];
        return [Math.max(Math.min(a, b), Math.min(c, d), Math.min(e, f)),
            Math.min(Math.max(a, b), Math.max(c, d), Math.max(e, f))];
    }

    function shade(x, y, z, depth, low, high) {
        const point = [x - camera[0] * depth, y - camera[1] * depth, z - camera[2] * depth];
        const normal = point.map((value, axis) => (2 * value - low[axis] - high[axis]) / (high[axis] - low[axis]));
        let axis = 0;
        if (Math.abs(normal[1]) > Math.abs(normal[axis])) axis = 1;
        if (Math.abs(normal[2]) > Math.abs(normal[axis])) axis = 2;
        const sign = Math.sign(normal[axis]);
        const lit = Math.max(0, light[axis] * sign / strength);
        const sheen = Math.max(0, camera[axis] * sign);
        const recess = point[axis] * sign < .499 ? .11 : 0;
        const luminance = Math.min(.90, Math.max(.08, .13 + .71 * lit + .14 * sheen - recess));
        return dark ? .20 + .72 * luminance : 1.04 - luminance;
    }

    function sampleCube(x, y, z) {
        const [entry, exit] = hitBox(x, y, z, invView, -.5, -.5, -.5, .5, .5, .5);
        if (exit < entry) return undefined;
        if (!gap) return shade(x, y, z, entry, [-.5, -.5, -.5], [.5, .5, .5]);
        for (let t = entry, i = 0; i < 12 && t < exit - .00005; i++) {
            const cell = [x, y, z].map((origin, axis) =>
                Math.min(grid - 1, Math.max(0, Math.floor((origin - camera[axis] * (t + .00005) + .5) * grid))));
            const low = cell.map(index => index / grid - .5);
            const high = low.map(value => value + 2 * halfCell);
            const [, next] = hitBox(x, y, z, invView, ...low, ...high);
            for (let axis = 0; axis < 3; axis++) {
                if (cell[axis] > 0) low[axis] += cellInset;
                if (cell[axis] < grid - 1) high[axis] -= cellInset;
            }
            const [near, far] = hitBox(x, y, z, invView, ...low, ...high);
            if (far >= near && far >= t - .0001 && near <= next + .0001) return shade(x, y, z, near, low, high);
            t = next;
        }
        return undefined;
    }

    function sampleFloor(x, y, z) {
        const depth = (y + .502) / sp;
        const px = x - camera[0] * depth, pz = z - camera[2] * depth;
        const distance = px * px + pz * pz;
        if (distance > 7) return 0;
        const ground = .21 * Math.exp(-distance * 1.20);
        let shadow = 0;
        // The widest penumbra sample bounds the other three samples.
        if (Math.abs(px) < .61 + Math.abs(light[0]) && Math.abs(pz) < .61 + Math.abs(light[2])) {
            for (const spread of [-.108, -.036, .036, .108]) {
                const edge = .5 + spread;
                const [near, far] = hitBox(px, -.502, pz, invLight, -edge, -.499, -edge, edge, .5, edge);
                if (far >= Math.max(0, near)) shadow += .25;
            }
        }
        return dark ? ground * .54 + .24 * (1 - shadow) * Math.exp(-distance * .85) :
            Math.max(ground, shadow * (.77 + .18 * Math.exp(-distance * 3.5)));
    }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.beginPath();
    const stepY = pitch * Math.sqrt(3) * .5;
    const firstRow = Math.ceil(-h / (2 * stepY));
    const lastRow = Math.floor(h / (2 * stepY));
    for (let row = firstRow; row <= lastRow; row++) {
        const py = h / 2 + row * stepY;
        const v = (h - py - centerY) / scale;
        const offset = w / 2 + (Math.abs(row) % 2) * pitch * .5;
        const first = offset - Math.floor(offset / pitch) * pitch;
        for (let px = first; px <= w; px += pitch) {
            const u = (px - centerX) / scale;
            const x = camera[0] * 4 + right[0] * u + up[0] * v;
            const y = camera[1] * 4 + up[1] * v;
            const z = camera[2] * 4 + right[2] * u + up[2] * v;
            const cube = u * u + v * v <= .76 ? sampleCube(x, y, z) : undefined;
            const tone = cube ?? sampleFloor(x, y, z);
            if (tone < .009) continue;
            const radius = pitch * .515 * Math.sqrt(Math.min(1, tone));
            ctx.moveTo(px + radius, py);
            ctx.arc(px, py, radius, 0, 2 * Math.PI);
        }
    }
    ctx.fill();
}

export function mountHalftoneCube(root, initial = {}) {
    root.libraryComponent?.destroy();
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    root.append(canvas);

    const context = canvas.getContext('2d');
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const limits = { dotSize: [3, 14], size: [.5, 1.45], tilt: [0, 1.8], positionX: [24, 76],
        positionY: [28, 67], maxGrid: [1, 4], duration: [200, 1400] };
    const config = { ...cubeDefaults };
    const events = new AbortController();
    let visible = true, dirty = true, destroyed = false, request = 0, previous = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0, touchId = null;
    let grid = 1, gap = 0, transition = null;

    function draw() {
        const width = root.clientWidth, height = root.clientHeight;
        if (!width || !height || !context || context.isContextLost?.()) return;
        const ratio = Math.min(devicePixelRatio || 1, 1.5, 2048 / Math.max(width, height));
        const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;

        const dark = config.theme === 'dark';
        const color = config.color ?? cubeInk[config.theme];
        const centerX = w * config.positionX / 100, centerY = h * (1 - config.positionY / 100);
        const yaw = Math.PI / 4 + x * .32 * config.tilt, elevation = .56 + y * .20 * config.tilt;
        const scale = Math.min(w * .265, h * .335) * config.size;
        const pitch = config.dotSize * Math.min(1, Math.max(.58, Math.min(width, height) / 480)) * ratio;
        drawCubeDots(context, { w, h, centerX, centerY, yaw, elevation, scale, pitch, grid, gap, dark, color });
    }

    const spacing = grid => grid === 1 ? 0 : .095;
    const ease = v => v * v * (3 - 2 * v);
    function frame(now) {
        request = 0;
        const elapsed = previous ? Math.min(50, now - previous) : 16;
        previous = now;
        if (transition) {
            const { from, to, startGap, startTime, duration } = transition;
            const t = Math.min(1, (now - startTime) / duration);
            // Close the old seams, switch topology while joined, then open
            // the new seams. This also supports interrupting an active split.
            const join = to === 1 ? 1 : from === 1 ? 0 : .39;
            grid = t >= join ? to : from;
            gap = t < join ? startGap * (1 - ease(t / join)) :
                to === 1 ? 0 : spacing(to) * ease((t - join) / (1 - join));
            if (t === 1) transition = null;
            dirty = true;
        }
        if (x !== targetX || y !== targetY) {
            const follow = media.matches ? 1 : 1 - Math.exp(-elapsed / 75);
            x += (targetX - x) * follow;
            y += (targetY - y) * follow;
            if (Math.abs(x - targetX) < .001) x = targetX;
            if (Math.abs(y - targetY) < .001) y = targetY;
            dirty = true;
        }
        if (dirty) { dirty = false; draw(); }
        if (transition || x !== targetX || y !== targetY) schedule();
        else previous = 0;
    }

    function schedule() {
        if (!request && !destroyed && visible && !document.hidden && context) request = requestAnimationFrame(frame);
    }

    function cancelPointer() {
        touchId = null;
        targetX = targetY = 0;
        schedule();
    }

    function track(event) {
        if (!config.interactive || (event.pointerType === 'touch' && event.pointerId !== touchId)) return;
        const rect = root.getBoundingClientRect();
        targetX = 2 * Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) - 1;
        targetY = 2 * Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) - 1;
        schedule();
    }

    function advance() {
        if (!config.interactive || config.maxGrid === 1 || !context) return;
        const to = (transition?.to ?? grid) % config.maxGrid + 1;
        if (media.matches) {
            grid = to;
            gap = spacing(to);
            transition = null;
            dirty = true;
        } else {
            transition = { from: grid, to, startGap: gap, startTime: performance.now(), duration: config.duration };
        }
        schedule();
    }

    function clear() {
        x = y = targetX = targetY = 0;
        touchId = null;
        dirty = true;
        schedule();
    }

    function reset() {
        transition = null;
        grid = 1;
        gap = 0;
        clear();
    }

    function update(changes) {
        for (const [key, [min, max]] of Object.entries(limits)) {
            if (typeof changes[key] !== 'number' || !Number.isFinite(changes[key])) continue;
            config[key] = Math.max(min, Math.min(max, changes[key]));
        }
        config.maxGrid = Math.round(config.maxGrid);
        if (changes.theme === 'dark' || changes.theme === 'light') config.theme = changes.theme;
        if (changes.color === null || /^#[\da-f]{6}$/i.test(changes.color)) config.color = changes.color;
        if (typeof changes.interactive === 'boolean') config.interactive = changes.interactive;
        if (grid > config.maxGrid || transition?.to > config.maxGrid) reset();
        if (!config.interactive) clear();
        const canRender = Boolean(context);
        const enabled = canRender && config.interactive && config.maxGrid > 1;
        root.tabIndex = enabled ? 0 : -1;
        root.setAttribute('aria-disabled', String(!enabled));
        root.dataset.interactive = String(config.interactive && canRender);
        dirty = true;
        schedule();
    }

    function listen(target, type, fn) {
        target.addEventListener(type, fn, { signal: events.signal });
    }
    function pause() {
        cancelAnimationFrame(request);
        request = previous = 0;
    }
    function motionPreference() {
        if (media.matches && transition) {
            grid = transition.to;
            gap = spacing(grid);
            transition = null;
        }
        dirty = true;
        schedule();
    }
    listen(root, 'pointermove', track);
    listen(root, 'pointerenter', track);
    listen(root, 'pointerdown', event => {
        if (event.pointerType !== 'touch' || !event.isPrimary) return;
        touchId = event.pointerId;
        track(event);
    });
    listen(root, 'pointerup', event => { if (event.pointerId === touchId) cancelPointer(); });
    listen(root, 'pointerleave', cancelPointer);
    listen(root, 'pointercancel', cancelPointer);
    listen(root, 'lostpointercapture', event => { if (event.pointerId === touchId) cancelPointer(); });
    listen(root, 'click', advance);
    listen(root, 'keydown', event => {
        if (!['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'Enter' && !event.repeat) advance();
    });
    listen(root, 'keyup', event => {
        if (event.key !== ' ') return;
        event.preventDefault();
        advance();
    });
    listen(window, 'blur', cancelPointer);
    listen(document, 'visibilitychange', () => {
        if (document.hidden) { cancelPointer(); pause(); } else schedule();
    });
    listen(media, 'change', motionPreference);
    listen(canvas, 'contextrestored', () => { dirty = true; schedule(); });
    const sizeObserver = new ResizeObserver(() => { dirty = true; schedule(); });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) { dirty = true; schedule(); }
        else { clear(); pause(); }
    });
    sizeObserver.observe(root);
    visibilityObserver.observe(root);
    root.dataset.renderer = context ? 'canvas2d' : 'unavailable';
    update(initial);

    const api = {
        update, clear, reset,
        getConfig: () => ({ ...config }),
        getState: () => ({ grid, separation: gap, x, y, moving: Boolean(request) }),
        destroy() {
            if (destroyed) return;
            destroyed = true;
            pause();
            events.abort();
            sizeObserver.disconnect();
            visibilityObserver.disconnect();
            canvas.remove();
            delete root.dataset.renderer;
            delete root.dataset.interactive;
            root.removeAttribute('tabindex');
            root.removeAttribute('aria-disabled');
            delete root.libraryComponent;
        }
    };
    root.libraryComponent = api;
    return api;
}
