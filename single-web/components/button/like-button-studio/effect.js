/* Like Button — adaptation of the user-supplied React/Framer Motion source.
   Heart artwork is supplied by the host from the shared assets/icons/heart.svg. */
(() => {
    'use strict';
    const defaults = Object.freeze({ start: 1300, effect: 'Bloom', burst: 50, color: 'Red', corner: 22 });
    const colors = ['#f48ea7', '#cc8ef5', '#8ce8c3', '#91d2fa', '#f5a524', '#e5484d', '#9fc7fa'];
    const clamp = (v, a, b, fallback) => Number.isFinite(Number(v)) ? Math.min(b, Math.max(a, Number(v))) : fallback;
    const fmt = n => n.toLocaleString('en-US');
    const jit = (k, seed) => { const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
    function normalize(c) {
        return { ...c, start: Math.round(clamp(c.start, 0, 999999999999, defaults.start)), effect: c.effect === 'Firework' ? 'Firework' : 'Bloom',
            burst: clamp(c.burst, 0, 100, 50), corner: clamp(c.corner, 0, 22, 22), color: c.color === 'Ink' ? 'Ink' : 'Red' };
    }
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const artwork = root.querySelector('svg')?.cloneNode(true);
        let config = normalize({ ...defaults, ...options }), liked = false, destroyed = false;
        const initial = { ...config }, animations = new Set(), removers = [], slots = new Map();
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        root.innerHTML = '<button type="button" class="library-like-button" aria-pressed="false"><span class="library-like-heart" aria-hidden="true"><span class="library-like-glyph"></span></span><span class="library-like-count" aria-hidden="true"></span></button>';
        const button = root.querySelector('button'), heart = root.querySelector('.library-like-heart'), glyph = root.querySelector('.library-like-glyph'), count = root.querySelector('.library-like-count');
        if (artwork) { artwork.setAttribute('aria-hidden', 'true'); artwork.setAttribute('focusable', 'false'); glyph.append(artwork); }
        function listen(target, name, fn) { target.addEventListener(name, fn); removers.push(() => target.removeEventListener(name, fn)); }
        function animate(node, frames, duration, extra = {}, complete) {
            if (media.matches || destroyed) { complete?.(); return; }
            const a = node.animate(frames, { duration, easing: 'cubic-bezier(.22,1,.36,1)', ...extra });
            animations.add(a); root.dataset.phase = 'moving';
            a.onfinish = () => { animations.delete(a); a.cancel(); complete?.(); if (!animations.size) root.dataset.phase = 'idle'; };
        }
        function settle() {
            animations.forEach(a => { a.onfinish = null; a.cancel(); }); animations.clear();
            root.querySelectorAll('.library-like-outgoing,.library-like-burst').forEach(node => node.remove());
            root.dataset.phase = 'idle';
        }
        function render(moving = false) {
            const value = config.start + Number(liked), chars = [...fmt(value)], keep = new Set();
            chars.forEach((character, index) => {
                const place = chars.length - index - 1, key = (character === ',' ? 'c' : 'p') + place;
                keep.add(key);
                let slot = slots.get(key);
                if (!slot) {
                    slot = document.createElement('span'); slot.className = character === ',' ? 'library-like-comma' : 'library-like-wheel';
                    slot.dataset.place = key;
                    const digit = document.createElement('span'); digit.className = 'library-like-digit'; digit.textContent = character; slot.append(digit); slots.set(key, slot);
                } else if (slot.firstChild.textContent !== character) {
                    const old = slot.firstChild, digit = document.createElement('span');
                    digit.className = 'library-like-digit'; digit.textContent = character; slot.prepend(digit);
                    if (moving && !media.matches) {
                        old.className = 'library-like-outgoing';
                        const direction = liked ? 1 : -1, delay = place * 40;
                        animate(digit, [{ transform: `translateY(${direction * 100}%)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 420, { delay, fill: 'backwards' });
                        animate(old, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-direction * 100}%)`, opacity: 0 }], 420, { delay, fill: 'backwards' }, () => old.remove());
                    } else old.remove();
                }
                // insertBefore keeps unchanged wheels and digits as the exact same nodes.
                const at = count.children[index]; if (at !== slot) count.insertBefore(slot, at || null);
            });
            for (const [key, slot] of slots) if (!keep.has(key)) { slot.remove(); slots.delete(key); }
            root.dataset.liked = String(liked); root.dataset.count = value;
            root.dataset.color = config.color; root.dataset.effect = config.effect;
            root.style.setProperty('--like-radius', config.corner + 'px');
            button.setAttribute('aria-pressed', String(liked));
            button.setAttribute('aria-label', `${liked ? '取消点赞' : '点赞'}，${fmt(value)} 次点赞`);
        }
        function burst() {
            if (config.burst <= 0 || media.matches) return;
            const layer = document.createElement('span'); layer.className = 'library-like-burst'; layer.setAttribute('aria-hidden', 'true'); heart.append(layer);
            const fly = config.burst / 100, ink = config.color === 'Ink';
            const color = k => ink ? 'var(--like-on)' : colors[k % colors.length];
            if (config.effect === 'Bloom') {
                const bloom = document.createElement('span'); bloom.className = 'library-like-bloom'; layer.append(bloom);
                animate(bloom, [{ transform: 'scale(.15)', borderWidth: '10px', opacity: 1 }, { transform: 'scale(1)', borderWidth: '3px', opacity: .9, offset: .6 }, { transform: 'scale(1.25)', borderWidth: '0px', opacity: 0 }], 480, { easing: 'ease-out' });
                for (let k = 0; k < 7; k++) for (let j = 0; j < 2; j++) {
                    const a = (k * 360 / 7 - 90 + j * 7) * Math.PI / 180, distance = (14 + fly * 20) * (j ? .82 : 1);
                    const dot = document.createElement('i'); dot.className = 'library-like-dot'; dot.style.background = color(k + j * 3); layer.append(dot);
                    animate(dot, [{ transform: `translate(${Math.cos(a) * 8}px,${Math.sin(a) * 8}px) scale(0)`, opacity: 0 }, { transform: `translate(${Math.cos(a) * distance * .7}px,${Math.sin(a) * distance * .7}px) scale(1)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(a) * distance}px,${Math.sin(a) * distance}px) scale(.1)`, opacity: 0 }], 620, { delay: 80, easing: 'ease-out' });
                }
            } else {
                for (let k = 0; k < 12; k++) {
                    const a = -Math.PI / 2 + (k / 11 - .5) * Math.PI * 1.25, v = 22 + fly * 22 + jit(k, 7) * 10;
                    const carrier = document.createElement('span'), dot = document.createElement('i');
                    carrier.className = 'library-like-firework'; dot.className = 'library-like-dot'; dot.style.background = color(k); carrier.append(dot); layer.append(carrier);
                    const delay = jit(k, 8) * 60;
                    animate(carrier, [{ transform: 'translateX(0)' }, { transform: `translateX(${Math.cos(a) * v}px)` }], 720, { delay, easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'backwards' });
                    animate(dot, [{ transform: 'translateY(0) scale(.2)', opacity: 0 }, { transform: `translateY(${Math.sin(a) * v}px) scale(1)`, opacity: 1, offset: .42 }, { transform: `translateY(${Math.sin(a) * v + 32}px) scale(.1)`, opacity: 0 }], 720, { delay, easing: 'ease-in-out', fill: 'backwards' });
                }
            }
            animate(layer, [{ opacity: 1 }, { opacity: 1 }], 800, {}, () => layer.remove());
        }
        function setLiked(next, moving = true) {
            if (destroyed || liked === Boolean(next)) return;
            settle(); liked = Boolean(next); render(moving);
            if (moving && !media.matches) {
                animate(glyph, liked ? [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(0)', opacity: 0, offset: .24 }, { transform: 'scale(1.3)', opacity: 1, offset: .6 }, { transform: 'scale(.92)', offset: .8 }, { transform: 'scale(1)', opacity: 1 }] : [{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], liked ? 650 : 260, { easing: 'ease-out' });
                if (liked) burst();
            }
            root.dispatchEvent(new CustomEvent('library-like-change', { detail: { liked, count: config.start + Number(liked) }, bubbles: true }));
            config.onChange?.({ liked, count: config.start + Number(liked) });
        }
        const api = {
            setLiked, settle,
            update(patch) { if (!destroyed) { settle(); config = normalize({ ...config, ...patch }); render(); } },
            reset(patch = initial) { if (!destroyed) { settle(); config = normalize({ ...defaults, ...patch }); liked = false; render(); } },
            getConfig() { return { ...config }; },
            getState() { return { liked, count: config.start + Number(liked), phase: root.dataset.phase, animations: animations.size, reducedMotion: media.matches, destroyed }; },
            destroy() { if (destroyed) return; settle(); destroyed = true; removers.forEach(remove => remove()); slots.clear(); root.replaceChildren(); if (artwork) root.append(artwork.cloneNode(true)); if (root.libraryComponent === api) delete root.libraryComponent; }
        };
        listen(button, 'click', () => setLiked(!liked));
        listen(button, 'pointercancel', settle);
        listen(button, 'keydown', event => { if (event.key === 'Escape') settle(); });
        listen(window, 'blur', settle); listen(window, 'pagehide', settle);
        listen(document, 'visibilitychange', () => { if (document.hidden) settle(); }); listen(media, 'change', settle);
        root.libraryComponent = api; render(); root.dataset.phase = 'idle'; return api;
    }
    window.LibraryLikeButton = { defaults, mount };
})();
