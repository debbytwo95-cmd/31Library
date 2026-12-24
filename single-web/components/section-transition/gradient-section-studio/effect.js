(() => {
    'use strict';
    const defaults = Object.freeze({ curve: 65, softness: 18, distance: 200, inertia: 160, elasticity: 70, recovery: 720, glow: '#64775a', paper: '#f0f1eb', ink: '#121312', first: 'Autumn on', firstSub: 'the high moor', second: 'Home by', secondSub: 'Sunday supper' });
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const rgb = color => color.slice(1).match(/../g).map(part => parseInt(part, 16));
    function follow(state, target, response, dt, damping = 1) {
        const omega = 4.6 / (response / 1000), error = state.position - target;
        if (damping === 1) {
            const step = (state.velocity + omega * error) * dt, decay = Math.exp(-omega * dt);
            state.position = target + (error + step) * decay;
            state.velocity = (state.velocity - omega * step) * decay;
        } else {
            const damp = damping * omega, frequency = omega * Math.sqrt(1 - damping * damping);
            const sine = Math.sin(frequency * dt), cosine = Math.cos(frequency * dt), decay = Math.exp(-damp * dt);
            const b = (state.velocity + damp * error) / frequency;
            const offset = error * cosine + b * sine;
            state.position = target + decay * offset;
            state.velocity = decay * (-damp * offset + frequency * (b * cosine - error * sine));
        }
        if (Math.abs(target - state.position) < .0001 && Math.abs(state.velocity) < .001) {
            state.position = target; state.velocity = 0;
        }
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const config = { ...defaults };
        const track = document.createElement('div'); track.className = 'gs-track';
        const viewport = document.createElement('div'); viewport.className = 'gs-viewport';
        const canvas = document.createElement('canvas'); canvas.className = 'gs-canvas'; canvas.setAttribute('aria-hidden', 'true');
        const context = canvas.getContext('2d', { alpha: false });
        function chapter(className, caption, buttonText) {
            const section = document.createElement('section'); section.className = 'gs-chapter ' + className;
            const title = document.createElement('h2'); title.className = 'gs-title';
            const main = document.createTextNode(''), sub = document.createElement('span'); title.append(main, sub);
            const bottom = document.createElement('div'); bottom.className = 'gs-bottom';
            const copy = document.createElement('p'); copy.className = 'gs-caption'; copy.textContent = caption;
            const button = document.createElement('button'); button.type = 'button'; button.className = 'gs-next'; button.textContent = buttonText;
            if (className === 'gs-second') bottom.append(title, copy, button);
            else { section.append(title); bottom.append(copy, button); }
            section.append(bottom); viewport.append(section);
            return { section, main, sub, button };
        }
        viewport.append(canvas);
        const first = chapter('gs-first', 'A little further from the everyday.', 'Next chapter');
        const second = chapter('gs-second', 'Boots, bags and the drive back are taken care of.', 'Back to the moor');
        track.append(viewport); root.replaceChildren(track);
        const originalTabindex = root.getAttribute('tabindex');
        if (originalTabindex === null) root.tabIndex = 0;
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        let frame = 0, disposed = false, width = 0, height = 0, image, words, leadingEdges, trailingEdges, rendered = 0, progress = 0, navigating = false;
        const rampBytes = new Uint8ClampedArray(4096 * 4), ramp = new Uint32Array(rampBytes.buffer);
        let targetProgress = 0, velocity = 0, lastTime = 0;
        const rim = { position:0, velocity:0 }, belly = { position:0, velocity:0 }, closingArc = { position:0, velocity:0 }, exitLift = { position:1.25, velocity:0 };
        let deformation = 0, entryArc = 0, exitArc = 0, entryPower = 1.8, exitPower = .85, exitRim = 1.25;
        const exitRestArc = value => config.curve / 100 * (1 - smooth(.62, .96, value));
        const exitRestRim = value => 1.25 - 1.65 * smooth(.5, .96, value);
        const listeners = [];
        function on(target, type, listener, opts) { target.addEventListener(type, listener, opts); listeners.push(() => target.removeEventListener(type, listener, opts)); }
        function schedule() { if (!frame && !disposed) frame = requestAnimationFrame(draw); }
        function readProgress() { return clamp(root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight), 0, 1); }
        function snap() {
            cancelAnimationFrame(frame); frame = 0; lastTime = 0; velocity = 0;
            progress = targetProgress = readProgress();
            rim.position = belly.position = progress; rim.velocity = belly.velocity = closingArc.velocity = exitLift.velocity = 0;
            closingArc.position = exitRestArc(progress); exitLift.position = exitRestRim(progress); deformation = 0; schedule();
        }
        function draw(time) {
            frame = 0; if (disposed || !width || !height) return;
            targetProgress = readProgress();
            const dt = lastTime ? Math.min(.064, (time - lastTime) / 1000) : 1 / 60;
            if (media.matches || !config.inertia || document.hidden) {
                progress = targetProgress; velocity = 0;
            } else {
                const omega = 4.6 / (config.inertia / 1000), error = progress - targetProgress;
                // Exact critically damped response: retains momentum without oscillation.
                // Reverse input quickly sheds the previous direction's velocity.
                if (velocity * error > 0) velocity *= .35;
                const step = (velocity + omega * error) * dt, decay = Math.exp(-omega * dt);
                progress = clamp(targetProgress + (error + step) * decay, 0, 1);
                velocity = (velocity - omega * step) * decay;
                if (Math.abs(targetProgress - progress) < .0001 && Math.abs(velocity) < .001) {
                    progress = targetProgress; velocity = 0;
                }
            }
            const elastic = !media.matches && config.inertia > 0 && config.elasticity > 0 && !document.hidden;
            if (elastic) {
                follow(rim, targetProgress, 100 + config.inertia * .25, dt);
                follow(belly, targetProgress, 180 + config.inertia * .75, dt, .86);
                // Retain a broad, stretched tail while its rim gently withdraws.
                // Both recover monotonically, separately from the faster body progress.
                follow(exitLift, exitRestRim(targetProgress), config.recovery * .8, dt);
                follow(closingArc, exitRestArc(targetProgress), config.recovery, dt);
                deformation = clamp((rim.position - belly.position) * 6.4, -.7, .7) * config.elasticity / 100;
            } else {
                rim.position = belly.position = progress; rim.velocity = belly.velocity = closingArc.velocity = exitLift.velocity = 0;
                closingArc.position = exitRestArc(progress); exitLift.position = exitRestRim(progress); deformation = 0;
            }
            lastTime = time;
            const paper = rgb(config.paper), ink = rgb(config.ink), glow = rgb(config.glow);
            const curve = config.curve / 100, soft = config.softness / 100;
            entryArc = curve + deformation;
            exitArc = Math.max(-.25, closingArc.position + deformation * .6);
            entryPower = 1.8 + Math.abs(deformation) * 2.4;
            exitPower = .85 + Math.abs(deformation) * .4;
            const entryRim = 1.7 - belly.position * 6.4;
            exitRim = exitLift.position;
            // Build the soft color fringe once per frame, then look up packed pixels.
            // This keeps the longer recovery fluid without changing its gradient.
            const lower = -soft * 1.6, upper = soft * 1.8, scale = (ramp.length - 1) / (upper - lower);
            for (let i = 0; i < ramp.length; i++) {
                const d = lower + i / scale, outer = smooth(lower, soft * .25, d), inner = smooth(-soft * .2, upper, d);
                for (let c = 0; c < 3; c++) rampBytes[i * 4 + c] = paper[c] + (glow[c] - paper[c]) * outer + (ink[c] - glow[c]) * inner;
                rampBytes[i * 4 + 3] = 255;
            }
            for (let x = 0; x < width; x++) {
                const arch = Math.max(0, Math.cos((x / (width - 1) - .5) * Math.PI));
                // A fast rim and a heavier belly stretch the curve itself.
                // The outgoing arc independently closes to a flat edge before disappearing.
                leadingEdges[x] = entryRim - entryArc * Math.pow(arch, entryPower);
                trailingEdges[x] = exitRim + exitArc * Math.pow(arch, exitPower);
            }
            if (media.matches) words.fill(ramp[0]);
            else for (let y = 0; y < height; y++) {
                const row = y * width, py = y / height;
                for (let x = 0; x < width; x++) {
                    const d = Math.min(py - leadingEdges[x], trailingEdges[x] - py);
                    words[row + x] = d <= lower ? ramp[0] : d >= upper ? ramp[ramp.length - 1] : ramp[((d - lower) * scale) | 0];
                }
            }
            context.putImageData(image, 0, 0); rendered++;
            const a = media.matches ? (progress < .5 ? 1 : 0) : 1 - smooth(.03, .22, progress);
            const b = media.matches ? (progress >= .5 ? 1 : 0) : smooth(.78, .96, progress);
            for (const [chapter, opacity, shift] of [[first, a, -progress * 100], [second, b, (1 - progress) * 100]]) {
                chapter.section.style.opacity = opacity;
                chapter.section.style.transform = media.matches ? 'none' : 'translateY(' + shift + 'px)';
                chapter.section.inert = opacity < .5;
                chapter.section.setAttribute('aria-hidden', String(opacity < .5));
            }
            root.dataset.progress = progress.toFixed(4);
            const shaping = elastic && (rim.position !== targetProgress || belly.position !== targetProgress
                || closingArc.position !== exitRestArc(targetProgress) || exitLift.position !== exitRestRim(targetProgress)
                || rim.velocity || belly.velocity || closingArc.velocity || exitLift.velocity);
            if (progress !== targetProgress || velocity || shaping) schedule();
            else lastTime = 0;
        }
        function resize() {
            const box = root.getBoundingClientRect();
            if (!box.width || !box.height) return;
            root.style.setProperty('--gs-height', root.clientHeight + 'px');
            width = Math.max(2, Math.min(720, Math.round(box.width))); height = Math.max(2, Math.round(box.height * width / box.width));
            canvas.width = width; canvas.height = height; image = context.createImageData(width, height);
            words = new Uint32Array(image.data.buffer); leadingEdges = new Float64Array(width); trailingEdges = new Float64Array(width); schedule();
        }
        function update(next = {}) {
            if (disposed) return;
            for (const key of ['curve', 'softness', 'distance', 'inertia', 'elasticity', 'recovery']) {
                const value = Number(next[key] ?? config[key]);
                config[key] = clamp(Number.isFinite(value) ? value : defaults[key], ...({ curve: [0,100], softness: [3,40], distance: [100,400], inertia: [0,400], elasticity: [0,100], recovery: [200,1400] }[key]));
            }
            for (const key of ['paper','glow','ink']) if (/^#[\da-f]{6}$/i.test(next[key] || '')) config[key] = next[key];
            for (const key of ['first','firstSub','second','secondSub']) if (typeof next[key] === 'string') config[key] = next[key].slice(0, 80);
            first.main.textContent = config.first; first.sub.textContent = config.firstSub;
            second.main.textContent = config.second; second.sub.textContent = config.secondSub;
            track.style.height = (100 + config.distance) + '%';
            root.style.setProperty('--gs-paper', config.paper); root.style.setProperty('--gs-ink', config.ink);
            snap();
        }
        function go(end, behavior = 'smooth') {
            if (disposed) return;
            navigating = behavior === 'smooth' && !media.matches;
            root.scrollTo({ top: end ? root.scrollHeight - root.clientHeight : 0, behavior: media.matches ? 'instant' : behavior });
            if (!navigating) snap();
        }
        function reset() { go(false, 'instant'); schedule(); }
        // Stop a user-started smooth navigation at its current position on cancellation.
        function cancel() {
            if (!navigating) return;
            navigating = false; root.scrollTo({ top: root.scrollTop, behavior: 'instant' }); snap();
        }
        on(root, 'scroll', schedule, { passive: true });
        on(root, 'scrollend', () => { navigating = false; });
        // Native touch scrolling emits pointercancel when the browser takes over.
        // Only interrupt a button/key navigation; never cancel the native gesture.
        on(root, 'pointerdown', cancel, { passive: true });
        on(root, 'wheel', cancel, { passive: true });
        on(first.button, 'click', () => go(true)); on(second.button, 'click', () => go(false));
        on(root, 'keydown', event => {
            if (event.target !== root || !['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) return;
            event.preventDefault();
            if (event.key === 'Home' || event.key === 'End') go(event.key === 'End');
            else {
                navigating = !media.matches;
                root.scrollBy({ top: (['ArrowUp','PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey) ? -1 : 1) * root.clientHeight * (event.key.startsWith('Arrow') ? .12 : .85), behavior: media.matches ? 'instant' : 'smooth' });
            }
        });
        function stop() { cancel(); snap(); }
        on(root, 'pointercancel', cancel); on(root, 'touchcancel', stop, { passive: true }); on(window, 'blur', stop);
        on(document, 'visibilitychange', () => { if (document.hidden) stop(); });
        on(media, 'change', stop);
        const observer = new ResizeObserver(resize); observer.observe(root);
        const api = { update, reset, go, getConfig: () => ({ ...config }), getState: () => ({ progress, targetProgress, velocity, rendered, pending: Boolean(frame), reducedMotion: media.matches,
            shape:{ rim:rim.position, belly:belly.position, deformation, entryArc, exitArc, entryPower, exitPower, exitRim, tailDepth:exitRim + exitArc } }), destroy() {
            if (disposed) return; disposed = true; cancel(); cancelAnimationFrame(frame); frame = 0;
            observer.disconnect(); listeners.forEach(off => off()); root.replaceChildren();
            if (originalTabindex === null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex', originalTabindex);
            root.style.removeProperty('--gs-height'); root.style.removeProperty('--gs-paper'); root.style.removeProperty('--gs-ink'); delete root.dataset.progress;
            if (root.libraryComponent === api) delete root.libraryComponent;
        } };
        root.libraryComponent = api; update(options); resize(); reset();
        return api;
    }
    window.LibraryGradientSection = Object.freeze({ defaults, mount });
})();
