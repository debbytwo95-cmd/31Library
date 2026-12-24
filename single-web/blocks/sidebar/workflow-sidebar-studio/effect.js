window.SidebarDesign = {
    id:'workflow', team:'Workspace admin', dark:false,
    prompt:'顶部工作流搜索，三张带开关的置顶自动化卡片和可逐小时查看的 24 小时柱状图。',
    create({find, all, listen, menu, icon, brand, logo, button, tool, nav, heading, account, toggle, search, header, body, footer, space}) {
        const tasks = [
            ['Qualify inbound leads',214,[null,'claude-ai-icon',null]],
            ['Summarize tickets',86,[null,'gemini','notion']],
            ['Log paid invoices',0,[null,null,'google-sheets']]
        ];
        const counts = [8,6,5,4,6,12,14,21,26,30,37,34,29,22,28,34,38,32,26,21,16,14,12,10];
        const cards = tasks.map(([title,runs,logos],i) =>
            '<div class="sb-card flow" data-match="' + title + '"><div class="sb-line">' +
            button('task',title) + toggle('enable',title,i < 2) + '</div><div class="sb-line">' +
            logos.map(key => '<span>' + brand(key) + '</span>').join(icon('chevron-right')) +
            '<small class="sb-mono">' + (runs ? runs + ' runs' : 'Paused') + '</small></div></div>').join('');
        const chart = counts.map((count,i) => button('hour','<span style="height:' + count + 'px"></span>','','aria-label="' + i + ':00, ' + count + ' runs"')).join('');
        const html = header(logo(5),'<span class="sb-tag sb-mono">Team</span>' + tool('plus-01','create','Create workflow','sb-box')) +
            search('Find a workflow') + body(nav([['git-branch-01','Workflows','<small>18</small>'],['stars','AI agents','<small>4</small>'],['clock-01','Run history'],['link-angled','Connections','<small>12</small>']]) +
            heading('PINNED WORKFLOWS',tool('audio-settings-01','sort','Sort workflows')) + '<div class="flows">' + cards + '</div>' + space +
            heading('LAST 24 HOURS','<span class="health"><i class="sb-dot"></i> Healthy</span>') +
            '<div class="hours">' + chart + '</div><div class="sb-line sb-mono axis">00<span>06</span><span>12</span><span>18</span>23</div>' +
            '<div class="sb-line sb-small stats"><span>300 runs</span>1 retry</div>') +
            footer('<hr>' + account('account','Ravi Chen','Workspace admin',icon('audio-settings-01')));
        function inspect(el) {
            const i = all('.hours button').indexOf(el);
            find('.stats span').textContent = String(i).padStart(2,'0') + ':00 · ' + Math.round(counts[i] * 300 / counts.reduce((a,b) => a+b)) + ' runs';
        }
        return { html, init() {
            all('.hours button').forEach(el => {
                listen(el,'pointerenter',() => inspect(el));
                listen(el,'focus',() => inspect(el));
            });
            listen(find('.hours'),'pointerleave',() => find('.stats span').textContent = '300 runs');
        }, actions:{
            enable(el) {
                const card = el.closest('.flow'), enabled = el.getAttribute('aria-checked') === 'true';
                const runs = tasks.find(item => item[0] === card.dataset.match)[1];
                card.querySelector('small').textContent = enabled ? runs + ' runs' : 'Paused';
                find('.health').lastChild.textContent = all('.flow [aria-checked=true]').length ? ' Healthy' : ' Paused';
            },
            sort(el) { menu(el,['Most runs','Alphabetical'],i => {
                const cards = all('.flow');
                const count = card => tasks.find(item => item[0] === card.dataset.match)[1];
                cards.sort((a,b) => i ? a.dataset.match.localeCompare(b.dataset.match) : count(b)-count(a));
                find('.flows').append(...cards);
            }); },
            task(el) { menu(el,['View in search','Toggle workflow'],i => {
                if (i) el.nextElementSibling.click();
                else { const input = find('input'); input.value = el.textContent; input.dispatchEvent(new Event('input')); }
            },el.textContent); },
            create(el) { menu(el,['Blank workflow','AI agent','Connection'],i => all('.sb-nav button')[[0,1,3][i]].click(),'New'); },
            hour:inspect
        }};
    }
};
