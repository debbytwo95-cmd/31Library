/* Notification Bell: native, instance-scoped adaptation of the supplied uibrik source. */
(() => {
    'use strict';
    const defaults = Object.freeze({ count: 3, max: 99, color: '#dc2626', dot: false, variant: 'soft', size: 'md', clearOnClick: true });
    const sizes = { sm: [40, 24], md: [46, 28], lg: [56, 32] };
    function prepareArtwork(svg) {
        if (!svg || svg.querySelector('[data-bell-body]')) return;
        const outline = svg.querySelector('[data-bell-outline]');
        if (!outline) return;
        const pulse = outline.cloneNode(true);
        pulse.removeAttribute('data-bell-outline'); pulse.setAttribute('data-bell-body', '');
        outline.after(pulse); svg.setAttribute('aria-hidden', 'true');
    }
    function normalize(input) {
        const integer = (key, min) => Number.isFinite(Number(input[key])) ? Math.min(999999, Math.max(min, Math.floor(Number(input[key])))) : defaults[key];
        return { ...input, count: integer('count', 0), max: integer('max', 1), color: /^#[a-f\d]{6}$/i.test(input.color) ? input.color : defaults.color,
            dot: !!input.dot, clearOnClick: !!input.clearOnClick, size: Object.hasOwn(sizes, input.size) ? input.size : 'md', variant: input.variant === 'ghost' ? 'ghost' : 'soft' };
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const artwork = root.querySelector('svg')?.cloneNode(true);
        prepareArtwork(artwork);
        let config = normalize({ ...defaults, ...options }), destroyed = false, generation = 0;
        const initial = { ...config }, animations = new Map(), removers = [];
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        root.innerHTML = '<button class="library-bell-button" type="button"><span class="library-bell-icon" aria-hidden="true"></span><span class="library-bell-badge" aria-hidden="true"><span class="library-bell-counter"></span></span></button><span class="library-bell-status" role="status" aria-live="polite"></span>';
        const button = root.querySelector('button'), icon = root.querySelector('.library-bell-icon'), badge = root.querySelector('.library-bell-badge'), counter = root.querySelector('.library-bell-counter'), status = root.querySelector('.library-bell-status');
        if (artwork) icon.append(artwork);
        const bell = icon.querySelector('[data-bell-swing]'), body = icon.querySelector('[data-bell-body]'), clapper = icon.querySelector('[data-bell-clapper]'), waves = icon.querySelectorAll('[data-bell-wave]');
        function listen(target, name, handler) { target.addEventListener(name, handler); removers.push(() => target.removeEventListener(name, handler)); }
        function animate(node, frames, duration, extra = {}) {
            if (!node || media.matches || !node.animate) return;
            animations.get(node)?.cancel();
            const animation = node.animate(frames, { duration, easing: 'cubic-bezier(.23,1,.32,1)', ...extra });
            animations.set(node, animation);
            animation.onfinish = () => {
                if (animations.get(node) === animation) { animations.delete(node); animation.cancel(); }
                if (!animations.size) root.dataset.phase = 'idle';
            };
        }
        function settle() {
            if (destroyed) return;
            generation++; animations.forEach(animation => animation.cancel()); animations.clear();
            counter.querySelectorAll('.library-bell-old').forEach(node => node.remove());
            badge.hidden = config.count === 0; root.dataset.phase = 'idle';
        }
        function renderDigits(previous, moving) {
            const text = String(Math.min(config.count, config.max)) + (config.count > config.max ? '+' : '');
            const oldText = previous == null ? '' : String(Math.min(previous, config.max)) + (previous > config.max ? '+' : '');
            counter.replaceChildren();
            if (config.dot) return;
            Array.from(text).forEach((character, index) => {
                const slot = document.createElement('span'), glyph = document.createElement('span');
                slot.className = 'library-bell-digit'; glyph.textContent = character; slot.append(glyph); counter.append(slot);
                const old = oldText[oldText.length - text.length + index];
                if (!moving || !old || old === character || media.matches) return;
                const outgoing = document.createElement('span'); outgoing.className = 'library-bell-old'; outgoing.textContent = old; slot.append(outgoing);
                const direction = config.count > previous ? 1 : -1;
                animate(glyph, [{ transform: `translateY(${direction * 100}%)` }, { transform: 'translateY(0)' }], 450);
                animate(outgoing, [{ transform: 'translateY(0)' }, { transform: `translateY(${-direction * 100}%)` }], 450);
                const animation = animations.get(outgoing); animation?.finished.then(() => outgoing.remove(), () => outgoing.remove());
            });
        }
        function apply() {
            const [box, size] = sizes[config.size];
            root.style.setProperty('--bell-box', box + 'px'); root.style.setProperty('--bell-icon', size + 'px'); root.style.setProperty('--bell-color', config.color);
            root.dataset.variant = config.variant; root.dataset.dot = String(config.dot); root.dataset.count = config.count;
            button.setAttribute('aria-label', config.count > 0 ? `Notifications, ${config.count} unread` : 'Notifications');
        }
        function setCount(next, moving = true) {
            if (destroyed) return;
            const was = config.count;
            settle(); config = normalize({ ...config, count: next }); apply();
            if (config.count === was) { renderDigits(null, false); badge.hidden = config.count === 0; return; }
            const current = generation;
            status.textContent = config.count ? `${config.count} 条未读通知` : '通知已全部读完';
            if (config.count > 0) {
                badge.hidden = false; renderDigits(was, moving && was > 0);
                if (moving && config.count > was && !media.matches) {
                    root.dataset.phase = 'ringing';
                    animate(bell, [0, 14, -10, 6, -3, 0].map(angle => ({ transform: `rotate(${angle}deg)` })), 650, { easing: 'ease-in-out' });
                    animate(clapper, [0, -2, 1.6, -1, .4, 0].map(x => ({ transform: `translateX(${x}px)` })), 650, { delay: 40, easing: 'ease-in-out' });
                    waves.forEach((wave, index) => {
                        const side = index ? 1 : -1;
                        animate(wave, [{ clipPath: 'inset(0 0 100% 0)', opacity: 0, transform: `translateX(${-side}px)`, offset: 0 }, { clipPath: 'inset(0)', opacity: 1, transform: 'translateX(0)', offset: .4 }, { clipPath: 'inset(0)', opacity: 0, transform: `translateX(${side * 1.6}px)`, offset: 1 }], 600, { easing: 'ease-out' });
                    });
                    animate(badge, was > 0 ? [{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }] : [{ opacity: 0, transform: 'translateY(-4px) scale(.4)' }, { opacity: 1, transform: 'none' }], 350);
                }
            } else if (moving && was > 0 && !media.matches) {
                root.dataset.phase = 'clearing'; badge.hidden = false;
                const [box] = sizes[config.size];
                animate(badge, [{ opacity: 1, transform: 'translate(0) scale(1)' }, { opacity: 0, transform: `translate(${-box * .26}px,${box * .3}px) scale(.3)` }], 300);
                animations.get(badge)?.finished.then(() => { if (!destroyed && current === generation && config.count === 0) badge.hidden = true; }, () => {});
                animate(bell, [{ transform: 'translateY(0)' }, { transform: 'translateY(1.4px)' }, { transform: 'translateY(0)' }], 320, { delay: 160 });
                animate(body, [{ opacity: .16, offset: 0 }, { opacity: .5, offset: .35 }, { opacity: .16, offset: 1 }], 550, { delay: 140, easing: 'ease-out' });
            } else { badge.hidden = true; renderDigits(null, false); }
        }
        const api = {
            update(patch, { animate: moving = true } = {}) {
                if (destroyed) return;
                const next = normalize({ ...config, ...patch }), was = config.count;
                settle(); config = { ...next, count: was }; apply();
                setCount(next.count, moving);
            },
            reset(patch = initial) { if (!destroyed) { settle(); config = normalize({ ...defaults, ...patch }); apply(); renderDigits(null, false); badge.hidden = !config.count; status.textContent = ''; } },
            settle,
            getConfig() { return { ...config }; },
            getState() { return { count: config.count, phase: root.dataset.phase, animations: animations.size, reducedMotion: media.matches, destroyed }; },
            destroy() {
                if (destroyed) return;
                settle(); destroyed = true; removers.forEach(remove => remove());
                root.replaceChildren(); if (artwork) root.append(artwork.cloneNode(true));
                if (root.libraryComponent === api) delete root.libraryComponent;
            }
        };
        listen(button, 'click', () => {
            config.onClick?.();
            if (destroyed) return;
            if (config.clearOnClick && config.count) {
                setCount(0); config.onCountChange?.(0);
                root.dispatchEvent(new CustomEvent('library-bell-change', { detail: { count: 0 }, bubbles: true }));
            }
        });
        listen(button, 'pointercancel', settle);
        listen(button, 'keydown', event => { if (event.key === 'Escape') settle(); });
        listen(window, 'blur', settle); listen(window, 'pagehide', settle);
        listen(document, 'visibilitychange', () => { if (document.hidden) settle(); });
        listen(media, 'change', settle);
        apply(); renderDigits(null, false); badge.hidden = !config.count; root.dataset.phase = 'idle'; root.libraryComponent = api;
        return api;
    }
    window.LibraryNotificationBell = { mount, defaults };
})();
