/* Tag Input: mirror-to-label transfer, no-bounce layout springs and removable chips. */
(() => {
    'use strict';
    const defaults = Object.freeze({ defaultValue:Object.freeze(['Design','Motion','React']), placeholder:'Add a tag', max:8, duration:.35, ignoreCase:true, disabled:false, delimiters:Object.freeze([',']), label:'Tags', width:440, closeIcon:'' });
    let sequence = 0;
    const springEase = 'linear(' + Array.from({length:41}, (_, i) => {
        const t = i / 40, end = 1 - 9 * Math.exp(-8);
        return ((1 - (1 + 8 * t) * Math.exp(-8 * t)) / end).toFixed(6);
    }).join(',') + ')';
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = { ...defaults, ...options }, tags = [], picked = null, dead = false, composing = false, heightTarget = 0, pendingTransfer = null;
        const listeners = [], animations = new Set(), channels = new WeakMap(), leaving = new Set(), chips = new Map();
        const media = matchMedia('(prefers-reduced-motion: reduce)'), id = 'tag-input-' + ++sequence;
        root.classList.add('library-tag-input');
        root.innerHTML = '<div class="tag-flow"><ul class="tag-list"></ul><div class="tag-editor"><span class="tag-mirror" aria-hidden="true"><span class="tag-draft"></span></span><input class="tag-input" type="text" autocomplete="off" spellcheck="false"></div></div><span class="tag-status" role="status" aria-live="polite" aria-atomic="true"></span>';
        const flow = root.querySelector('.tag-flow'), list = root.querySelector('.tag-list'), editor = root.querySelector('.tag-editor');
        const input = root.querySelector('input'), draft = root.querySelector('.tag-draft'), status = root.querySelector('.tag-status');
        list.id = id + '-tags'; input.setAttribute('aria-describedby', list.id);
        function on(node, name, fn, opts) { node.addEventListener(name, fn, opts); listeners.push(() => node.removeEventListener(name, fn, opts)); }
        const key = text => config.ignoreCase ? text.toLowerCase() : text;
        function clean(values) {
            const seen = new Set();
            return Array.from(values || [], String).filter(t => t.trim() && !seen.has(key(t)) && seen.add(key(t)));
        }
        function animate(node, frames, seconds = config.duration, channel = 'layout', ease = springEase, done) {
            let map = channels.get(node); if (!map) { map = new Map(); channels.set(node, map); }
            map.get(channel)?.cancel();
            if (dead || media.matches || seconds <= 0) { done?.(); return; }
            const animation = node.animate(frames, { duration:seconds * 1000, easing:ease });
            map.set(channel, animation); animations.add(animation); root.dataset.moving = 'true';
            const finish = () => { animations.delete(animation); if (map.get(channel) === animation) map.delete(channel); root.dataset.moving = String(animations.size > 0); };
            animation.oncancel = finish;
            animation.onfinish = () => { finish(); done?.(); };
        }
        function stop(node, channel = 'layout') { channels.get(node)?.get(channel)?.cancel(); }
        function settle() {
            [...animations].forEach(a => { a.cancel(); animations.delete(a); });
            leaving.forEach(node => node.remove()); leaving.clear(); root.dataset.moving = 'false';
        }
        function mirror() { draft.textContent = input.value; draft.style.transform = 'translateX(' + -input.scrollLeft + 'px)'; }
        function measureHeight() {
            if (dead || !flow.getClientRects().length) return;
            const next = flow.offsetHeight + 12;
            if (next === heightTarget) return;
            const from = root.getBoundingClientRect().height; heightTarget = next;
            stop(root, 'height'); root.style.height = next + 'px';
            if (from && Math.abs(from - next) > .5) animate(root, [{height:from+'px'},{height:next+'px'}], config.duration, 'height');
        }
        function capture() {
            return new Map([...chips.values(), editor].map(node => [node, node.getBoundingClientRect()]));
        }
        function flip(node, previous) {
            stop(node); const rect = node.getBoundingClientRect();
            if (previous && (Math.abs(previous.x - rect.x) > .1 || Math.abs(previous.y - rect.y) > .1)) {
                animate(node, [{transform:`translate(${previous.x-rect.x}px,${previous.y-rect.y}px)`},{transform:'translate(0px,0px)'}]);
            }
        }
        function pick(index) {
            picked = index;
            tags.forEach((t,i) => chips.get(t)?.setAttribute('data-picked', String(i === picked)));
            if (picked !== null) status.textContent = 'Selected ' + tags[picked] + '. Backspace or Delete to remove.';
        }
        function makeChip(text) {
            const chip = document.createElement('li'); chip.className = 'tag-chip'; chip.dataset.tag = text;
            chip.innerHTML = '<span class="tag-pill"><span class="tag-fill" aria-hidden="true"></span><span class="tag-label"></span><button type="button" class="tag-remove" tabindex="-1"></button></span>';
            chip.querySelector('.tag-label').textContent = text;
            const button = chip.querySelector('button'); button.setAttribute('aria-label', 'Remove ' + text);
            return chip;
        }
        function configure() {
            root.style.setProperty('--tag-width', config.width + 'px'); root.dataset.disabled = String(config.disabled);
            input.disabled = !!config.disabled; input.readOnly = tags.length >= config.max;
            input.placeholder = tags.length || input.readOnly ? '' : config.placeholder;
            input.setAttribute('aria-label', config.label); list.setAttribute('aria-label', config.label);
            chips.forEach(chip => {
                const button = chip.querySelector('button'); button.disabled = !!config.disabled;
                let icon = button.querySelector('img');
                if (config.closeIcon) {
                    if (!icon) { icon = new Image(); icon.alt = ''; icon.setAttribute('aria-hidden','true'); icon.addEventListener('error', () => icon.remove(), {once:true}); button.append(icon); }
                    if (icon.getAttribute('src') !== config.closeIcon) icon.src = config.closeIcon;
                } else icon?.remove();
            });
        }
        function render(next, transfer = null, instant = false, before = capture()) {
            const previousTags = tags; tags = [...next]; pick(null);
            // Exits leave flex flow immediately, allowing survivors and the editor to close the gap.
            previousTags.filter(t => !tags.includes(t)).forEach(t => {
                const chip = chips.get(t), rect = before.get(chip); chips.delete(t);
                if (!chip) return;
                if (instant || media.matches) { chip.remove(); return; }
                const bounds = flow.getBoundingClientRect(); stop(chip);
                Object.assign(chip.style, {position:'absolute',left:(rect.x-bounds.x)+'px',top:(rect.y-bounds.y)+'px',width:rect.width+'px'});
                chip.setAttribute('aria-hidden','true'); chip.querySelector('button').disabled = true; leaving.add(chip); flow.append(chip);
                animate(chip, [{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:0,transform:'scale(.8)',filter:'blur(2px)'}], .16, 'exit', 'ease-out', () => {chip.remove();leaving.delete(chip);});
            });
            const added = [];
            tags.forEach(t => {
                let chip = chips.get(t);
                if (!chip) { chip = makeChip(t); chips.set(t,chip); added.push(chip); }
                list.append(chip);
            });
            configure(); mirror(); measureHeight();
            if (!instant) {
                [...chips.values(),editor].forEach(node => flip(node,before.get(node)));
                added.forEach(chip => {
                    animate(chip.querySelector('.tag-fill'), [{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}]);
                    animate(chip.querySelector('button'), [{opacity:0},{opacity:1}]);
                    if (transfer && key(chip.dataset.tag) === key(transfer.text)) flip(chip.querySelector('.tag-label'), transfer.rect);
                });
            }
            root.dataset.value = JSON.stringify(tags);
        }
        function commit(next, transfer) {
            if (config.value === undefined) render(next, transfer);
            else pendingTransfer = transfer;
            config.onChange?.([...next]);
            root.dispatchEvent(new CustomEvent('tag-input:change', {detail:{value:[...next]}}));
        }
        function add(pieces, fromDraft = false) {
            if (config.disabled) return false;
            const next = [...tags]; let duplicate = null;
            for (const raw of pieces) {
                if (next.length >= config.max) break;
                const text = config.transform ? config.transform(raw) : raw.trim() || null;
                if (typeof text !== 'string' || !text) continue;
                const existing = next.find(t => key(t) === key(text));
                if (existing !== undefined) { duplicate = existing; continue; }
                next.push(text);
            }
            const added = next.slice(tags.length), used = !!added.length || duplicate !== null;
            const transfer = fromDraft && added.length === 1 ? {text:added[0],rect:draft.getBoundingClientRect()} : null;
            if (used) { input.value = ''; mirror(); pick(null); }
            if (added.length) { commit(next,transfer); status.textContent = 'Added ' + added.join(', '); }
            if (duplicate !== null) {
                const chip = chips.get(duplicate)?.querySelector('.tag-pill');
                if (chip) animate(chip, [0,-3,3,-2,0].map(x => ({transform:`translateX(${x}px)`})), .3, 'nudge','ease-out');
                status.textContent = duplicate + ' already added';
            }
            return used;
        }
        function remove(index) {
            if (config.disabled || index < 0 || index >= tags.length) return;
            const text = tags[index]; commit(tags.filter((_,i) => i !== index));
            status.textContent = 'Removed ' + text; pick(null); input.focus({preventScroll:true});
        }
        on(root,'pointerdown', event => {
            if (config.disabled) return;
            if (event.target.closest('.tag-remove')) { event.preventDefault(); return; }
            if (event.target !== input) { event.preventDefault(); input.focus({preventScroll:true}); }
        });
        on(root,'click', event => {
            const button = event.target.closest('.tag-remove'); if (!button || config.disabled) return;
            const tag = button.closest('.tag-chip'); if (!leaving.has(tag)) remove(tags.indexOf(tag.dataset.tag));
        });
        on(input,'input', () => { mirror(); pick(null); });
        on(input,'scroll', mirror);
        on(input,'compositionstart', () => { composing = true; });
        on(input,'compositionend', () => { composing = false; mirror(); });
        on(input,'keydown', event => {
            if (config.disabled || composing || event.isComposing || event.keyCode === 229) return;
            const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
            if (event.key === 'Enter' || config.delimiters.includes(event.key)) {
                if (event.key !== 'Enter' || input.value.trim()) event.preventDefault();
                if (input.value.trim()) add([input.value],true); return;
            }
            if (event.key === 'Backspace' && atStart) {
                if (picked !== null) { event.preventDefault(); remove(picked); }
                else if (!input.value && tags.length) { event.preventDefault(); pick(tags.length-1); }
                return;
            }
            if (event.key === 'Delete' && picked !== null) { event.preventDefault(); remove(picked); return; }
            if (event.key === 'ArrowLeft' && atStart && tags.length) { event.preventDefault(); pick(picked === null ? tags.length-1 : Math.max(0,picked-1)); return; }
            if (event.key === 'ArrowRight' && picked !== null) { event.preventDefault(); pick(picked >= tags.length-1 ? null : picked+1); return; }
            if (event.key === 'Escape' && picked !== null) { event.preventDefault(); pick(null); return; }
            if (picked !== null) pick(null);
        });
        on(input,'paste', event => {
            if (config.disabled || composing || input.readOnly) return;
            const pasted = event.clipboardData.getData('text');
            const split = new RegExp('[\\r\\n\\t' + config.delimiters.map(d => d.replace(/[\\\]\[\-^]/g,'\\$&')).join('') + ']');
            if (!split.test(pasted)) return;
            event.preventDefault(); add((input.value + pasted).split(split)); input.value = ''; mirror();
        });
        on(input,'blur', () => { pick(null); if (!composing && input.value.trim()) add([input.value],true); });
        on(root,'pointercancel', () => pick(null));
        on(window,'blur', () => pick(null));
        on(media,'change', () => { if (media.matches) settle(); });
        const observer = new ResizeObserver(measureHeight); observer.observe(flow);
        function update(patch = {}) {
            if (dead) return;
            const before = capture(); config = {...config,...patch};
            config.max = Math.max(1,Number(config.max) || 1); config.duration = Math.max(0,Number(config.duration) || 0);
            config.width = Math.max(120,Number(config.width) || 440);
            if (config.disabled) { input.value = ''; pick(null); settle(); }
            render(config.value === undefined ? tags : clean(config.value), pendingTransfer, !!config.disabled, before);
            pendingTransfer = null;
            if (config.disabled) settle();
        }
        function reset() {
            if (dead) return; settle(); input.value = ''; status.textContent = ''; picked = null; pendingTransfer = null;
            render(clean(config.value ?? config.defaultValue),null,true); settle(); measureHeight();
        }
        const api = {
            update, reset, settle,
            setValue(values) { if (!dead) render(clean(values)); },
            getValue:() => [...tags],
            getConfig:() => ({...config,defaultValue:[...config.defaultValue],delimiters:[...config.delimiters]}),
            inspect:() => ({value:[...tags],text:input.value,picked,full:input.readOnly,reducedMotion:media.matches,moving:animations.size>0,leaving:leaving.size,height:root.getBoundingClientRect().height,targetHeight:heightTarget,animations:[...animations].map(a => ({time:a.currentTime,frames:a.effect.getKeyframes()}))}),
            destroy() {
                if (dead) return; dead = true; settle(); observer.disconnect(); listeners.forEach(off => off());
                root.replaceChildren(); root.style.removeProperty('height'); root.style.removeProperty('--tag-width');
                ['value','moving','disabled'].forEach(k => delete root.dataset[k]);
                if (root.libraryComponent === api) delete root.libraryComponent;
            }
        };
        root.libraryComponent = api; reset(); return api;
    }
    window.LibraryTagInput = {mount,defaults};
})();
