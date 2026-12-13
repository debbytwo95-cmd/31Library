/* Combobox: inline completion, sliding spring highlight, chips and async search; standalone DOM runtime. */
(() => {
    'use strict';
    const STACK = Object.freeze([
        { value:'react', label:'React', group:'Frameworks', icon:'brand-react' },
        { value:'next', label:'Next.js', group:'Frameworks', icon:'brand-nextjs' },
        { value:'vue', label:'Vue', group:'Frameworks', icon:'brand-vue' },
        { value:'svelte', label:'Svelte', group:'Frameworks', icon:'brand-svelte' },
        { value:'angular', label:'Angular', group:'Frameworks', icon:'brand-angular' },
        { value:'ts', label:'TypeScript', group:'Languages', icon:'brand-typescript' },
        { value:'js', label:'JavaScript', group:'Languages', icon:'brand-javascript' },
        { value:'py', label:'Python', group:'Languages', icon:'brand-python' },
        { value:'rust', label:'Rust', group:'Languages', icon:'brand-rust' },
        { value:'go', label:'Go', group:'Languages', icon:'brand-golang' },
        { value:'swift', label:'Swift', group:'Languages', icon:'brand-swift' },
        { value:'kotlin', label:'Kotlin', group:'Languages', icon:'brand-kotlin' }
    ].map(Object.freeze));
    const PEOPLE = Object.freeze([
        ['Ava Thompson','Design'],['Liam Carter','Engineering'],['Maya Patel','Product'],['Noah Kim','Engineering'],['Olivia Chen','Marketing'],
        ['Mateo Silva','Finance'],['Omar Haddad','Engineering'],['Lucas Martin','Support'],['Sofia Rossi','Design'],['Ethan Brooks','Sales'],
        ['Hana Sato','Product'],['Isabella Garcia','Legal'],['Jonas Weber','Engineering'],['Priya Nair','Data'],['Zoe Laurent','Marketing']
    ].map(([label, description]) => Object.freeze({ value:label.toLowerCase().replace(/\s+/g, '-'), label, description })));
    const SOURCES = {
        options:{ label:'Stack', placeholder:'Search stack…', single:'next', multiple:['react','ts'] },
        async:{ label:'Assignee', placeholder:'Search people…', single:null, multiple:[] }
    };
    const defaults = Object.freeze({ source:'options', multiple:false, autocomplete:true, creatable:true, trigger:true, side:'bottom', disabled:false, debounce:200, latency:420, width:320, emptyText:'No results', icons:Object.freeze({}) });
    const MAX_HEIGHT = 296, GAP = 6, SUGGESTIONS = 5;
    const fold = text => String(text ?? '').toLocaleLowerCase('en-US');
    function filter(options, query) {
        const q = fold(query).trim();
        if (!q) return options.slice();
        return options.filter(option => fold(option.label).includes(q) || fold(option.description).includes(q));
    }
    function completion(options, query) {
        const q = fold(query);
        if (!q.trim()) return null;
        return options.find(option => !option.disabled && fold(option.label).startsWith(q) && option.label.length > q.length) || null;
    }
    function highlight(label, query) {
        const q = fold(query).trim(), at = q ? fold(label).indexOf(q) : -1;
        return at < 0 ? null : [label.slice(0, at), label.slice(at, at + q.length), label.slice(at + q.length)];
    }
    function demoSearch(query, signal, pool, latency) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => resolve(filter(pool, query)), latency);
            signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); }, { once:true });
        });
    }
    function spring(value, velocity, target, dt, bounce, duration) {
        const z = 1 - bounce, w = 5.5 / (z * duration);
        velocity += ((target - value) * w * w - 2 * z * w * velocity) * dt;
        return [value + velocity * dt, velocity];
    }
    let sequence = 0;
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [], id = 'library-combobox-' + ++sequence;
        let config = { ...defaults }, dead = false, frame = 0, last = 0, timer = 0, controller = null, created = 0;
        let local = [], extra = [], known = new Map(), selected = [], query = '', results = [], items = [], active = -1, ghost = null;
        let open = false, loading = false, shownQuery = '', side = 'bottom', maxHeight = MAX_HEIGHT, focusBySelect = false, selectOnUp = false, drawn = null;
        const motion = { p:0, pv:0, closing:0, closeFrom:null, h:0, hv:0, hTarget:0, y:0, yv:0, yTarget:0, hh:36, hhv:0, hhTarget:36, ho:0, chevron:0, chevronV:0 };
        root.classList.add('library-combobox');
        root.innerHTML = '<div class="combobox-field"><span class="combobox-control"><span class="combobox-ghost" aria-hidden="true"><span class="combobox-ghost-typed"></span><span class="combobox-ghost-rest"></span></span><input type="text" role="combobox" aria-expanded="false" spellcheck="false" autocomplete="off"></span><span class="combobox-indicator" aria-hidden="true"></span></div><div class="combobox-panel" hidden><div class="combobox-scroll"><div class="combobox-listbox" role="listbox"></div></div></div><span class="combobox-status" role="status" aria-live="polite"></span>';
        const field = root.querySelector('.combobox-field'), control = root.querySelector('.combobox-control'), input = root.querySelector('input');
        const ghostNode = root.querySelector('.combobox-ghost'), indicator = root.querySelector('.combobox-indicator'), panel = root.querySelector('.combobox-panel');
        const scroller = root.querySelector('.combobox-scroll'), listbox = root.querySelector('.combobox-listbox'), status = root.querySelector('.combobox-status');
        const pill = document.createElement('span'); pill.className = 'combobox-highlight'; pill.setAttribute('aria-hidden', 'true');
        listbox.id = id + '-list'; input.setAttribute('aria-controls', listbox.id);
        function on(node, name, fn, opts) { node.addEventListener(name, fn, opts); listeners.push(() => node.removeEventListener(name, fn, opts)); }
        const reduce = () => media.matches;
        const source = () => SOURCES[config.source] || SOURCES.options;
        const pool = () => config.source === 'async' ? [...PEOPLE, ...extra] : local;
        const find = value => known.get(value);
        const optionId = item => id + '-o-' + String(item.value).replace(/[^\w-]/g, '_');
        function remember(list) { list.forEach(option => known.set(option.value, option)); }
        function icon(name, className) {
            const markup = config.icons?.[name];
            if (!markup) return null;
            const parsed = new DOMParser().parseFromString(String(markup), 'image/svg+xml').documentElement;
            if (parsed.nodeName.toLowerCase() !== 'svg') return null;
            parsed.querySelectorAll('script,foreignObject,title,desc').forEach(node => node.remove());
            if (!parsed.hasAttribute('fill') && !parsed.hasAttribute('stroke')) parsed.setAttribute('fill', 'currentColor');
            [parsed, ...parsed.querySelectorAll('*')].forEach(node => {
                [...node.attributes].forEach(attr => { if (/^on/i.test(attr.name)) node.removeAttribute(attr.name); });
                if (node.hasAttribute('stroke') && node.getAttribute('stroke') !== 'none') node.setAttribute('stroke', 'currentColor');
                if (node.hasAttribute('fill') && !['none', 'currentColor'].includes(node.getAttribute('fill'))) node.setAttribute('fill', 'currentColor');
            });
            ['width', 'height', 'style', 'id'].forEach(name => parsed.removeAttribute(name));
            parsed.setAttribute('aria-hidden', 'true'); parsed.setAttribute('focusable', 'false');
            if (className) parsed.setAttribute('class', className);
            return document.importNode(parsed, true);
        }
        function labelOf(value) { return find(value)?.label ?? ''; }
        function single() { return !config.multiple; }
        function effectiveQuery() { return single() && selected.length && query === labelOf(selected[0]) ? '' : query; }
        function canCreate() {
            const q = query.trim();
            return config.creatable && !!q && !loading && !results.some(option => fold(option.label) === fold(q)) && !pool().some(option => fold(option.label) === fold(q));
        }
        function compute() {
            const q = effectiveQuery();
            if (config.source === 'async') {
                if (!q.trim()) { results = pool().slice(0, SUGGESTIONS); loading = false; shownQuery = ''; }
            } else results = filter(local, q);
            remember(results);
            items = results.filter(option => !option.disabled).map(option => ({ type:'option', option, value:option.value }));
            if (canCreate()) items.push({ type:'create', value:'__create__', label:query.trim() });
            ghost = config.autocomplete && q && input.selectionStart === input.value.length ? completion(results, q) : null;
        }
        function render(keepActive = true) {
            const before = items[active]?.value;
            compute();
            const q = effectiveQuery();
            const nodes = [pill];
            listbox.setAttribute('aria-label', source().label);
            listbox.setAttribute('aria-multiselectable', String(!single()));
            listbox.toggleAttribute('aria-busy', loading);
            listbox.dataset.pending = String(loading && results.length > 0 && shownQuery !== '');
            if (loading && !(results.length && shownQuery)) {
                const skeleton = document.createElement('div'); skeleton.className = 'combobox-skeleton'; skeleton.setAttribute('aria-hidden', 'true');
                for (const width of [70, 50, 62]) { const row = document.createElement('div'), bar = document.createElement('span'); bar.style.width = width + '%'; row.append(bar); skeleton.append(row); }
                nodes.push(skeleton); items = [];
            } else {
                let group = null, groupNode = null;
                for (const option of results) {
                    if (option.group !== group) {
                        group = option.group;
                        if (group) {
                            groupNode = document.createElement('div'); groupNode.setAttribute('role', 'group'); groupNode.setAttribute('aria-label', group);
                            const heading = document.createElement('div'); heading.className = 'combobox-group-label'; heading.textContent = group; groupNode.append(heading);
                            nodes.push(groupNode);
                        } else groupNode = null;
                    }
                    const row = optionNode(option, q);
                    (groupNode || { append:node => nodes.push(node) }).append(row);
                }
                const create = items.find(item => item.type === 'create');
                if (create) {
                    if (results.length) { const rule = document.createElement('div'); rule.className = 'combobox-separator'; rule.setAttribute('aria-hidden', 'true'); nodes.push(rule); }
                    const row = document.createElement('div'); row.className = 'combobox-option combobox-create'; row.id = id + '-create';
                    row.setAttribute('role', 'option'); row.setAttribute('aria-selected', 'false'); row.dataset.value = create.value;
                    const slot = document.createElement('span'); slot.className = 'combobox-create-icon'; slot.setAttribute('aria-hidden', 'true');
                    const plus = icon('plus'); if (plus) slot.append(plus);
                    const text = document.createElement('span'); text.className = 'combobox-option-text';
                    const lead = document.createElement('span'); lead.className = 'combobox-muted'; lead.textContent = 'Create ';
                    const quote = document.createElement('strong'); quote.textContent = '“' + create.label + '”';
                    text.append(lead, quote); row.append(slot, text); nodes.push(row);
                }
                if (!results.length && !create) { const empty = document.createElement('div'); empty.className = 'combobox-empty'; empty.textContent = config.emptyText; nodes.push(empty); }
            }
            listbox.replaceChildren(...nodes);
            if (drawn !== null) {
                // A freshly checked row starts unchecked so its stroke draws on.
                const fresh = listbox.querySelector('[data-value="' + CSS.escape(String(drawn)) + '"]'); drawn = null;
                if (fresh && !reduce()) { void fresh.offsetWidth; fresh.classList.add('is-selected'); } else fresh?.classList.add('is-selected');
            }
            status.textContent = open && !loading ? (items.length ? items.length + ' result' + (items.length === 1 ? '' : 's') : config.emptyText) : '';
            let next = -1;
            if (ghost) next = items.findIndex(item => item.value === ghost.value);
            else if (keepActive && before !== undefined) next = items.findIndex(item => item.value === before);
            if (next < 0 && !q && selected.length) next = items.findIndex(item => item.value === selected[selected.length - 1]);
            if (next < 0 && items.length) next = 0;
            setActive(next, false);
            paintGhost(); measure();
        }
        function optionNode(option, q) {
            const row = document.createElement('div'); row.className = 'combobox-option'; row.id = optionId(option);
            row.setAttribute('role', 'option'); row.dataset.value = option.value;
            const isSelected = selected.includes(option.value);
            row.setAttribute('aria-selected', String(isSelected)); row.classList.toggle('is-selected', isSelected && option.value !== drawn);
            if (config.source !== 'async') {
                const slot = document.createElement('span'); slot.className = 'combobox-option-icon'; slot.setAttribute('aria-hidden', 'true');
                if (option.icon) { slot.dataset.icon = option.icon; const art = icon(option.icon); if (art) slot.append(art); }
                row.append(slot);
            }
            const text = document.createElement('span'); text.className = 'combobox-option-text';
            const labelNode = document.createElement('span'); labelNode.className = 'combobox-option-label';
            const parts = highlight(option.label, q);
            if (parts) {
                const [a, b, c] = parts, x = document.createElement('span'), y = document.createElement('strong'), z = document.createElement('span');
                x.className = z.className = 'combobox-muted'; x.textContent = a; y.textContent = b; z.textContent = c; labelNode.append(x, y, z);
            } else labelNode.textContent = option.label;
            text.append(labelNode);
            if (option.description) { const hint = document.createElement('span'); hint.className = 'combobox-option-description'; hint.textContent = option.description; text.append(hint); }
            const mark = document.createElement('span'); mark.className = 'combobox-check'; mark.setAttribute('aria-hidden', 'true');
            const check = icon('check', 'combobox-check-art');
            if (check) { check.querySelectorAll('path,polyline,line').forEach(path => { path.setAttribute('pathLength', '1'); path.classList.add('combobox-check-path'); }); mark.append(check); }
            row.append(text, mark);
            return row;
        }
        function nodeFor(index) { const item = items[index]; return item ? listbox.querySelector('[data-value="' + CSS.escape(String(item.value)) + '"]') : null; }
        function setActive(index, animate = true, reveal = false) {
            if (index >= items.length) index = items.length - 1;
            listbox.querySelectorAll('.combobox-option.is-active').forEach(node => node.classList.remove('is-active'));
            active = index;
            const node = nodeFor(index);
            if (node) { node.classList.add('is-active'); input.setAttribute('aria-activedescendant', node.id); }
            else input.removeAttribute('aria-activedescendant');
            placeHighlight(animate && open && motion.closing === 0);
            if (reveal && node) {
                const top = node.offsetTop, bottom = top + node.offsetHeight, view = scroller.clientHeight;
                if (top < scroller.scrollTop + 4) scroller.scrollTop = Math.max(0, top - 4);
                else if (bottom > scroller.scrollTop + view - 4) scroller.scrollTop = bottom - view + 4;
            }
        }
        function placeHighlight(animate) {
            const node = nodeFor(active);
            if (!node) { motion.ho = 0; paint(); return; }
            // The listbox is the offset parent of every option, so offsets ignore the panel's scale.
            const top = node.offsetTop;
            motion.yTarget = top; motion.hhTarget = node.offsetHeight;
            if (!animate || reduce() || motion.ho === 0) { motion.y = top; motion.yv = 0; motion.hh = node.offsetHeight; motion.hhv = 0; }
            motion.ho = 1; start();
        }
        function paintGhost() {
            const show = !!ghost && open && document.activeElement === input && input.scrollWidth <= input.clientWidth + 1;
            ghostNode.hidden = !show;
            if (show) { ghostNode.firstChild.textContent = input.value; ghostNode.lastChild.textContent = ghost.label.slice(input.value.length); }
            root.dataset.ghost = show ? ghost.label : '';
        }
        function boundary() {
            let top = 0, bottom = innerHeight, node = root.parentElement;
            while (node && node !== document.documentElement) {
                const style = getComputedStyle(node);
                if (/(hidden|clip|auto|scroll)/.test(style.overflow + style.overflowY)) { const rect = node.getBoundingClientRect(); top = Math.max(top, rect.top); bottom = Math.min(bottom, rect.bottom); }
                node = node.parentElement;
            }
            return { top, bottom };
        }
        function measure(immediate = false) {
            if (!open || motion.closing) return;
            const rect = field.getBoundingClientRect(), room = boundary();
            const below = room.bottom - rect.bottom - GAP - 8, above = rect.top - room.top - GAP - 8;
            const natural = listbox.offsetHeight, need = Math.min(natural, MAX_HEIGHT);
            const preferred = config.side === 'top' ? 'top' : 'bottom', other = preferred === 'top' ? 'bottom' : 'top';
            const space = s => s === 'top' ? above : below;
            if (immediate || !panel.dataset.side) side = space(preferred) >= Math.min(need, 160) || space(preferred) >= space(other) ? preferred : other;
            panel.dataset.side = side; root.dataset.side = side;
            maxHeight = Math.max(96, Math.min(MAX_HEIGHT, Math.floor(space(side))));
            motion.hTarget = Math.min(natural, maxHeight);
            scroller.style.maxHeight = maxHeight + 'px';
            if (immediate || reduce() || motion.h === 0) { motion.h = motion.hTarget; motion.hv = 0; scroller.style.height = motion.h + 'px'; }
            start();
        }
        function openPanel() {
            if (open || config.disabled || dead) return;
            open = true; motion.closing = 0; panel.hidden = false; delete panel.dataset.side;
            root.dataset.open = 'true'; input.setAttribute('aria-expanded', 'true');
            if (!reduce()) { motion.p = 0; motion.pv = 0; } else motion.p = 1;
            motion.h = 0; motion.ho = 0;
            const q = effectiveQuery();
            if (config.source === 'async' && q.trim() && !loading && shownQuery !== q) { schedule(); if (!shownQuery) results = []; }
            render(false); measure(true); placeHighlight(false);
            scroller.scrollTop = 0; if (nodeFor(active)) setActive(active, false, true);
            paint(); emit('combobox:open'); start();
        }
        function closePanel(immediate = false) {
            if (!open) return;
            open = false; cancelSearch(); root.dataset.open = 'false'; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
            ghost = null; paintGhost(); status.textContent = '';
            if (immediate || reduce()) { motion.closing = 0; motion.p = 0; panel.hidden = true; }
            else motion.closing = performance.now();
            emit('combobox:close'); start();
        }
        function revert() {
            if (single()) { query = selected.length ? labelOf(selected[0]) : ''; input.value = query; }
            else { query = ''; input.value = ''; }
        }
        function emit(name) { root.dispatchEvent(new CustomEvent(name, { detail:{ value:value() } })); }
        function value() { return single() ? selected[0] ?? null : selected.slice(); }
        function notify() { config.onChange?.(value()); emit('combobox:change'); root.dataset.value = single() ? selected[0] ?? '' : selected.join(','); }
        function chips() {
            const existing = new Map([...field.querySelectorAll('.combobox-chip:not(.is-leaving)')].map(node => [node.dataset.value, node]));
            const wanted = single() ? [] : selected;
            existing.forEach((node, key) => {
                if (wanted.includes(key)) return;
                if (reduce()) { node.remove(); return; }
                node.classList.add('is-leaving'); node.style.width = node.offsetWidth + 'px';
                const done = () => { node.remove(); measure(); };
                node.addEventListener('animationend', done, { once:true }); setTimeout(done, 260);
            });
            let anchor = null;
            for (const key of wanted) {
                let node = existing.get(key);
                if (!node) {
                    node = document.createElement('span'); node.className = 'combobox-chip'; node.dataset.value = key;
                    if (!reduce() && root.dataset.ready === 'true') node.classList.add('is-entering');
                    const text = document.createElement('span'); text.className = 'combobox-chip-label'; text.textContent = labelOf(key);
                    const remove = document.createElement('button'); remove.type = 'button'; remove.tabIndex = -1; remove.className = 'combobox-chip-remove';
                    remove.setAttribute('aria-label', 'Remove ' + labelOf(key));
                    const close = icon('close'); if (close) remove.append(close);
                    node.append(text, remove);
                    node.addEventListener('animationend', () => node.classList.remove('is-entering'), { once:true });
                }
                if (anchor) anchor.after(node); else field.prepend(node);
                anchor = node;
            }
            field.classList.toggle('has-chips', wanted.length > 0);
            input.placeholder = wanted.length ? '' : source().placeholder;
        }
        function commit(item) {
            if (!item) return;
            let option = item.option;
            if (item.type === 'create') {
                const label = item.label, made = config.onCreate?.(label);
                option = made && typeof made === 'object' && made.value !== undefined ? { ...made } : { value:'created-' + ++created + '-' + fold(label).replace(/[^\w]+/g, '-'), label, ...(config.source === 'async' ? { description:'New' } : {}) };
                (config.source === 'async' ? extra : local).push(option); known.set(option.value, option);
            }
            if (single()) {
                selected = [option.value]; query = option.label; input.value = query;
                notify(); closePanel();
                requestAnimationFrame(() => { if (!dead && document.activeElement === input) input.setSelectionRange(query.length, query.length); });
            } else {
                if (selected.includes(option.value)) selected = selected.filter(key => key !== option.value);
                else { selected = [...selected, option.value]; drawn = option.value; }
                query = ''; input.value = ''; cancelSearch(); loading = false;
                chips(); notify(); render(true);
                const index = items.findIndex(entry => entry.value === option.value); if (index >= 0) setActive(index, true);
                measure();
            }
        }
        function cancelSearch() { clearTimeout(timer); timer = 0; controller?.abort(); controller = null; }
        function schedule() {
            cancelSearch();
            const q = effectiveQuery();
            if (config.source !== 'async' || !q.trim()) { loading = false; return; }
            loading = true;
            const run = () => {
                timer = 0; const current = new AbortController(); controller = current;
                const search = config.onSearch ? config.onSearch(q, current.signal) : demoSearch(q, current.signal, pool(), config.latency);
                Promise.resolve(search).then(list => {
                    if (dead || current.signal.aborted || controller !== current) return;
                    controller = null; loading = false; results = Array.isArray(list) ? list.slice() : []; shownQuery = q; remember(results);
                    if (open) render(true);
                }).catch(error => {
                    if (dead || current.signal.aborted || controller !== current) return;
                    controller = null; loading = false; results = []; shownQuery = q; if (open) render(true);
                });
            };
            if (config.debounce > 0) timer = setTimeout(run, config.debounce); else run();
        }
        function refreshAsync() {
            // Results for the previous query stay visible (dimmed) until the new ones land.
            const q = effectiveQuery();
            if (config.source === 'async' && q.trim()) { schedule(); if (!shownQuery) results = []; }
            else { cancelSearch(); loading = false; shownQuery = ''; }
            render(true);
        }
        function step(dt) {
            let moving = false;
            if (open) {
                if (motion.p !== 1 || motion.pv !== 0) {
                    [motion.p, motion.pv] = spring(motion.p, motion.pv, 1, dt, .15, .26);
                    if (Math.abs(1 - motion.p) < .0005 && Math.abs(motion.pv) < .01) { motion.p = 1; motion.pv = 0; } else moving = true;
                }
            } else if (motion.closing) {
                if (performance.now() - motion.closing >= 150) { motion.closing = 0; panel.hidden = true; motion.p = 0; } else moving = true;
            }
            // Highlight: critically damped, ~90% of the glide in 100ms, as sampled from the reference.
            const pairs = [['h', 'hv', 'hTarget', .2], ['y', 'yv', 'yTarget', .14], ['hh', 'hhv', 'hhTarget', .14]];
            for (const [k, v, t, duration] of pairs) {
                if (motion[k] === motion[t] && motion[v] === 0) continue;
                [motion[k], motion[v]] = spring(motion[k], motion[v], motion[t], dt, 0, duration);
                if (Math.abs(motion[t] - motion[k]) < .2 && Math.abs(motion[v]) < 4) { motion[k] = motion[t]; motion[v] = 0; } else moving = true;
            }
            const chevronTarget = open ? 180 : 0;
            if (motion.chevron !== chevronTarget || motion.chevronV !== 0) {
                [motion.chevron, motion.chevronV] = spring(motion.chevron, motion.chevronV, chevronTarget, dt, .15, .24);
                if (Math.abs(chevronTarget - motion.chevron) < .2 && Math.abs(motion.chevronV) < 4) { motion.chevron = chevronTarget; motion.chevronV = 0; } else moving = true;
            }
            return moving;
        }
        function paint() {
            const sign = side === 'top' ? -1 : 1;
            let opacity = 1, y = 0, scale = 1;
            if (motion.closing) {
                const t = Math.min(1, (performance.now() - motion.closing) / 150), ease = t * t * (3 - 2 * t);
                opacity = 1 - ease; y = -4 * sign * ease; scale = 1 - .02 * ease;
            } else if (open) {
                const p = motion.p; opacity = Math.min(1, Math.max(0, p * 1.8)); y = -6 * sign * (1 - p); scale = .97 + .03 * p;
            }
            panel.style.opacity = opacity.toFixed(3);
            panel.style.transform = (y === 0 && scale === 1) ? 'none' : `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
            scroller.style.height = motion.h.toFixed(2) + 'px';
            pill.style.transform = `translateY(${motion.y.toFixed(2)}px)`; pill.style.height = motion.hh.toFixed(2) + 'px'; pill.style.opacity = String(motion.ho);
            const svg = indicator.firstElementChild; if (svg) svg.style.transform = motion.chevron ? `rotate(${motion.chevron.toFixed(2)}deg)` : 'none';
        }
        function loop(now) {
            frame = 0; if (dead) return;
            const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
            let moving = false;
            for (let i = 0; i < 4; i++) moving = step(dt / 4) || moving;
            paint(); root.dataset.moving = String(moving);
            if (moving) frame = requestAnimationFrame(loop); else last = 0;
        }
        function start() {
            if (dead) return;
            if (reduce()) { settle(); return; }
            if (!frame) { last = 0; root.dataset.moving = 'true'; frame = requestAnimationFrame(loop); }
        }
        function settle() {
            if (dead) return;
            cancelAnimationFrame(frame); frame = 0; last = 0;
            motion.p = open ? 1 : 0; motion.pv = 0;
            if (motion.closing || !open) { motion.closing = 0; panel.hidden = !open; }
            for (const [k, v, t] of [['h', 'hv', 'hTarget'], ['y', 'yv', 'yTarget'], ['hh', 'hhv', 'hhTarget']]) { motion[k] = motion[t]; motion[v] = 0; }
            motion.chevron = open ? 180 : 0; motion.chevronV = 0;
            field.querySelectorAll('.combobox-chip.is-leaving').forEach(node => node.remove());
            field.querySelectorAll('.combobox-chip.is-entering').forEach(node => node.classList.remove('is-entering'));
            paint(); root.dataset.moving = 'false';
        }
        function move(delta) {
            if (!open) { openPanel(); return; }
            if (!items.length) return;
            const next = active < 0 ? (delta > 0 ? 0 : items.length - 1) : (active + delta + items.length) % items.length;
            setActive(next, true, true);
        }
        function accept() {
            if (!ghost) return false;
            query = ghost.label; input.value = query; input.setSelectionRange(query.length, query.length);
            if (config.source === 'async') refreshAsync(); else render(true);
            const index = items.findIndex(item => item.option?.label === query); if (index >= 0) setActive(index, true, true);
            return true;
        }
        on(field, 'pointerdown', event => {
            if (config.disabled || event.button > 0) return;
            if (event.target.closest('.combobox-chip-remove')) { event.preventDefault(); return; }
            if (event.target !== input) { event.preventDefault(); if (document.activeElement !== input) input.focus(); else if (open) closePanel(); else openPanel(); }
        });
        on(field, 'click', event => {
            const remove = event.target.closest('.combobox-chip-remove');
            if (!remove || config.disabled) return;
            const key = remove.parentElement.dataset.value; selected = selected.filter(entry => entry !== key);
            chips(); notify(); if (open) render(true);
            if (document.activeElement !== input) input.focus({ preventScroll:true });
        });
        on(input, 'focus', () => {
            if (config.disabled) return;
            // Select the chosen label so typing replaces it; a click's caret placement is undone on pointerup.
            selectOnUp = single() && selected.length > 0 && input.value === labelOf(selected[0]) && !focusBySelect;
            if (selectOnUp) input.select();
            focusBySelect = false; openPanel();
        });
        on(input, 'pointerup', () => {
            if (!selectOnUp) return;
            selectOnUp = false;
            if (input.selectionStart === input.selectionEnd && input.value === labelOf(selected[0])) input.select();
        });
        on(input, 'keydown', () => { selectOnUp = false; });
        on(input, 'click', () => { if (!open && !config.disabled) openPanel(); });
        on(input, 'input', () => {
            query = input.value;
            if (!open) openPanel();
            if (config.source === 'async') refreshAsync(); else render(true);
        });
        on(input, 'select', paintGhost);
        on(input, 'keydown', event => {
            if (config.disabled || event.isComposing) return;
            const key = event.key;
            if (key === 'ArrowDown' || key === 'ArrowUp') { event.preventDefault(); if (!open) openPanel(); else move(key === 'ArrowDown' ? 1 : -1); }
            else if ((key === 'Home' || key === 'End') && open && event.ctrlKey) { event.preventDefault(); setActive(key === 'Home' ? 0 : items.length - 1, true, true); }
            else if (key === 'PageDown' || key === 'PageUp') { if (open && items.length) { event.preventDefault(); setActive(Math.max(0, Math.min(items.length - 1, active + (key === 'PageDown' ? 5 : -5))), true, true); } }
            else if (key === 'Enter') { if (open && items[active]) { event.preventDefault(); commit(items[active]); } else if (!open) { event.preventDefault(); openPanel(); } }
            else if (key === 'Escape') { if (open) { event.preventDefault(); closePanel(); revert(); } else if (input.value && !single()) { event.preventDefault(); revert(); } }
            else if (key === 'Tab') { if (open && ghost && !event.shiftKey) { event.preventDefault(); accept(); } }
            else if (key === 'ArrowRight') { if (open && ghost && input.selectionStart === input.value.length) { event.preventDefault(); accept(); } }
            else if (key === 'Backspace' && !single() && !input.value && selected.length) { event.preventDefault(); selected = selected.slice(0, -1); chips(); notify(); if (open) render(true); }
        });
        on(root, 'focusout', event => {
            if (root.contains(event.relatedTarget)) return;
            if (open) closePanel(); revert(); paintGhost();
        });
        on(panel, 'pointerdown', event => { if (event.button <= 0) event.preventDefault(); });
        on(listbox, 'pointermove', event => {
            if (event.pointerType === 'touch') return;
            const row = event.target.closest('.combobox-option'); if (!row) return;
            const index = items.findIndex(item => String(item.value) === row.dataset.value);
            if (index >= 0 && index !== active) setActive(index, true);
        });
        on(listbox, 'click', event => {
            const row = event.target.closest('.combobox-option'); if (!row) return;
            const item = items.find(entry => String(entry.value) === row.dataset.value);
            if (item) { focusBySelect = true; if (document.activeElement !== input) input.focus({ preventScroll:true }); commit(item); }
        });
        on(root, 'pointercancel', settle); on(window, 'blur', settle);
        on(document, 'visibilitychange', () => { if (document.hidden) settle(); });
        on(media, 'change', settle);
        on(window, 'resize', () => { if (open) measure(true); });
        const observer = new ResizeObserver(() => { if (!dead && open) { measure(); placeHighlight(false); } });
        observer.observe(field); observer.observe(listbox);
        function initial(next) {
            const defaultValue = next.defaultValue !== undefined ? next.defaultValue : config.multiple ? source().multiple : source().single;
            const list = (Array.isArray(defaultValue) ? defaultValue : defaultValue == null || defaultValue === '' ? [] : [defaultValue]).map(String).filter(key => known.has(key));
            selected = config.multiple ? [...new Set(list)] : list.slice(0, 1);
        }
        function update(next = {}, { preserve = true } = {}) {
            if (dead) return;
            const previous = config;
            config = { ...config, ...next };
            config.source = SOURCES[config.source] ? config.source : defaults.source;
            config.side = config.side === 'top' ? 'top' : 'bottom';
            for (const key of ['multiple', 'autocomplete', 'creatable', 'trigger', 'disabled']) config[key] = !!config[key];
            for (const [key, min, max] of [['debounce', 0, 2000], ['latency', 0, 5000], ['width', 200, 640]]) { const n = Number(config[key]); config[key] = Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : defaults[key]; }
            config.emptyText = String(config.emptyText || defaults.emptyText);
            config.icons = { ...(config.icons || {}) };
            root.style.setProperty('--combobox-width', config.width + 'px');
            const iconsChanged = previous.icons !== config.icons;
            const chevron = icon('chevron'); indicator.replaceChildren(...(chevron ? [chevron] : []));
            const modeChanged = previous.source !== config.source || previous.multiple !== config.multiple || !preserve;
            if (previous.source !== config.source || !preserve) { cancelSearch(); loading = false; shownQuery = ''; results = []; }
            remember(pool());
            if (modeChanged || 'defaultValue' in next) initial(next);
            const label = source().label;
            input.setAttribute('aria-label', next.label || label); input.setAttribute('aria-autocomplete', config.autocomplete ? 'both' : 'list');
            input.disabled = config.disabled; root.dataset.disabled = String(config.disabled);
            root.dataset.source = config.source; root.dataset.multiple = String(config.multiple); root.dataset.trigger = String(config.trigger);
            if (config.disabled && open) closePanel(true);
            if (modeChanged || !open) revert();
            field.querySelectorAll('.combobox-chip').forEach(node => { if (modeChanged) node.remove(); });
            chips();
            field.querySelectorAll('.combobox-chip-remove').forEach(button => { const close = icon('close'); button.replaceChildren(...(close ? [close] : [])); });
            root.dataset.value = single() ? selected[0] ?? '' : selected.join(',');
            if (open) { render(true); measure(true); }
            if (iconsChanged && open) render(true);
            settle();
        }
        const api = {
            update,
            open:openPanel,
            close() { if (open) { closePanel(); revert(); } },
            setValue(next) { if (dead) return; initial({ defaultValue:next }); chips(); revert(); notify(); if (open) render(true); },
            getValue:value,
            settle,
            reset() {
                if (dead) return;
                const icons = config.icons;
                closePanel(true); local = STACK.slice(); extra = []; known = new Map(); remember(local); remember(PEOPLE);
                config = { ...defaults, icons:config.icons };
                update({ ...defaults, icons }, { preserve:false }); notify();
            },
            getConfig() { const copy = { ...config }; delete copy.onChange; delete copy.onSearch; delete copy.onCreate; return copy; },
            inspect() {
                return {
                    open, value:value(), query:input.value, active:items[active]?.value ?? null, results:results.map(option => option.label), items:items.map(item => item.type === 'create' ? 'Create “' + item.label + '”' : item.option.label),
                    loading, ghost:root.dataset.ghost || null, side, moving:!!frame, closing:!!motion.closing,
                    panel:{ opacity:Number(panel.style.opacity || 0), transform:panel.style.transform, height:motion.h, target:motion.hTarget, maxHeight, progress:motion.p },
                    highlight:{ y:motion.y, target:motion.yTarget, height:motion.hh, opacity:motion.ho }, chevron:motion.chevron,
                    chips:[...field.querySelectorAll('.combobox-chip:not(.is-leaving)')].map(node => node.textContent), config:api.getConfig()
                };
            },
            destroy() {
                if (dead) return;
                settle(); cancelSearch(); dead = true; observer.disconnect(); listeners.splice(0).forEach(remove => remove());
                if (root.libraryComponent === api) delete root.libraryComponent;
                ['open', 'moving', 'value', 'ghost', 'side', 'source', 'multiple', 'disabled', 'ready'].forEach(key => delete root.dataset[key]);
                root.style.removeProperty('--combobox-width'); root.replaceChildren();
            }
        };
        local = STACK.slice(); remember(local); remember(PEOPLE);
        config = { ...defaults, ...options };
        update({ ...config }, { preserve:false });
        root.dataset.open = 'false'; root.dataset.ready = 'true'; root.libraryComponent = api;
        return api;
    }
    window.LibraryCombobox = { mount, defaults, filter, completion, highlight, data:{ stack:STACK, people:PEOPLE } };
})();
