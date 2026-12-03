/* Smoky text: each letter arrives as a diffuse cloud and settles into the crisp word. */
(() => {
    'use strict';
    if (window.LibrarySmokyText) return;
    let nextId = 0;
    const defaults = Object.freeze({
        text:'SMOKY TEXT', fontSize:32, color:'#3f3f46', position:'bottomLeft',
        animationMode:'singleLine', intensity:10, duration:2, delay:0, autoplay:true
    });
    const modes = ['singleLine', 'multiLine', 'inPlace'], positions = ['bottomLeft', 'topLeft'];
    const ease = 'cubic-bezier(0,0,.58,1)';
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const round = value => Math.round(value * 100) / 100;
    const segments = text => typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter(undefined, { granularity:'grapheme' }).segment(text)].map(part => part.segment)
        : Array.from(text);
    // Keep the author's hard line breaks; word ids drive word boxes and their spacing.
    function buildUnits(text) {
        const lines = [[]];
        let line = 0, nextWord = 0, inWord = false;
        for (const char of segments(text)) {
            if (char === '\n') { line++;lines.length = line + 1;lines[line] = [];inWord = false;continue; }
            if (/\s/.test(char)) { inWord = false;lines[line].push({ char, word:-1 });continue; }
            if (!inWord) { inWord = true;nextWord++; }
            lines[line].push({ char, word:nextWord - 1 });
        }
        return lines;
    }
    // The reference keyframes: stacked shadows build "mass", intensity 1 is a crisp puff, 20 heavy smoke.
    function keyframes(color, intensity) {
        const n = (clamp(intensity, 1, 20) - 1) / 19, r = value => round(value).toFixed(2);
        const peakBlur = Math.round(6 + n * 200), startBlur = Math.round(2 + n * 70);
        const layers = 1 + Math.round(n * 3);
        const stack = blur => Array.from({ length:layers }, (_, index) => `0 0 ${Math.round(blur * (index + 1) / layers)}px ${color}`).join(',');
        const start = stack(startBlur), peak = stack(peakBlur);
        const d = 0.7 + n * 0.8;
        return `@keyframes smt-c-a{from{opacity:0;text-shadow:${start};transform:scale(${r(1.3 + n * 0.5)})}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`
            + `@keyframes smt-c-b{from{opacity:0;text-shadow:${start};transform:scale(${r(1.15 + n * 0.35)})}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`
            + `@keyframes smt-bl-a{from{opacity:0;text-shadow:${start};transform:translate3d(${r(-15 * d)}rem,${r(8 * d)}rem,0) rotate(40deg) skewX(-70deg) scale(.7)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`
            + `@keyframes smt-bl-b{from{opacity:0;text-shadow:${start};transform:translate3d(${r(-18 * d)}rem,${r(8 * d)}rem,0) rotate(40deg) skewX(70deg) scale(.5)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`
            + `@keyframes smt-tl-a{from{opacity:0;text-shadow:${start};transform:translate3d(${r(-15 * d)}rem,${r(-8 * d)}rem,0) rotate(-40deg) skewX(70deg) scale(.7)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`
            + `@keyframes smt-tl-b{from{opacity:0;text-shadow:${start};transform:translate3d(${r(-18 * d)}rem,${r(-8 * d)}rem,0) rotate(-40deg) skewX(-70deg) scale(.5)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}`;
    }
    function mount(root, options = {}) {
        // A previous instance must never block the new one, even if its destroy fails.
        try { root.libraryComponent?.destroy(); } catch { /* the failed instance is dropped below */ }
        delete root.libraryComponent;
        const field = root.querySelector('.library-smoky-text-trigger');
        const text = field.querySelector('.library-smoky-text-content');
        const sheet = document.createElement('style');
        sheet.setAttribute('data-smoky-text', '');
        root.ownerDocument.head.append(sheet);
        const controller = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)');
        const suffix = '-' + ++nextId;
        const on = (target, name, callback) => target.addEventListener(name, callback, { signal:controller.signal });
        let config = { ...defaults }, items = [], timers = [], generation = 0, destroyed = false;
        function clearTimers() { timers.forEach(clearTimeout);timers = []; }
        // Clearing inline animation restores each glyph to its crisp, fully visible state.
        function stop() {
            generation++;
            clearTimers();
            items.forEach(item => item.glyph.removeAttribute('style'));
            if (root.libraryComponent === runtime) root.dataset.playing = 'false';
        }
        // In multiLine mode a wrapped line restarts the per-line stagger, matching wrapped rendering.
        function measure() {
            const positions = new Map();
            items.forEach(item => {
                const top = item.box.offsetTop;
                item.linePosition = positions.get(top) || 0;
                positions.set(top, item.linePosition + 1);
            });
        }
        // Fit the entire line inside narrow hosts without wrapping.
        function fit() {
            if (typeof getComputedStyle !== 'function' || !text.clientWidth) return;
            const size = parseFloat(getComputedStyle(text).fontSize);
            const widest = [...new Set(items.map(item => item.box))].reduce((width, box) => width + box.getBoundingClientRect().width, 0);
            if (!widest || !size) return;
            const target = Math.max(1, Math.min(config.fontSize, Math.floor((text.clientWidth - 1) * size / widest * 10) / 10));
            if (Math.abs(size - target) >= 0.1) text.style.setProperty('--smoky-text-fit', target + 'px');
        }
        function timings() {
            const mode = config.animationMode;
            const raw = items.map(item => mode === 'inPlace' ? 0 : Math.max(0, mode === 'multiLine' ? item.linePosition : item.order) * 0.1);
            const maxRaw = Math.max(0, ...raw);
            const charDuration = maxRaw > 0 ? config.duration * 0.5 : config.duration;
            return { items:raw.map(value => ({ delay:config.delay + (maxRaw > 0 ? value * 0.5 * config.duration / maxRaw : 0), duration:charDuration })), total:config.delay + config.duration };
        }
        function play() {
            if (destroyed) return false;
            stop();
            if (media.matches || document.hidden || !items.length) return false;
            if (config.animationMode === 'multiLine') measure();
            // Commit the cleared animations so a second click restarts the same keyframes.
            void root.offsetWidth;
            const current = generation, base = (config.position === 'topLeft' ? 'smt-tl-' : 'smt-bl-'), plan = timings();
            items.forEach((item, index) => {
                const style = item.glyph.style, timing = plan.items[index];
                style.animationName = (config.animationMode === 'inPlace' ? (index % 2 ? 'smt-c-b' : 'smt-c-a') : base + (index % 2 ? 'b' : 'a')) + suffix;
                style.animationDuration = timing.duration + 's';
                style.animationDelay = timing.delay + 's';
                style.animationTimingFunction = ease;
                style.animationFillMode = 'both';
            });
            root.dataset.total = String(plan.total);
            root.dataset.playing = 'true';
            timers.push(setTimeout(() => { if (current === generation && !destroyed) stop(); }, Math.round(plan.total * 1000) + 80));
            return true;
        }
        // Runtime is published last as a sentinel: a failed mount leaves no half instance behind.
        let runtime = null;
        function build() {
            text.replaceChildren();
            items = [];
            buildUnits(config.text).forEach((lineUnits, index) => {
                if (index) text.append(document.createElement('br'));
                let i = 0;
                while (i < lineUnits.length) {
                    let end = i + 1;
                    if (lineUnits[i].word >= 0) while (end < lineUnits.length && lineUnits[end].word === lineUnits[i].word) end++;
                    const box = document.createElement('span');
                    box.className = 'library-smoky-text-word';
                    if (lineUnits[i].word < 0) box.className += ' library-smoky-text-space';
                    lineUnits.slice(i, end).forEach(unit => {
                        const glyph = document.createElement('span');
                        glyph.className = 'library-smoky-text-char';
                        glyph.textContent = unit.char;
                        box.append(glyph);
                        items.push({ glyph, box, order:items.length, linePosition:0 });
                    });
                    text.append(box);
                    i = end;
                }
            });
            field.setAttribute('aria-label', config.text.replace(/\n/g, ' ') + '，重新播放烟雾文字');
            fit();
            measure();
        }
        function update(next = {}) {
            if (destroyed) return;
            stop();
            if (typeof next.text === 'string') config.text = next.text.replace(/[\r\n\u2028\u2029]+/g, ' ').slice(0, 300);
            if (next.color !== undefined && /^#[\da-f]{6}$/i.test(String(next.color))) config.color = String(next.color).toLowerCase();
            if (positions.includes(next.position)) config.position = next.position;
            if (modes.includes(next.animationMode)) config.animationMode = next.animationMode;
            if (typeof next.autoplay === 'boolean') config.autoplay = next.autoplay;
            for (const [key, min, max] of [['fontSize',16,160],['intensity',1,20],['duration',0.3,10],['delay',0,5]]) {
                if (next[key] === undefined || !Number.isFinite(Number(next[key]))) continue;
                const value = clamp(Number(next[key]), min, max);
                config[key] = key === 'fontSize' || key === 'intensity' ? Math.round(value) : round(value);
            }
            sheet.textContent = keyframes(config.color, config.intensity).replace(/smt-[a-z]+-[ab]/g, name => name + suffix);
            root.style.setProperty('--smoky-text-size', config.fontSize + 'px');
            root.style.setProperty('--smoky-text-color', config.color);
            build();
        }
        on(root, 'pointerenter', event => { if (event.isTrusted && event.pointerType !== 'touch') play(); });
        on(field, 'click', event => { if (event.isTrusted) play(); });
        on(root, 'pointercancel', stop);
        on(field, 'blur', stop);
        on(window, 'blur', stop);
        on(window, 'pagehide', stop);
        on(document, 'visibilitychange', () => { if (document.hidden) stop(); });
        on(media, 'change', stop);
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { fit();if (config.animationMode === 'multiLine') measure(); }) : null;
        observer?.observe(text);
        document.fonts?.ready.then(() => { if (!destroyed) { fit();measure(); } });
        update(options);
        runtime = { play, reset:stop, update, destroy() {
            if (destroyed) return;
            stop();
            destroyed = true;
            controller.abort();
            observer?.disconnect();
            sheet.remove();
            if (root.libraryComponent === runtime) delete root.libraryComponent;
        } };
        root.libraryComponent = runtime;
        root.dataset.playing = 'false';
        if (config.autoplay) play();
        return runtime;
    }
    window.LibrarySmokyText = { defaults, mount };
})();
