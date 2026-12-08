(() => {
    'use strict';
    const defaults = Object.freeze({ size:120, gap:40, amplitude:44, wavelength:680, ripple:14, separation:380, radius:12, momentum:94, hoverScale:108, layout:'mirror', autoplay:true, speed:32, direction:'opposite' });
    const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
    function normalize(input) {
        const result = { ...defaults,...input };
        for (const [key,min,max] of [['size',60,180],['gap',4,40],['amplitude',0,65],['wavelength',300,1200],['ripple',0,24],['separation',140,380],['radius',0,32],['momentum',80,98],['hoverScale',100,120],['speed',8,100]]) {
            result[key] = clamp(Number(result[key]) || (min === 0 ? 0 : defaults[key]),min,max);
        }
        if (!['mirror','parallel','offset'].includes(result.layout)) result.layout = 'mirror';
        result.autoplay = Boolean(result.autoplay);
        if (!['opposite','same'].includes(result.direction)) result.direction = 'opposite';
        return result;
    }
    function mount(root,input = {},items = []) {
        root.libraryComponent?.destroy();
        let config = normalize(input), disposed = false, frame = 0, lastTime = 0, scale = 1, width = 1, drag = null, suspended = false, onscreen = true;
        const media = matchMedia('(prefers-reduced-motion: reduce)'), cleanups = [];
        const listen = (node,type,handler,options) => { node.addEventListener(type,handler,options); cleanups.push(() => node.removeEventListener(type,handler,options)); };
        root.classList.add('library-waveflow');
        root.setAttribute('role','region'); root.setAttribute('aria-label','波浪图片轮播');
        root.setAttribute('aria-roledescription','carousel');
        const status = document.createElement('span'); status.className = 'waveflow-sr'; status.setAttribute('aria-live','polite');
        const sources = items.length ? items.map(item => ({ ...item })) : [{ title:'请提供图片',src:'' }];
        const rows = [0,1].map(index => {
            const node = document.createElement('div'); node.className = 'waveflow-row';
            node.tabIndex = 0; node.setAttribute('role','group'); node.setAttribute('aria-label',(index ? '下方' : '上方') + '图片流，左右方向键移动，Home 复位');
            root.append(node);
            return { node,index,offset:0,velocity:0,target:null,tiles:[] };
        });
        root.append(status);
        function build(row) {
            const count = Math.ceil(width / ((config.size + config.gap) * scale)) + 4;
            if (count === row.tiles.length) return;
            row.node.replaceChildren(); row.tiles = [];
            for (let i = 0; i < count; i++) {
                const item = sources[(i + row.index * Math.ceil(sources.length / 2)) % sources.length];
                const tile = document.createElement('div'); tile.className = 'waveflow-tile'; tile.tabIndex = 0;
                tile.setAttribute('role','img'); tile.setAttribute('aria-label',item.title);
                const inner = document.createElement('span'); inner.className = 'waveflow-tile-inner';
                if (item.src) { const image = document.createElement('img'); image.src = item.src; image.alt = ''; image.draggable = false; inner.append(image); }
                tile.append(inner); row.node.append(tile); row.tiles.push(tile);
            }
        }
        function draw() {
            const stride = (config.size + config.gap) * scale, size = config.size * scale;
            root.style.setProperty('--waveflow-size',size + 'px');
            root.style.setProperty('--waveflow-radius',config.radius * scale + 'px');
            root.style.setProperty('--waveflow-hover',config.hoverScale / 100);
            root.dataset.reducedMotion = String(media.matches);
            rows.forEach(row => {
                const period = row.tiles.length * stride;
                row.tiles.forEach((tile,i) => {
                    const x = ((i * stride + row.offset * scale + stride * row.index / 2 + stride * 2) % period + period) % period - stride * 2;
                    const phase = (x + size / 2 - width / 2) / (config.wavelength * scale) * Math.PI * 2;
                    const shift = config.layout === 'offset' && row.index ? Math.PI / 2 : 0;
                    const sign = config.layout === 'mirror' && row.index ? -1 : 1;
                    const wave = Math.sin(phase + shift) * config.amplitude + Math.sin(phase * 2 + shift) * config.ripple;
                    const y = ((row.index ? 1 : -1) * config.separation / 2 + sign * wave) * scale - size / 2;
                    tile.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
                });
            });
        }
        function stop() { cancelAnimationFrame(frame); frame = 0; lastTime = 0; rows.forEach(row => { row.velocity = 0; row.target = null; }); }
        function canAutoplay() { return !disposed && config.autoplay && !media.matches && !document.hidden && onscreen && !suspended && !drag; }
        function tick(time) {
            frame = 0;
            const dt = lastTime ? Math.min(32,time - lastTime) / 16.667 : 1; lastTime = time;
            let moving = false;
            rows.forEach(row => {
                if (row.target !== null) {
                    const delta = row.target - row.offset;
                    if (Math.abs(delta) < .06) { row.offset = row.target; row.target = null; }
                    else { row.offset += delta * (1 - Math.exp(-.19 * dt)); moving = true; }
                } else if (Math.abs(row.velocity) > .07) {
                    row.offset += row.velocity * dt; row.velocity *= Math.pow(config.momentum / 100,dt); moving = true;
                } else {
                    row.velocity = 0;
                    if (canAutoplay()) { row.offset += config.speed / 60 * dt * (row.index && config.direction === 'opposite' ? 1 : -1); moving = true; }
                }
            });
            draw(); root.dataset.moving = String(moving);
            if (moving && !disposed) frame = requestAnimationFrame(tick); else lastTime = 0;
        }
        function start() { if (!frame && !disposed) frame = requestAnimationFrame(tick); }
        function cancelDrag() {
            if (!drag) return;
            const previous = drag; drag = null;
            if (previous.row.node.hasPointerCapture(previous.id)) previous.row.node.releasePointerCapture(previous.id);
            root.classList.remove('is-dragging');
        }
        function settle() { suspended = true; cancelDrag(); stop(); root.dataset.moving = 'false'; }
        function resume() { suspended = false; if (canAutoplay()) start(); }
        function reset() { settle(); rows.forEach(row => { row.offset = 0; }); draw(); }
        function measure() {
            if (disposed) return;
            width = root.clientWidth || 1;
            // Keep both streams visible at small panel sizes.
            const vertical = config.separation + config.size + 2 * (config.amplitude + config.ripple) + 36;
            scale = Math.max(.2,Math.min(1,width / 680,(root.clientHeight || 480) / vertical));
            rows.forEach(build); draw();
        }
        rows.forEach(row => {
            listen(row.node,'focusin',event => {
                const tile = event.target.closest('.waveflow-tile'); if (!tile) return;
                const bounds = tile.getBoundingClientRect(), viewport = root.getBoundingClientRect();
                if (bounds.left < viewport.left || bounds.right > viewport.right) {
                    settle(); row.offset += (viewport.left + viewport.width / 2 - bounds.left - bounds.width / 2) / scale; draw();
                }
            });
            listen(row.node,'pointerdown',event => {
                if (!event.isPrimary || event.button !== 0) return;
                settle();
                drag = { row,id:event.pointerId,startX:event.clientX,startY:event.clientY,lastX:event.clientX,lastTime:performance.now(),moved:false };
            });
            listen(row.node,'pointermove',event => {
                if (!drag || drag.id !== event.pointerId || drag.row !== row) return;
                const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
                if (!drag.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { settle(); return; }
                if (!drag.moved && Math.abs(dx) < 5) return;
                if (!drag.moved) { drag.moved = true; row.node.setPointerCapture(event.pointerId); root.classList.add('is-dragging'); }
                const time = performance.now(), change = (event.clientX - drag.lastX) / scale;
                row.offset += change; row.velocity = clamp(change / Math.max(1,time - drag.lastTime) * 16.667,-35,35);
                drag.lastX = event.clientX; drag.lastTime = time; draw();
            });
            listen(row.node,'pointerup',event => {
                if (!drag || drag.id !== event.pointerId) return;
                if (performance.now() - drag.lastTime > 100 || media.matches) row.velocity = 0;
                cancelDrag(); suspended = false; if (Math.abs(row.velocity) > .07 || canAutoplay()) start();
            });
            listen(row.node,'pointercancel',settle);
            listen(row.node,'lostpointercapture',event => {
                // Touch starts with implicit capture on the tile. Transferring it to
                // the row emits a bubbling loss on that tile; only losing the row's
                // own capture cancels the current gesture.
                if (drag && event.target === row.node && !row.node.hasPointerCapture(drag.id)) settle();
            });
            listen(row.node,'keydown',event => {
                if (!['ArrowLeft','ArrowRight','Home','Escape'].includes(event.key)) return;
                event.preventDefault(); settle();
                if (event.key === 'Escape') return;
                const target = event.key === 'Home' ? 0 : row.offset + (event.key === 'ArrowRight' ? -1 : 1) * (config.size + config.gap);
                if (media.matches) { row.offset = target; draw(); } else { row.target = target; start(); }
                status.textContent = event.key === 'Home' ? '图片流已复位' : '已移动图片流';
            });
        });
        listen(window,'pointerup',() => { if (drag) settle(); });
        listen(root,'focusout',event => { if (!root.contains(event.relatedTarget)) resume(); });
        listen(window,'blur',settle); listen(window,'focus',resume); listen(window,'pagehide',settle);
        listen(document,'visibilitychange',() => { if (document.hidden) settle(); else resume(); });
        listen(media,'change',() => { settle(); draw(); resume(); });
        const observer = new ResizeObserver(measure); observer.observe(root);
        const visibility = new IntersectionObserver(entries => {
            if (disposed) return;
            onscreen = entries[0].isIntersecting; if (!onscreen) settle(); else resume();
        }); visibility.observe(root);
        const api = {
            update(next) { if (disposed) return; settle(); config = normalize({ ...config,...next }); measure(); resume(); },
            reset, settle, resume,
            getConfig:() => ({ ...config }),
            inspect:() => ({ offsets:rows.map(row => row.offset),velocities:rows.map(row => row.velocity),moving:Boolean(frame),dragging:Boolean(drag),reducedMotion:media.matches,autoplay:canAutoplay(),disposed }),
            destroy() { if (disposed) return; settle(); disposed = true; observer.disconnect(); visibility.disconnect(); cleanups.forEach(cleanup => cleanup()); root.replaceChildren(); delete root.libraryComponent; }
        };
        root.libraryComponent = api; api.update(config); return api;
    }
    window.LibraryWaveflow = { defaults,mount };
})();
