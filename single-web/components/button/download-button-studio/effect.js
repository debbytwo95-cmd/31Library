/* Download Button: isolated native runtime, adapted from the supplied uibrik reference. */
(() => {
    'use strict';
    const defaults = Object.freeze({ label: 'Download', doneLabel: 'Open', duration: 2.8, resetAfter: 3, successColor: '#16a34a', size: 'md', progress: null });
    const sizes = { sm: [32, 12, 15], md: [40, 15, 17], lg: [48, 18, 19] };
    const times = [0, .18, .42, .58, .84, 1], values = [0, .22, .46, .5, .84, 1];
    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
    function normalize(input) {
        const number = (key, low, high) => Number.isFinite(Number(input[key])) ? clamp(Number(input[key]), low, high) : defaults[key];
        return { ...input, label: String(input.label ?? defaults.label), doneLabel: String(input.doneLabel ?? defaults.doneLabel),
            duration: number('duration', .1, 3600), resetAfter: number('resetAfter', 0, 3600),
            successColor: /^#[a-f\d]{6}$/i.test(input.successColor) ? input.successColor : defaults.successColor,
            size: Object.hasOwn(sizes, input.size) ? input.size : 'md',
            progress: input.progress == null || !Number.isFinite(Number(input.progress)) ? null : clamp(Number(input.progress), 0, 1) };
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = normalize({ ...defaults, ...options }), phase = 'idle', value = 0, raf = 0, resetTimer = 0, finishTimer = 0, destroyed = false;
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const animations = new Map(), removers = [];
        root.innerHTML = '<button class="library-download-button" type="button"><span class="library-download-fill" aria-hidden="true"></span><span class="library-download-content" aria-hidden="true"><span class="library-download-icons"><span class="library-download-icon library-download-arrow"></span><span class="library-download-icon library-download-check"></span></span><span class="library-download-label"></span></span></button><span class="library-download-status" role="status" aria-live="polite"></span>';
        const button = root.querySelector('button'), fill = root.querySelector('.library-download-fill'), label = root.querySelector('.library-download-label'),
            content = root.querySelector('.library-download-content'), status = root.querySelector('.library-download-status');
        let digits = [];
        function listen(target, name, handler) { target.addEventListener(name, handler); removers.push(() => target.removeEventListener(name, handler)); }
        function animateNode(node, frames, duration = 280) {
            animations.get(node)?.cancel();
            if (media.matches || !node.animate) return;
            const animation = node.animate(frames, { duration, easing: 'cubic-bezier(.23,1,.32,1)' });
            animations.set(node, animation);
            animation.onfinish = () => { if (animations.get(node) === animation) animations.delete(node); };
        }
        function stop() {
            cancelAnimationFrame(raf); raf = 0;
            clearTimeout(resetTimer); resetTimer = 0;
            clearTimeout(finishTimer); finishTimer = 0;
        }
        function settle() {
            animations.forEach(animation => animation.cancel()); animations.clear();
            label.querySelectorAll('.is-outgoing').forEach(node => node.remove());
        }
        function emit(name) {
            root.dispatchEvent(new CustomEvent('library-download-' + name, { detail: { progress: value }, bubbles: true }));
            const callback = config[{ start: 'onDownload', cancel: 'onCancel', open: 'onOpen', complete: 'onComplete' }[name]];
            callback?.();
        }
        function measure() { if (!destroyed) button.style.width = Math.ceil(content.getBoundingClientRect().width) + 'px'; }
        function showLabel(text, numeric = false) {
            settle();
            const outgoing = label.firstElementChild?.cloneNode(true);
            digits = [];
            const node = document.createElement('span');
            node.className = numeric ? 'library-download-number' : 'library-download-word';
            if (!numeric) node.textContent = text;
            label.replaceChildren(node);
            if (numeric) renderDigits(text, false);
            if (outgoing && !media.matches) {
                outgoing.classList.add('is-outgoing');
                outgoing.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
                label.append(outgoing);
                animateNode(outgoing, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0, filter: 'blur(2px)' }]);
                const animation = animations.get(outgoing);
                animation?.finished.then(() => outgoing.remove(), () => outgoing.remove());
            }
            measure();
            animateNode(node, [{ transform: 'translateY(100%)', opacity: 0, filter: 'blur(2px)' }, { transform: 'translateY(0)', opacity: 1, filter: 'blur(0)' }]);
        }
        function renderDigits(text, moving = true) {
            const number = label.firstElementChild;
            if (digits.length !== text.length) {
                digits = Array.from(text, character => {
                    const slot = document.createElement('span'), glyph = document.createElement('span');
                    slot.className = 'library-download-digit'; glyph.textContent = character; slot.append(glyph); return slot;
                });
                number.replaceChildren(...digits); measure(); return;
            }
            Array.from(text).forEach((character, index) => {
                const slot = digits[index], old = slot.firstElementChild;
                if (old.textContent === character) return;
                // Only one animation per digit; a new value cancels stale frames.
                animations.get(old)?.cancel(); animations.delete(old);
                const glyph = document.createElement('span'); glyph.textContent = character; slot.replaceChildren(glyph);
                if (moving) animateNode(glyph, [{ transform: 'translateY(70%)', opacity: .25 }, { transform: 'translateY(0)', opacity: 1 }], 160);
            });
        }
        function renderValue(next) {
            value = next;
            fill.style.transform = 'scaleX(' + value + ')';
            if (phase === 'loading') {
                const pct = Math.round(next * 100);
                renderDigits(pct + '%');
                button.setAttribute('aria-label', 'Downloading, ' + pct + '%. Press to cancel.');
            }
        }
        function setPhase(next) {
            phase = next; root.dataset.state = next;
            if (next === 'loading') {
                showLabel(Math.round(value * 100) + '%', true);
                button.setAttribute('aria-label', 'Downloading, ' + Math.round(value * 100) + '%. Press to cancel.');
            } else {
                showLabel(next === 'done' ? config.doneLabel : config.label);
                button.setAttribute('aria-label', next === 'done' ? config.doneLabel : config.label);
            }
        }
        function reset() {
            if (destroyed) return;
            stop(); settle(); value = 0; setPhase('idle'); renderValue(0); settle(); status.textContent = '';
        }
        function cancel() {
            if (destroyed || phase !== 'loading') return;
            reset(); status.textContent = '下载已取消'; emit('cancel');
        }
        function complete() {
            if (destroyed || phase !== 'loading') return;
            stop(); renderValue(1); setPhase('done'); status.textContent = '下载完成';
            if (config.resetAfter) resetTimer = setTimeout(reset, config.resetAfter * 1000);
            emit('complete');
        }
        function controlledProgress() {
            stop();
            const from = value, to = config.progress, started = performance.now(), duration = media.matches ? 0 : 300;
            function frame(now) {
                if (destroyed || phase !== 'loading') return;
                const t = duration ? clamp((now - started) / duration, 0, 1) : 1;
                renderValue(from + (to - from) * (1 - Math.pow(1 - t, 3)));
                if (t < 1) raf = requestAnimationFrame(frame);
                else { raf = 0; if (to >= 1) finishTimer = setTimeout(complete, media.matches ? 0 : 20); }
            }
            frame(started);
        }
        function press() {
            if (destroyed) return;
            if (phase === 'loading') { cancel(); return; }
            if (phase === 'done') { status.textContent = '已触发 Open 打开事件'; emit('open'); return; }
            stop(); value = 0; setPhase('loading'); renderValue(0); status.textContent = '开始下载';
            emit('start');
            if (destroyed || phase !== 'loading') return;
            if (config.progress !== null) { controlledProgress(); return; }
            const started = performance.now(), duration = (media.matches ? .6 : config.duration) * 1000;
            function frame(now) {
                if (destroyed || phase !== 'loading') return;
                const t = clamp((now - started) / duration, 0, 1);
                let segment = times.findIndex((end, index) => index > 0 && t <= end);
                if (segment < 1) segment = times.length - 1;
                const local = (t - times[segment - 1]) / (times[segment] - times[segment - 1]);
                const eased = .5 - Math.cos(local * Math.PI) / 2;
                renderValue(values[segment - 1] + (values[segment] - values[segment - 1]) * eased);
                if (t < 1) raf = requestAnimationFrame(frame); else complete();
            }
            raf = requestAnimationFrame(frame);
        }
        function apply() {
            const [height, padding, icon] = sizes[config.size];
            root.style.setProperty('--download-height', height + 'px');
            root.style.setProperty('--download-pad', padding + 'px');
            root.style.setProperty('--download-icon', icon + 'px');
            root.style.setProperty('--download-success', config.successColor);
        }
        const api = {
            start() { if (phase === 'idle') press(); },
            update(patch) {
                if (destroyed) return;
                const previous = config; config = normalize({ ...config, ...patch });
                const changed = Object.keys(defaults).some(key => key !== 'progress' && config[key] !== previous[key]);
                if (changed || (config.progress === null) !== (previous.progress === null)) { cancel(); apply(); reset(); }
                else if (phase === 'loading' && config.progress !== null) controlledProgress();
            },
            reset() { cancel(); reset(); },
            destroy() {
                if (destroyed) return;
                cancel(); reset(); destroyed = true; stop(); settle(); observer?.disconnect(); removers.forEach(remove => remove());
                if (root.libraryComponent === api) delete root.libraryComponent;
            },
            get phase() { return phase; },
            get progress() { return value; }
        };
        listen(button, 'click', press);
        listen(button, 'keydown', event => { if (event.key === 'Escape') { event.preventDefault(); cancel(); } });
        listen(button, 'pointercancel', cancel);
        listen(window, 'blur', () => { cancel(); settle(); });
        listen(window, 'pagehide', () => { cancel(); settle(); });
        listen(document, 'visibilitychange', () => { if (document.hidden) { cancel(); settle(); } });
        listen(media, 'change', () => { if (media.matches) settle(); });
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(content);
        document.fonts?.ready.then(measure);
        apply(); reset(); root.libraryComponent = api;
        return api;
    }
    window.LibraryDownloadButton = { mount, defaults };
})();
