/* Shared runtime for standalone sidebar blocks. Each design owns its local data and actions. */
(() => {
    'use strict';
    let nextMenuId = 0;
    function mount(root, design, options = {}) {
        root.libraryComponent?.destroy();
        const paths = new Set();
        const menuId = 'sidebar-menu-' + ++nextMenuId;
        const { files = {}, theme = 'light', cover = false } = options;
        const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
        const find = selector => root.querySelector(selector);
        const all = selector => [...root.querySelectorAll(selector)];
        const action = name => find('[data-do="' + name + '"]');
        function source(path) {
            paths.add(path);
            return files[path] || '../../../../assets/' + path;
        }
        const img = (path, css, alt = '') => '<img draggable="false" class="' + css + '" src="' + escape(source(path)) + '" alt="' + escape(alt) + '">';
        const icon = name => img('icons/' + name + '.svg','sb-icon');
        const blank = css => '<span class="' + css + '" aria-hidden="true"></span>';
        const brand = name => name ? img('logo/svgl-' + name + '.svg','sb-brand') : blank('sb-brand');
        const avatar = name => img('images/' + (['face-orange-petals-blur','pink-petals-motion-blur','white-butterfly-blue','yellow-lily-sky'][Number.isInteger(name) ? name % 4 : 0]) + '.jpg','sb-avatar');
        const logo = (number, white = false) => '<span class="sb-logo" data-logo="' + number + '">' +
            img('logo/风格=' + (white ? '白色' : '黑色') + ', logo=' + String(number).padStart(2,'0') + '.svg','sb-wordmark','Logoipsum') + '</span>';
        const button = (id, html, css = '', attrs = '') => '<button type="button" class="' + css + '" data-do="' + id + '" ' + attrs + '>' + html + '</button>';
        const tool = (name, id, label, css = '') => button(id,icon(name),'sb-tool ' + css,'aria-label="' + escape(label) + '"');
        const badge = text => '<span class="sb-badge">' + text + '</span>';
        const text = (name, sub = '') => '<span class="sb-label">' + name + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
        const row = (id, start, title, end = '', css = '') => button(id,start + text(title) + end,'sb-row ' + css);
        const nav = (items, initial = 0) => '<div class="sb-nav">' + items.map(([name,label,end],i) =>
            button('nav',icon(name) + text(label) + (end || ''),'sb-row','aria-pressed="' + (i === initial) + '"')).join('') + '</div>';
        const heading = (name, end = '') => '<div class="sb-heading">' + name + end + '</div>';
        const stack = names => '<span class="sb-stack">' + names.map(avatar).join('') + '</span>';
        const account = (photo, label, sub, tail = '') => button('account',avatar(photo) + text(label,sub) + tail,'sb-account','aria-expanded="false"');
        const arrows = '<span class="sb-arrows">' + icon('chevron-up') + icon('research-chevron-down') + '</span>';
        const toggle = (id,label,on) => button(id,'<span class="sb-switch"></span>','sb-toggle','role="switch" aria-label="' + escape(label) + '" aria-checked="' + on + '"');
        const tabs = labels => '<div class="sb-tabs">' + labels.map((label,i) => button('tab',label,'','aria-pressed="' + !i + '"')).join('') + '</div>';
        const search = label => '<label class="sb-search">' + icon('search-01') + '<input type="search" aria-label="' + label + '" placeholder="' + label + '"><kbd>Cmd K</kbd></label>';
        const ring = (value,color) => '<span class="sb-ring" style="--value:' + value + '%;--tint:' + color + '"></span>';
        const header = (mark, tools) => '<header class="sb-header">' + mark + tools + '</header>';
        const body = content => '<div class="sb-scroll">' + content + '</div>';
        const footer = content => '<div class="sb-footer">' + content + '</div>';
        const space = '<div class="sb-space"></div>';
        let events, popup, opener, cleanup, handlers, onSelect;
        const listen = (node,type,fn) => node.addEventListener(type,fn,{signal:events.signal});
        function close(focus = false) {
            if (!opener) return;
            const trigger = opener;
            opener = null;
            trigger.setAttribute('aria-expanded','false');
            popup.inert = true;
            popup.hidden = true;
            if (focus) trigger.focus({preventScroll:true});
        }
        function menu(trigger, entries, select, title = '') {
            if (!entries.length) return;
            close();
            opener = trigger;
            onSelect = select;
            trigger.setAttribute('aria-expanded','true');
            trigger.setAttribute('aria-controls',menuId);
            popup.innerHTML = (title ? '<strong>' + escape(title) + '</strong>' : '') + entries.map((label,i) =>
                button('option',escape(label),'','data-index="' + i + '"')).join('');
            const outer = root.getBoundingClientRect(), anchor = trigger.getBoundingClientRect();
            const scale = outer.height / root.offsetHeight;
            const y = (anchor.top - outer.top) / scale;
            const below = y + anchor.height / scale + 5;
            const top = below + popup.offsetHeight < root.offsetHeight - 9 ? below : Math.max(8,y - popup.offsetHeight - 5);
            popup.style.top = top + 'px';
            popup.style.transformOrigin = top < y ? 'bottom' : 'top';
            popup.style.setProperty('--menu-offset',top < y ? '5px' : '-5px');
            // Commit the anchored position before starting the opening transition.
            popup.getBoundingClientRect();
            popup.inert = false;
            popup.hidden = false;
            popup.querySelector('button').focus({preventScroll:true});
        }
        function select(el) {
            for (const item of el.parentElement.children) {
                if (item.matches('button')) item.setAttribute('aria-pressed',String(item === el));
            }
        }
        function filter(query) {
            const value = query.trim().toLowerCase();
            const rows = all('[data-match], .sb-nav button');
            for (const item of rows) item.hidden = !(item.textContent + ' ' + (item.dataset.match || '')).toLowerCase().includes(value);
            find('.sb-empty').hidden = rows.some(item => !item.hidden);
            find('.sb-scroll').scrollTop = 0;
        }
        function click(event) {
            const el = event.target.closest('button[data-do]');
            if (!el || !root.contains(el)) return;
            const id = el.dataset.do;
            if (id === 'option') {
                const index = Number(el.dataset.index), label = el.textContent;
                close(true);
                onSelect?.(index,label);
                return;
            }
            const same = el === opener;
            close();
            if (same) return;
            if (id === 'nav' || id === 'tab') select(el);
            if (el.getAttribute('role') === 'switch') el.setAttribute('aria-checked',String(el.getAttribute('aria-checked') !== 'true'));
            if (Object.hasOwn(handlers,id)) handlers[id](el);
            else if (id === 'compact') {
                const small = root.classList.toggle('sb-compact');
                el.setAttribute('aria-expanded',String(!small));
                el.setAttribute('aria-label',small ? 'Expand sidebar' : 'Collapse sidebar');
                for (const item of all('.sb-header > :not([data-do=compact]), .sb-scroll, .sb-footer')) item.inert = small;
            } else if (id === 'account') {
                const role = el.querySelector('small');
                menu(el,[design.team,'Personal workspace'],(_,label) => role.textContent = label,el.querySelector('.sb-label').firstChild.textContent);
            } else if (id === 'detail') {
                const selected = el.getAttribute('aria-pressed') === 'true';
                all('[data-do=detail]').forEach(n => n.removeAttribute('aria-pressed'));
                el.setAttribute('aria-pressed',String(!selected));
            }
        }
        function key(event) {
            if (event.key === 'Escape') {
                if (opener) close(true);
                else if (event.target.matches('input[type=search]')) { event.target.value = ''; filter(''); }
            } else if (popup.contains(event.target) && ['ArrowDown','ArrowUp'].includes(event.key)) {
                event.preventDefault();
                const buttons = all('.sb-popup button');
                buttons[(buttons.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
            } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && find('input[type=search]')) {
                event.preventDefault();
                event.stopPropagation();
                find('input[type=search]').focus();
            }
        }
        function clear() {
            events?.abort();
            cleanup?.();
            opener = null;
            root.replaceChildren();
        }
        function reset() {
            clear();
            events = new AbortController();
            root.classList.remove('sb-compact');
            root.dataset.kind = design.id;
            root.dataset.dark = String(Boolean(design.dark));
            const view = design.create({root,find,all,action,listen,menu,close,select,source,img,icon,brand,avatar,logo,blank,
                button,tool,badge,text,row,nav,heading,stack,account,arrows,toggle,tabs,search,ring,header,body,footer,space,cover});
            root.innerHTML = view.html + '<div id="' + menuId + '" class="sb-popup" hidden inert></div>';
            popup = find('.sb-popup');
            handlers = view.actions || {};
            cleanup = view.destroy;
            const field = find('input[type=search]');
            if (field) {
                find('.sb-scroll').insertAdjacentHTML('afterbegin','<p class="sb-empty" hidden>No results</p>');
                listen(field,'input',() => filter(field.value));
            }
            view.init?.();
            listen(root,'click',click);
            listen(root,'keydown',key);
            const dismiss = e => { if (opener && !popup.contains(e.target) && !opener.contains(e.target)) close(); };
            listen(document,'pointerdown',dismiss);
            listen(document,'focusin',dismiss);
            listen(find('.sb-scroll'),'scroll',() => close());
            listen(window,'resize',() => close());
        }
        root.dataset.theme = theme;
        reset();
        return root.libraryComponent = { reset, paths, pause:() => handlers.pause?.(), destroy() { clear(); delete root.libraryComponent; } };
    }
    window.LibrarySidebar = { mount };
})();
