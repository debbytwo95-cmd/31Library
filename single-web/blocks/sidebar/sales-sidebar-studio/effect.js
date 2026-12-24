window.SidebarDesign = {
    id:'sales', team:'Sales lead', dark:false,
    prompt:'个人、团队和预测三个视图联动季度目标，支持搜索、折叠成交清单和查看连接。',
    create({find, all, action, menu, icon, brand, logo, button, tool, badge, text, row, nav, heading, stack, account, tabs, search, header, body, footer}) {
        const deals = [['Vercel','Contract review','$24,000','Today'],['Linear','Proposal sent','$18,500','Thu'],['Intercom','Negotiation','$9,200','Fri']];
        const goals = [[186,250],[720,900],[218,250]];
        function goal(i) {
            const [value,total] = goals[i], fraction = value / total;
            return '<div class="sb-line sb-mono">Q2 TARGET<small><i class="sb-dot"></i> On track</small></div>' +
                '<div class="sb-line amount"><b>$' + value + 'k</b><small>of $' + total + 'k</small><span class="sb-mono">' + +(100*fraction).toFixed(1) + '%</span></div>' +
                '<div class="ticks">' + Array.from({length:38},(_,j) => '<span class="' + (j < Math.round(38*fraction) ? 'filled' : '') + '"></span>').join('') + '</div>';
        }
        const html = header(logo(7),tool('search-01','find','Search deals') + tool('plus-01','add','Add','sb-box')) +
            '<div class="sales-search" hidden>' + search('Search deals') + '</div>' + tabs(['My deals','Team','Forecast']) +
            body(nav([['inbox-02','Inbox',badge(5)],['bag-02','Pipeline','<small>26</small>'],['users-profiles-02','Contacts'],['calendar-01','Meetings','<small>3</small>']],1) +
            '<div class="sb-card target">' + goal(0) + '</div>' +
            button('deals','CLOSING THIS WEEK' + icon('research-chevron-down'),'sb-heading','aria-expanded="true"') +
            '<div class="fold"><div>' + deals.map(([name,state,price,day],i) => button('deal','<span class="client">' +
                brand(i===2 ? null : name.toLowerCase()) + '</span>' + text(name,state) + text(price,day),'sb-row','data-match="' + name + '"')).join('') +
            '</div></div><hr>' + heading('CONNECTED',tool('plus-01','connections','Manage connections')) +
            row('service',brand(),'HubSpot','<small class="sb-mono">2m ago</small>') +
            row('service',brand('gmail'),'Gmail',icon('check-01'))) +
            footer(account('account','Rose Li','Sales lead',stack([1,2,3])));
        return {html,actions:{
            tab(el) { find('.target').innerHTML = goal(all('.sb-tabs button').indexOf(el)); },
            deals(el) { el.setAttribute('aria-expanded',String(el.getAttribute('aria-expanded') !== 'true')); },
            deal(el) { menu(el,['Contract review','Proposal sent','Negotiation','Closed won'],(_,label) => el.querySelector('small').textContent = label,el.dataset.match); },
            find() {
                const field = find('.sales-search');
                field.hidden = !field.hidden;
                const input = find('input');
                if (!field.hidden) { action('deals').setAttribute('aria-expanded','true'); input.focus(); }
                else { input.value = ''; input.dispatchEvent(new Event('input')); }
            },
            add(el) { menu(el,['Pipeline','Contacts','Meetings'],i => all('.sb-nav button')[i+1].click(),'Choose a list'); },
            service(el) { el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed') !== 'true')); },
            connections(el) { menu(el,['HubSpot','Gmail'],i => all('[data-do=service]')[i].click(),'Connected services'); }
        }};
    }
};
