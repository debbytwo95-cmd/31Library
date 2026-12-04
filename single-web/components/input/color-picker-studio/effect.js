/* Color Picker · adapted from Arc UI https://uiarc.dev/components/color-picker
 * Native DOM runtime for Vue workbench, covers and standalone delivery. */
(() => {
    'use strict';
    if (window.LibraryColorPicker) return;
    const { parseColor, toHex, format, contrast, level, hsvToRgb, clamp } = window.LibraryColorMath;
    const defaults = { value: '#2F6BFF', label: 'Accent', background: '#FFFFFF', defaultFormat: 'hex', maxSwatches: 7, motionMs: 420, swatches: [] };
    let nextId = 0;
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const config = { ...defaults, ...options };
        const uid = 'cp-' + ++nextId;
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const events = new AbortController(), animations = new Set();
        let hsva = parseColor(config.value), kind = config.defaultFormat, swatches = [...config.swatches];
        let open = false, destroyed = false, draft = null, frame = 0, last = 0, active = null, eye = null, focusIndex = 0, fade = null;
        const channels = {};
        root.classList.add('library-color-picker');
        root.innerHTML = `<button class="cp-trigger" type="button" aria-haspopup="dialog" aria-expanded="false"><span class="cp-chip"><span></span></span><span class="cp-triggerText"><span class="cp-name"></span><span class="cp-hex"></span></span></button><div class="cp-float" hidden><div class="cp-panel" role="dialog" id="${uid}-panel" aria-label="颜色选择器"><div class="cp-head"><span class="cp-chip"><span></span></span><span class="cp-triggerText"><span class="cp-name"></span><span class="cp-hex"></span></span><span class="cp-headActions"><button class="cp-action cp-eye" type="button" aria-label="从屏幕取色">取色</button><button class="cp-iconButton cp-done" type="button" aria-label="完成选择"></button></span></div><div class="cp-body"><div class="cp-area"><div class="cp-areaThumb" role="slider" tabindex="0" aria-label="饱和度与亮度" aria-roledescription="二维滑块" aria-valuemin="0" aria-valuemax="100"></div></div><div class="cp-slider cp-hue"><div class="cp-sliderThumb" role="slider" tabindex="0" aria-label="色相" aria-valuemin="0" aria-valuemax="360"></div></div><div class="cp-slider cp-alpha"><div class="cp-sliderThumb" role="slider" tabindex="0" aria-label="不透明度" aria-valuemin="0" aria-valuemax="100"></div></div><div class="cp-field"><button class="cp-format" type="button" aria-label="切换颜色格式"></button><span class="cp-inputWrap"><input class="cp-input" aria-label="颜色值" spellcheck="false" autocomplete="off" aria-describedby="${uid}-error"><span class="cp-morph" aria-hidden="true" hidden></span></span></div><p class="cp-error" id="${uid}-error" aria-live="polite"></p><div class="cp-contrast"><span class="cp-sample" aria-hidden="true">Aa</span><span class="cp-ratio"></span><span class="cp-against">against background</span><span class="cp-grade"></span><span class="cp-srOnly" role="status"></span></div><div class="cp-swatches"><button class="cp-add" type="button" aria-label="添加当前颜色"></button><div class="cp-swatchList" role="listbox" aria-label="已存颜色" aria-orientation="horizontal"></div></div></div></div></div>`;
        const $ = name => root.querySelector('.cp-' + name), all = name => root.querySelectorAll('.cp-' + name + ':not([data-exit])');
        const trigger = $('trigger'), panel = $('panel'), floating = $('float'), body = $('body'), input = $('input');
        const area = $('area'), areaThumb = $('areaThumb'), hueThumb = $('hue .cp-sliderThumb'), alphaThumb = $('alpha .cp-sliderThumb');
        let width = 304, height = 400, triggerWidth = 150, triggerHeight = 44;
        function listen(node, type, fn, extra = {}) { node.addEventListener(type, fn, { ...extra, signal: events.signal }); }
        function animate(node, frames, opts = {}) {
            if (media.matches || destroyed) return null;
            const a = node.animate(frames, { duration: 260, easing: 'ease-out', ...opts });
            animations.add(a); a.finished.then(() => animations.delete(a), () => animations.delete(a)); return a;
        }
        function schedule() { if (!frame && !destroyed) { last = performance.now(); frame = requestAnimationFrame(tick); } }
        function follow(key, target, initial = false) {
            const c = channels[key] ||= { x: target, v: 0, t: target };
            c.t = target;
            if (media.matches || initial) { c.x = target; c.v = 0; }
            schedule();
        }
        function renderMotion() {
            const p = clamp(channels.progress?.x || 0);
            panel.style.clipPath = media.matches ? 'none' : `inset(0px ${(width - triggerWidth) * (1 - p)}px ${(height - triggerHeight) * (1 - p)}px 0px round ${22 + p * 4}px)`;
            panel.style.opacity = media.matches ? p : 1;
            body.style.opacity = clamp((p - .35) / .55);
            body.style.transform = `translateY(${-10 * (1 - p)}px)`;
            $('headActions').style.opacity = clamp((p - .35) / .55);
            areaThumb.style.left = (channels.s?.x || 0) * 100 + '%';
            areaThumb.style.top = (1 - (channels.v?.x || 0)) * 100 + '%';
            hueThumb.style.left = (channels.h?.x || 0) / 360 * 100 + '%';
            alphaThumb.style.left = (channels.a?.x || 0) * 100 + '%';
            $('ratio').textContent = (channels.ratio?.x || 1).toFixed(2) + ':1';
            if (!open && p < .0005 && !fade) floating.hidden = true;
        }
        function tick(now) {
            frame = 0;
            const dt = Math.min((now - last) / 1000, .032); last = now;
            let moving = false;
            for (const [key, c] of Object.entries(channels)) {
                if (media.matches) { c.x = c.t; c.v = 0; continue; }
                const k = key === 'progress' ? 400 * (420 / config.motionMs) ** 2 : active ? 1750 : 400;
                const damping = 2 * Math.sqrt(k) * .93;
                for (let i = 0; i < 4; i++) { c.v += (k * (c.t - c.x) - damping * c.v) * dt / 4; c.x += c.v * dt / 4; }
                if (Math.abs(c.t - c.x) < .0001 && Math.abs(c.v) < .001) { c.x = c.t; c.v = 0; }
                else moving = true;
            }
            renderMotion();
            if (moving) frame = requestAnimationFrame(tick);
        }
        function measure() {
            width = panel.offsetWidth || width; height = panel.offsetHeight || height;
            triggerWidth = trigger.offsetWidth; triggerHeight = trigger.offsetHeight; renderMotion();
        }
        const observer = new ResizeObserver(measure); observer.observe(panel); observer.observe(trigger);
        function clearError() { input.removeAttribute('aria-invalid'); $('error').textContent = ''; $('field').removeAttribute('data-invalid'); }
        function cancelMorph() { $('morph').hidden = true; input.removeAttribute('data-morphing'); }
        function render(initial = false) {
            if (config.allowAlpha === false) hsva.a = 1;
            $('alpha').hidden = config.allowAlpha === false;
            const hex = toHex(hsva), rgb = hsvToRgb(hsva), css = `rgb(${Math.round(rgb.r * 255)} ${Math.round(rgb.g * 255)} ${Math.round(rgb.b * 255)} / ${hsva.a})`;
            root.style.setProperty('--picker-color', css);
            root.style.setProperty('--picker-opaque', toHex({ ...hsva, a: 1 }));
            root.style.setProperty('--picker-hue', `hsl(${hsva.h} 100% 50%)`);
            root.style.setProperty('--picker-bg', config.background);
            hueThumb.style.setProperty('--thumb-fill', `hsl(${hsva.h} 100% 50%)`);
            alphaThumb.style.setProperty('--thumb-fill', css);
            root.querySelectorAll('.cp-trigger > .cp-chip > span, .cp-head > .cp-chip > span').forEach(node => node.style.background = css);
            all('name').forEach(node => node.textContent = config.label);
            all('hex').forEach(node => node.textContent = hex);
            if (draft === null) input.value = format(hsva, kind);
            $('format').textContent = { hex: 'Hex', rgb: 'RGB', hsl: 'HSL', oklch: 'OKLCH' }[kind];
            $('format').setAttribute('aria-label', `当前格式 ${kind}，切换颜色格式`);
            input.setAttribute('aria-label', config.label + ' 颜色值 ' + kind);
            areaThumb.setAttribute('aria-valuenow', Math.round(hsva.s * 100));
            areaThumb.setAttribute('aria-valuetext', `饱和度 ${Math.round(hsva.s * 100)}%，亮度 ${Math.round(hsva.v * 100)}%`);
            for (const [thumb, value, unit] of [[hueThumb, hsva.h, '度'], [alphaThumb, hsva.a * 100, '%']]) {
                thumb.setAttribute('aria-valuenow', Math.round(value)); thumb.setAttribute('aria-valuetext', Math.round(value) + unit);
            }
            const bg = hsvToRgb(parseColor(config.background) || parseColor('#fff'));
            const ratio = contrast(hsva, bg), grade = level(ratio);
            $('grade').textContent = grade; $('grade').dataset.grade = ratio >= 4.5 ? 'pass' : ratio >= 3 ? 'large' : 'fail';
            $('srOnly').textContent = `对比度 ${ratio.toFixed(2)} 比 1，${grade}`;
            $('add').setAttribute('aria-label', `添加当前颜色 ${hex}`);
            root.dataset.value = hex;
            for (const key of ['s', 'v', 'h', 'a']) follow(key, hsva[key], initial);
            follow('ratio', ratio, initial);
            all('swatch').forEach((node, i) => { node.setAttribute('aria-selected', String(swatches[i].color === hex)); node.toggleAttribute('data-current', swatches[i].color === hex); });
            if (media.matches) renderMotion();
        }
        function changed() {
            if (config.allowAlpha === false) hsva.a = 1;
            config.value = toHex(hsva); render();
            root.dispatchEvent(new CustomEvent('colorchange', { detail: snapshot() }));
        }
        function submit() {
            if (draft === null) return true;
            const next = parseColor(draft, hsva.h);
            if (!next) {
                input.setAttribute('aria-invalid', 'true'); $('field').setAttribute('data-invalid', '');
                $('error').textContent = '请输入 Hex、RGB、HSL 或 OKLCH 颜色';
                animate($('field'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320 });
                return false;
            }
            hsva = next; draft = null; clearError(); changed(); return true;
        }
        function stopDrag() {
            const previous = active; active = null;
            if (previous) { try { previous.node.releasePointerCapture(previous.id); } catch {} previous.node.removeAttribute('data-active'); }
        }
        function show(focus = true) {
            if (destroyed || open) return;
            open = true; floating.hidden = false; panel.inert = false;
            fade?.cancel(); fade = null;
            floating.setAttribute('data-open', ''); trigger.setAttribute('aria-expanded', 'true'); trigger.setAttribute('aria-controls', panel.id);
            measure(); follow('progress', 1);
            if (media.matches) {
                fade = panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
                const current = fade; animations.add(current);
                current.finished.then(() => { animations.delete(current); if (fade === current) fade = null; }, () => animations.delete(current));
            }
            if (focus) areaThumb.focus({ preventScroll: true });
            root.dispatchEvent(new CustomEvent('openchange', { detail: { open: true, restoreFocus: focus } }));
        }
        function hide(focus = true, instant = false) {
            const wasOpen = open;
            const wasVisible = !floating.hidden;
            fade?.cancel(); fade = null;
            open = false; stopDrag(); eye?.abort(); eye = null; draft = null; cancelMorph(); clearError(); render();
            panel.inert = true; floating.removeAttribute('data-open'); trigger.setAttribute('aria-expanded', 'false'); trigger.removeAttribute('aria-controls');
            if (media.matches && !instant && wasVisible) {
                fade = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
                const current = fade; animations.add(current);
                current.finished.then(() => { animations.delete(current); if (fade === current) { fade = null; if (!open) floating.hidden = true; } }, () => animations.delete(current));
            }
            follow('progress', 0, instant); if (instant) renderMotion();
            if (focus) trigger.focus({ preventScroll: true });
            if (wasOpen) root.dispatchEvent(new CustomEvent('openchange', { detail: { open: false, restoreFocus: focus } }));
        }
        function bindPad(node, axis) {
            function read(e) {
                const r = node.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
                if (axis === 'area') { hsva.s = x; hsva.v = 1 - y; }
                else if (axis === 'hue') hsva.h = x * 359.99;
                else hsva.a = x;
                draft = null; cancelMorph(); clearError(); changed();
            }
            listen(node, 'pointerdown', e => {
                if (e.button !== 0 || active) return;
                e.preventDefault(); node.setPointerCapture(e.pointerId); active = { node, id: e.pointerId };
                node.setAttribute('data-active', ''); node.querySelector('[role=slider]').focus({ preventScroll: true }); read(e);
            });
            listen(node, 'pointermove', e => { if (active?.node === node && active.id === e.pointerId) read(e); });
            for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(node, name, () => { if (active?.node === node) stopDrag(); });
            listen(node.querySelector('[role=slider]'), 'keydown', e => {
                const step = e.shiftKey || e.key.startsWith('Page') ? 10 : 1;
                const dx = ['ArrowRight', 'PageUp'].includes(e.key) ? step : ['ArrowLeft', 'PageDown'].includes(e.key) ? -step : 0;
                const dy = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0;
                if (!dx && !dy && !['Home', 'End'].includes(e.key)) return;
                e.preventDefault();
                if (axis === 'area') { hsva.s = clamp(hsva.s + dx / 100); hsva.v = clamp(hsva.v + dy / 100); if (e.key === 'Home') hsva.s = hsva.v = 0; if (e.key === 'End') hsva.s = hsva.v = 1; }
                else { const key = axis === 'hue' ? 'h' : 'a', max = axis === 'hue' ? 359.99 : 1; hsva[key] = e.key === 'Home' ? 0 : e.key === 'End' ? max : clamp(hsva[key] + (dx || dy) * (axis === 'hue' ? 1 : .01), 0, max); }
                draft = null; clearError(); changed();
            });
        }
        bindPad(area, 'area'); bindPad($('hue'), 'hue'); bindPad($('alpha'), 'alpha');
        function swatchChange() { config.swatches = [...swatches]; root.dispatchEvent(new CustomEvent('colorchange', { detail: snapshot() })); }
        function layoutBefore() { return new Map([...all('swatchSlot')].map(node => [node.dataset.id, node.getBoundingClientRect().left])); }
        function drawSwatches(before = new Map(), added) {
            const previous = new Map([...all('swatchSlot')].map(node => [node.dataset.id, node]));
            const nodes = swatches.map((entry, index) => {
                let slot = previous.get(entry.id);
                if (!slot) {
                    slot = document.createElement('div'); slot.className = 'cp-swatchSlot'; slot.dataset.id = entry.id;
                    slot.innerHTML = '<button class="cp-swatch" role="option" type="button"><span class="cp-chip cp-swatchChip"><span></span></span></button>';
                    // Delegation on the list keeps removed swatches free of listeners.
                }
                slot.querySelector('.cp-chip > span').style.background = entry.color;
                const b = slot.querySelector('button'); b.tabIndex = index === focusIndex ? 0 : -1;
                b.setAttribute('aria-label', `${entry.color}，Alt 加左右键排序，Delete 删除`);
                return slot;
            });
            $('swatchList').replaceChildren(...nodes);
            for (const node of nodes) {
                const x = before.get(node.dataset.id);
                if (x !== undefined) animate(node, [{ transform: `translateX(${x - node.getBoundingClientRect().left}px)` }, { transform: 'translateX(0)' }], { easing: 'cubic-bezier(.16,1.3,.3,1)', duration: 380 });
                if (node.dataset.id === added) animate(node, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }]);
            }
            render();
        }
        listen($('add'), 'click', () => {
            const before = layoutBefore(), id = uid + '-saved-' + ++nextId;
            swatches = [{ id, color: toHex(hsva) }, ...swatches].slice(0, config.maxSwatches); focusIndex = 0;
            drawSwatches(before, id); swatchChange();
        });
        let swatchDrag = null, suppressClick = false;
        const list = $('swatchList');
        const entryIndex = target => swatches.findIndex(entry => entry.id === target.closest('.cp-swatchSlot')?.dataset.id);
        listen(list, 'click', e => { const i = entryIndex(e.target); if (i < 0 || suppressClick) { suppressClick = false; return; } hsva = parseColor(swatches[i].color); draft = null; changed(); });
        listen(list, 'focusin', e => { const i = entryIndex(e.target); if (i >= 0) { focusIndex = i; all('swatch').forEach((node, index) => node.tabIndex = index === i ? 0 : -1); } });
        listen(list, 'keydown', e => {
            const i = entryIndex(e.target); if (i < 0) return;
            const move = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
            if (!move && !['Home', 'End', 'Delete', 'Backspace'].includes(e.key)) return;
            e.preventDefault(); const before = layoutBefore();
            if (['Delete', 'Backspace'].includes(e.key)) {
                const removed = list.children[i];
                const ghost = removed.cloneNode(true); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
                ghost.setAttribute('data-exit', ''); ghost.querySelector('.cp-swatch').setAttribute('data-exit', '');
                ghost.style.cssText = `position:absolute;left:${removed.offsetLeft}px;pointer-events:none`;
                list.append(ghost); const exit = animate(ghost, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .4 }], { duration: 140 });
                swatches.splice(i, 1); focusIndex = Math.max(0, Math.min(i, swatches.length - 1));
                drawSwatches(before); if (exit) { list.append(ghost); exit.finished.then(() => ghost.remove(), () => ghost.remove()); }
            } else if (e.altKey && move) {
                const to = clamp(i + move, 0, swatches.length - 1); const [entry] = swatches.splice(i, 1); swatches.splice(to, 0, entry); focusIndex = to; drawSwatches(before);
            } else { focusIndex = e.key === 'Home' ? 0 : e.key === 'End' ? swatches.length - 1 : (i + move + swatches.length) % swatches.length; all('swatch').forEach((node, index) => node.tabIndex = index === focusIndex ? 0 : -1); }
            (all('swatch')[focusIndex] || input).focus(); swatchChange();
        });
        listen(list, 'pointerdown', e => { const i = entryIndex(e.target); if (i < 0 || e.button !== 0) return; swatchDrag = { id: swatches[i].id, x: e.clientX, pointerId: e.pointerId }; suppressClick = false; });
        listen(window, 'pointermove', e => {
            if (!swatchDrag || e.pointerId !== swatchDrag.pointerId || Math.abs(e.clientX - swatchDrag.x) < 7) return;
            list.setPointerCapture(e.pointerId); suppressClick = true; const nodes = [...list.querySelectorAll('.cp-swatchSlot:not([aria-hidden])')];
            const i = swatches.findIndex(entry => entry.id === swatchDrag.id);
            let to = nodes.findIndex(node => e.clientX < node.getBoundingClientRect().left + node.offsetWidth / 2); if (to < 0) to = swatches.length - 1;
            if (to !== i) { const before = layoutBefore(), [item] = swatches.splice(i, 1); swatches.splice(to, 0, item); focusIndex = to; drawSwatches(before); swatchChange(); }
        });
        function cancelSwatchDrag() { const previous = swatchDrag; swatchDrag = null; if (previous) { try { list.releasePointerCapture(previous.pointerId); } catch {} } }
        for (const event of ['pointerup', 'pointercancel']) listen(window, event, cancelSwatchDrag);
        listen(list, 'lostpointercapture', cancelSwatchDrag);
        listen(trigger, 'click', () => open ? hide() : show()); listen($('done'), 'click', () => hide());
        listen(input, 'input', () => { draft = input.value; cancelMorph(); clearError(); });
        listen(input, 'keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); if (submit()) input.select(); }
            if (e.key === 'Escape' && draft !== null) { e.preventDefault(); e.stopPropagation(); draft = null; clearError(); render(); }
        });
        listen(input, 'blur', () => { if (!submit()) { draft = null; clearError(); render(); } });
        function morphText(node, old, next) {
            const make = char => { const span = document.createElement('span'); span.textContent = char; span.style.cssText = 'display:inline-block;white-space:pre'; return span; };
            node.replaceChildren(...[...old].map(make));
            const oldNodes = [...node.children], boxes = oldNodes.map(span => span.getBoundingClientRect());
            const used = new Set(), parentBox = node.getBoundingClientRect();
            node.replaceChildren(...[...next].map(make));
            [...node.children].forEach((span, i) => {
                const same = [...old].findIndex((char, index) => char === span.textContent && !used.has(index));
                if (same >= 0) used.add(same);
                const dx = same < 0 ? 0 : boxes[same].left - span.getBoundingClientRect().left;
                animate(span, [{ opacity: same < 0 ? 0 : 1, transform: `translate(${dx}px,${same < 0 ? 6 : 0}px)`, filter: same < 0 ? 'blur(2px)' : 'blur(0)' }, { opacity: 1, transform: 'translate(0,0)', filter: 'blur(0)' }], { delay: i * 7, duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
            });
            oldNodes.forEach((span, i) => {
                if (used.has(i)) return;
                span.style.cssText += `;position:absolute;left:${boxes[i].left - parentBox.left}px;top:${boxes[i].top - parentBox.top}px;pointer-events:none`;
                node.append(span);
                const exit = animate(span, [{ opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-5px)', filter: 'blur(2px)' }], { duration: 140 });
                exit?.finished.then(() => span.remove(), () => span.remove());
            });
        }
        listen($('format'), 'click', () => {
            if (!submit()) return;
            const formats = ['hex', 'rgb', 'hsl', 'oklch'], old = format(hsva, kind), oldLabel = $('format').textContent;
            kind = formats[(formats.indexOf(kind) + 1) % 4]; config.defaultFormat = kind; draft = null; clearError(); render(); cancelMorph();
            if (!media.matches) {
                input.setAttribute('data-morphing', ''); $('morph').hidden = false;
                morphText($('morph'), old, input.value); morphText($('format'), oldLabel, $('format').textContent);
                const a = animate($('morph'), [{ opacity: 1 }, { opacity: 1 }], { duration: 620 });
                a?.finished.then(cancelMorph, cancelMorph);
            }
            root.dispatchEvent(new CustomEvent('colorchange', { detail: snapshot() }));
        });
        $('eye').hidden = !('EyeDropper' in window);
        listen($('eye'), 'click', async () => {
            eye?.abort(); eye = new AbortController(); const current = eye;
            try { const result = await new window.EyeDropper().open({ signal: current.signal }); if (destroyed || current.signal.aborted) return; hsva = { ...parseColor(result.sRGBHex, hsva.h), a: hsva.a }; draft = null; changed(); }
            catch (error) { if (error.name !== 'AbortError' && !destroyed) $('error').textContent = '屏幕取色未完成，请重试'; }
            finally { if (eye === current) eye = null; }
        });
        listen(document, 'pointerdown', e => { if (open && !root.contains(e.target)) hide(false); }, { capture: true });
        listen(document, 'keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); hide(root.contains(document.activeElement)); } });
        listen(window, 'blur', () => { if (!eye) hide(false); stopDrag(); cancelSwatchDrag(); });
        listen(window, 'pagehide', () => hide(false, true));
        listen(document, 'visibilitychange', () => { if (document.hidden) hide(false, true); });
        listen(media, 'change', () => { animations.forEach(a => a.cancel()); fade = null; cancelMorph(); render(); follow('progress', open ? 1 : 0, true); renderMotion(); });
        function snapshot() { return { ...config, value: toHex(hsva), defaultFormat: kind, swatches: swatches.map(entry => ({ ...entry })) }; }
        function update(next = {}) {
            Object.assign(config, next);
            config.maxSwatches = clamp(Number(config.maxSwatches) || 7, 1, 7);
            config.motionMs = clamp(Number(config.motionMs) || 420, 180, 800);
            if (next.value) hsva = parseColor(next.value, hsva.h) || hsva;
            if (next.defaultFormat) kind = ['hex', 'rgb', 'hsl', 'oklch'].includes(next.defaultFormat) ? next.defaultFormat : 'hex';
            if (next.swatches) swatches = next.swatches.filter(entry => parseColor(entry.color)).map((entry, i) => ({ id: entry.id || uid + '-' + i, color: toHex(parseColor(entry.color)) }));
            swatches = swatches.slice(0, config.maxSwatches);
            $('done').replaceChildren();
            if (config.checkIcon) { const icon = document.createElement('img'); icon.src = config.checkIcon; icon.alt = ''; $('done').append(icon); }
            $('add').replaceChildren();
            if (config.addIcon) { const icon = document.createElement('img'); icon.src = config.addIcon; icon.alt = ''; $('add').append(icon); }
            draft = null; clearError(); drawSwatches(); render();
        }
        function reset() { hide(false, true); cancelSwatchDrag(); update({ ...defaults, ...options }); }
        function destroy() {
            if (destroyed) return; hide(false, true); destroyed = true; cancelAnimationFrame(frame); frame = 0;
            cancelSwatchDrag(); events.abort(); observer.disconnect(); animations.forEach(a => a.cancel()); animations.clear(); root.replaceChildren(); root.removeAttribute('style'); delete root.libraryComponent;
        }
        hsva ||= parseColor(defaults.value);
        channels.progress = { x: 0, t: 0, v: 0 }; panel.inert = true;
        update(config); render(true); renderMotion();
        const runtime = { update, reset, destroy, snapshot, open: show, close: hide };
        root.libraryComponent = runtime;
        return runtime;
    }
    window.LibraryColorPicker = { mount, defaults };
})();
