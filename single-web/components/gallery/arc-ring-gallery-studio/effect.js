/* Arc Ring Gallery — independent circular image rail with optional autoplay. */
(() => {
    'use strict';
    const defaults = { cardWidth:224, aspect:147, ringRadius:680, corner:6, arcTop:59, sensitivity:12, friction:90, hoverTravel:7, autoplay:true, speed:4 };
    const limits = { cardWidth:[180,420], aspect:[120,220], ringRadius:[600,1200], corner:[0,28], arcTop:[20,65], sensitivity:[5,30], friction:[80,97], hoverTravel:[0,15], speed:[1,12] };
    function mount(root, options = {}, items = []) {
        root.libraryComponent?.destroy();
        const config = { ...defaults }, cleanups = [], media = matchMedia('(prefers-reduced-motion: reduce)');
        let angle = -11.25, target = angle, position = angle, hover = 0, velocity = 0, frame = 0, last = 0, scale = 1, drag = null, destroyed = false, suspended = false, onscreen = true;
        const wheel = document.createElement('div'); wheel.className = 'arc-ring-wheel';
        const cards = Array.from({ length:16 }, (_, index) => {
            const item = items[index % items.length] || {};
            const card = document.createElement('div'); card.className = 'arc-ring-card';
            const image = document.createElement('img'); image.src = item.src || ''; image.alt = item.alt || ''; image.draggable = false;
            card.append(image); wheel.append(card); return card;
        });
        root.replaceChildren(wheel); root.tabIndex = 0; root.setAttribute('role','region'); root.setAttribute('aria-roledescription','图片画廊');
        root.setAttribute('aria-label','弧环画廊，可横向拖拽、滚轮转动，左右方向键切换，Home 复位');
        function listen(node, name, handler, options) { node.addEventListener(name,handler,options); cleanups.push(() => node.removeEventListener(name,handler,options)); }
        function paint() {
            wheel.style.transform = `rotate(${angle}deg)`;
            root.dataset.angle = angle.toFixed(3);
            root.dataset.moving = String(Boolean(frame));
        }
        function stop() { cancelAnimationFrame(frame); frame = 0; velocity = 0; last = 0; paint(); }
        function settle() {
            suspended = true;
            const id = drag?.id; drag = null;
            if (id !== undefined && root.hasPointerCapture(id)) root.releasePointerCapture(id);
            root.removeAttribute('data-dragging'); hover = 0; target = position = angle; stop();
        }
        function canAutoplay() { return config.autoplay && !suspended && !destroyed && !drag && !media.matches && !document.hidden && onscreen; }
        function resume() { if (destroyed) return; suspended = false; animate(); }
        function tick(time) {
            const dt = Math.min(2,(time - (last || time - 16.667)) / 16.667); last = time;
            if (!drag) {
                if (Math.abs(velocity) > .003) { position += velocity * dt; velocity *= Math.pow(config.friction / 100,dt); }
                else { velocity = 0; if (canAutoplay()) position -= config.speed * dt / 60; }
            }
            target = position + hover;
            angle += (target - angle) * (1 - Math.pow(.77,dt));
            if (!canAutoplay() && Math.abs(target - angle) < .002 && (drag || Math.abs(velocity) < .003)) { angle = target; frame = 0; last = 0; }
            if (Math.abs(position) > 720) { const turns = Math.trunc(position / 360) * 360; position -= turns; target -= turns; angle -= turns; }
            paint(); if (frame) frame = requestAnimationFrame(tick);
        }
        function animate() {
            if (destroyed) return;
            target = position + hover;
            if (media.matches) { stop(); angle = target; paint(); return; }
            if (!frame && (Math.abs(target - angle) > .001 || !drag && Math.abs(velocity) > .003 || canAutoplay())) { frame = requestAnimationFrame(tick); root.dataset.moving = 'true'; }
        }
        function layout() {
            const box = root.getBoundingClientRect();
            // Preserve the reference's large radius and broad horizontal cards at every width.
            scale = Math.min(box.width / 1280, Math.max(.25,box.height / 400));
            const radius = config.ringRadius * scale, width = config.cardWidth * scale;
            wheel.style.left = '50%'; wheel.style.top = (box.height * config.arcTop / 100 + radius) + 'px';
            cards.forEach((card,index) => {
                card.style.width = width + 'px'; card.style.height = width / (config.aspect / 100) + 'px';
                card.style.borderRadius = config.corner * scale + 'px';
                card.style.transform = `translate(-50%,-50%) rotate(${index * 22.5}deg) translateY(${-radius}px)`;
            });
            paint();
        }
        function update(next = {}) {
            if (destroyed) return;
            for (const [key,[min,max]] of Object.entries(limits)) if (Number.isFinite(Number(next[key]))) config[key] = Math.min(max,Math.max(min,Number(next[key])));
            if ('autoplay' in next) config.autoplay = Boolean(next.autoplay);
            layout(); animate();
        }
        function reset() { settle(); angle = target = position = -11.25; paint(); }
        function release(event) {
            if (!drag || event.pointerId !== drag.id) return;
            const active = drag.active, id = drag.id, stale = event.timeStamp - drag.lastTime > 100;
            drag = null; root.removeAttribute('data-dragging');
            if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
            if (!active || stale || media.matches) velocity = 0;
            resume();
        }
        listen(root,'pointerdown',event => {
            if (event.button !== 0 || !event.isPrimary) return;
            settle();
            drag = { id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastTime:event.timeStamp,active:false };
        });
        listen(root,'pointermove',event => {
            if (drag && drag.id === event.pointerId) {
                const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
                if (!drag.active) {
                    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) { settle(); return; }
                    if (Math.abs(dx) < 5) return;
                    drag.active = true; root.setPointerCapture(event.pointerId); root.dataset.dragging = 'true';
                }
                const delta = (event.clientX - drag.lastX) * config.sensitivity / (100 * Math.max(.3,scale));
                const elapsed = Math.max(8,event.timeStamp - drag.lastTime);
                velocity = media.matches ? 0 : Math.max(-3,Math.min(3,delta * 16.667 / elapsed));
                position += delta; drag.lastX = event.clientX; drag.lastTime = event.timeStamp;
                animate();
            } else if (!drag && event.pointerType === 'mouse') {
                const box = root.getBoundingClientRect();
                hover = media.matches ? 0 : ((event.clientX - box.left) / box.width - .5) * config.hoverTravel * 2;
                animate();
            }
        });
        listen(root,'pointerup',release);
        listen(root,'pointercancel',settle); listen(root,'lostpointercapture',() => { if (drag) settle(); });
        listen(root,'pointerleave',() => { if (!drag) { hover = 0; animate(); } });
        listen(root,'wheel',event => {
            if (event.ctrlKey) return;
            event.preventDefault(); settle();
            const pixels = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1);
            position += Math.max(-240,Math.min(240,pixels)) * config.sensitivity / 100; resume();
        },{ passive:false });
        listen(root,'keydown',event => {
            if (!['ArrowLeft','ArrowRight','Home','Escape'].includes(event.key)) return;
            event.preventDefault(); settle();
            if (event.key === 'Home') { position = -11.25; animate(); }
            else if (event.key !== 'Escape') { position += event.key === 'ArrowLeft' ? 22.5 : -22.5; animate(); }
        });
        listen(root,'blur',() => { settle(); resume(); }); listen(window,'blur',settle); listen(window,'focus',resume);
        listen(document,'visibilitychange',() => { if (document.hidden) settle(); else resume(); });
        listen(media,'change',() => { settle(); resume(); });
        const resize = new ResizeObserver(layout); resize.observe(root);
        const visibility = new IntersectionObserver(entries => { if (destroyed) return; onscreen = entries[0].isIntersecting; if (!onscreen) settle(); else resume(); }); visibility.observe(root);
        const api = {
            update, reset, settle, resume, getConfig:() => ({ ...config }),
            inspect:() => ({ angle,position,velocity,moving:Boolean(frame),autoplay:canAutoplay(),dragging:Boolean(drag?.active),reducedMotion:media.matches,disposed:destroyed }),
            destroy() { if (destroyed) return; settle(); destroyed = true; resize.disconnect(); visibility.disconnect(); cleanups.forEach(fn => fn()); root.replaceChildren(); root.removeAttribute('tabindex'); root.removeAttribute('role'); root.removeAttribute('aria-label'); root.removeAttribute('aria-roledescription'); delete root.dataset.angle; delete root.dataset.moving; delete root.libraryComponent; }
        };
        root.libraryComponent = api; update(options); return api;
    }
    window.LibraryArcRing = { defaults,mount };
})();
