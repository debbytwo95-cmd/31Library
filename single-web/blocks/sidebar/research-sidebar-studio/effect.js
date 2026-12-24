(() => {
    'use strict';
    const defaults = { width:278, radius:18, duration:280, spacing:0 };
    const tools = ['book-01','folder','globe-01','file-05','git-branch-01','message-text-02','clock-01','layout-left'];
    const assets = {
        ...Object.fromEntries(tools.map(name => [name,'icons/' + name + '.svg'])),
        logo:'logo/风格=黑色, logo=12.svg', avatar:'images/face-orange-petals-blur.jpg',
        Claude:'logo/svgl-claude-ai-icon.svg', Gemini:'logo/svgl-gemini.svg', OpenAI:'logo/svgl-openai.svg',
        Zotero:'logo/zotero.svg', X:'logo/svgl-x.svg', Drive:'logo/svgl-drive.svg',
        search:'icons/search-01.svg', plus:'icons/plus-01.svg', more:'icons/dot-horizontal.svg',
        arrow:'icons/research-chevron-down.svg', up:'icons/chevron-up.svg', right:'icons/chevron-right.svg',
        check:'icons/check.svg', stars:'icons/stars.svg'
    };
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        const config = { ...defaults }, files = options.files || {};
        const controller = new AbortController();
        const listen = (node, event, callback) => node.addEventListener(event, callback, {signal:controller.signal});
        const find = selector => root.querySelector(selector);
        const img = (name, alt = '') => assets[name] && (!options.files || files[name])
            ? `<img class="rs-icon" data-asset="${name}" alt="${alt}" src="${files[name] || '../../../../assets/' + assets[name]}">`
            : '<span class="rs-slot" aria-hidden="true"></span>';
        const button = (id, content, attrs = '') => `<button type="button" data-action="${id}" ${attrs}>${content}</button>`;
        const arrow = img('arrow');
        const menu = 'aria-expanded="false"';
        const row = (icon, text, end, id = 'select') => button(id, img(icon) + '<span>' + text + '</span><small>' + end + '</small>');
        const history = [['Carbon pricing in Europe','12m'],['Grid storage costs','3h'],['Heat pumps in rentals','1d']];
        const models = ['Claude','Gemini','OpenAI'];
        const sources = [['Zotero',18],['X',10],['Drive',14]];
        const teams = ['Research team','Personal'];
        root.innerHTML = `
          <div class="rs-head">
            ${img('logo','Logoipsum')}
            ${button('search',img('search'), 'aria-label="Search research" ' + menu)}
            ${button('compact',img('layout-left'),'aria-expanded="true" aria-label="Hide sidebar"')}
          </div>
          <div class="rs-body">
            <div class="rs-search" hidden><input type="search" aria-label="Search notes and history" placeholder="Search notes and history"></div>
            ${row('stars','New research','Cmd N','new')}
            <div class="rs-nav">
              ${row('book-01','Library','38')}${row('folder','Notebooks',img('plus'),'notebooks')}${row('globe-01','Web monitor','<b>3</b>')}
            </div>
            ${button('notes','OPEN NOTEBOOK' + img('more'),'aria-expanded="true"')}
            <div class="rs-fold"><section>
              ${button('tree', img('folder') + 'Climate policy' + arrow, 'aria-expanded="true"')}
              <div class="rs-fold"><div>
                ${row('file-05','Literature review','18 pp')}${row('git-branch-01','Source map','42')}${row('stars','Ask this notebook','Cmd J')}
              </div></div>
            </section></div>
            ${button('history','RESEARCH HISTORY' + img('clock-01'),'aria-expanded="true"')}
            <div class="rs-fold rs-history"><div>${history.map(([title,time]) => row('message-text-02',title,time)).join('')}</div></div>
            <p hidden>No results</p>
          </div>
          <div class="rs-bottom">
            <div class="rs-card">
              <div class="rs-mode">
                ${button('model','',menu)}
                ${button('deep','Deep research<i></i>','role="switch" aria-checked="true"')}
              </div>
              ${button('sources','',menu)}
            </div>
            ${button('account',img('avatar') + '<span>Helen Park<small></small></span><span class="rs-arrows">' + img('up') + arrow + '</span>',menu)}
            <div class="rs-popup" hidden></div>
          </div>`;
        const action = id => find('[data-action="' + id + '"]');
        const popup = find('.rs-popup'), input = find('input'), body = find('.rs-body');
        const expanded = el => el.getAttribute('aria-expanded') === 'true';
        const expand = (el, value) => el.setAttribute('aria-expanded', String(value));
        let model, team, enabled, active;
        function paint() {
            action('model').innerHTML = img(model) + model + arrow;
            const total = sources.reduce((sum,[name,n]) => sum + (enabled.has(name) ? n : 0),0);
            action('sources').innerHTML = sources.filter(([name]) => enabled.has(name))
                .map(([name]) => '<b>' + img(name,name) + '</b>').join('') + '<small>' + total + ' sources</small>' + img('right');
            action('account').querySelector('small').textContent = team;
        }
        function close(focus = false) {
            if (!active) return;
            expand(active,false);
            if (focus) active.focus();
            active = null;
            popup.inert = true;
            popup.hidden = true;
        }
        function populate() {
            const type = active.dataset.action;
            const entries = type === 'model' ? models : type === 'account' ? teams : sources.map(([name]) => name);
            popup.innerHTML = entries.map((name,index) => {
                const selected = type === 'model' ? model === name : type === 'account' ? team === name : enabled.has(name);
                const label = name === 'Drive' ? 'Google Drive' : name;
                const count = type === 'sources' ? '<small>' + sources[index][1] + '</small>' : '';
                return button('option',(type === 'account' ? '' : img(name)) + label + count + (selected ? img('check') : '<span class="rs-slot"></span>'),
                    `data-value="${name}" aria-pressed="${selected}"`);
            }).join('');
        }
        function filter() {
            const term = input.value.trim().toLowerCase();
            let count = 0;
            for (const el of root.querySelectorAll('.rs-fold>div>button')) {
                el.hidden = !el.querySelector('span:not(.rs-slot)').textContent.toLowerCase().includes(term) && !(el.closest('section') && 'climate policy'.includes(term));
                if (!el.hidden) count++;
            }
            find('p').hidden = count > 0;
            if (term) ['tree','notes','history'].forEach(id => expand(action(id),true));
        }
        function search(show) {
            expand(action('search'),show);
            input.parentElement.hidden = !show;
            input.value = '';
            filter();
            body.scrollTop = 0;
            if (show) input.focus();
        }
        function compact(value) {
            root.classList.toggle('rs-compact',value);
            action('compact').setAttribute('aria-label', value ? 'Show sidebar' : 'Hide sidebar');
            expand(action('compact'),!value);
            body.inert = find('.rs-bottom').inert = action('search').inert = value;
        }
        listen(input,'input',filter);
        listen(root,'click',event => {
            const el = event.target.closest('button');
            if (!el) return;
            const id = el.dataset.action;
            if (id === 'option') {
                const value = el.dataset.value;
                if (active === action('sources')) {
                    if (enabled.has(value)) enabled.delete(value); else enabled.add(value);
                    populate();
                    find('[data-value="' + value + '"]').focus();
                } else {
                    if (active === action('model')) model = value; else team = value;
                    close(true);
                }
                paint();
                return;
            }
            const same = active === el;
            close();
            if (same) return;
            if (['model','account','sources'].includes(id)) {
                active = el;
                expand(el,true);
                popup.dataset.kind = id;
                populate();
                popup.inert = false;
                popup.hidden = false;
                popup.querySelector('button').focus({preventScroll:true});
            } else if (id === 'deep') el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true'));
            else if (id === 'compact') compact(expanded(el));
            else if (id === 'search') search(!expanded(el));
            else if (id === 'notebooks') {
                expand(action('notes'),true);
                expand(action('tree'),true);
                body.scrollTop = action('notes').offsetTop;
            } else if (el.hasAttribute('aria-expanded')) expand(el,!expanded(el));
            else {
                find('[aria-current]')?.removeAttribute('aria-current');
                el.setAttribute('aria-current','true');
            }
        });
        listen(root,'keydown',event => {
            if (event.key === 'Escape') {
                if (active) close(true);
                else if (!input.parentElement.hidden) { search(false); action('search').focus(); }
            } else if (popup.contains(event.target) && ['ArrowDown','ArrowUp'].includes(event.key)) {
                event.preventDefault();
                const buttons = [...popup.children];
                buttons[(buttons.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
            }
        });
        function dismiss(event) {
            if (active && !popup.contains(event.target) && !active.contains(event.target)) close();
        }
        listen(document,'pointerdown',dismiss);
        listen(document,'focusin',dismiss);
        function reset() {
            close();
            compact(false);
            search(false);
            model = models[0]; team = teams[0]; enabled = new Set(sources.map(([name]) => name));
            paint();
            action('deep').setAttribute('aria-checked','true');
            find('[aria-current]')?.removeAttribute('aria-current');
            ['tree','notes','history'].forEach(id => expand(action(id),true));
        }
        function update(values) {
            for (const key of Object.keys(defaults)) {
                if (Number.isFinite(values[key])) config[key] = values[key];
                root.style.setProperty('--rs-' + key,config[key] + (key === 'duration' ? 'ms' : 'px'));
            }
            if (values.theme) root.dataset.theme = values.theme;
        }
        update(options);
        reset();
        return root.libraryComponent = { reset, update, getConfig:() => ({...config}), destroy() {
            controller.abort();
            root.replaceChildren();
            delete root.libraryComponent;
        }};
    }
    window.LibraryResearchSidebar = { mount, defaults, assets };
})();
