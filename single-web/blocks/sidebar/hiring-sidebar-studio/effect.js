window.SidebarDesign = {
    id:'hiring', team:'Recruiting lead', dark:false,
    prompt:'分段切换招聘视图，选择岗位联动进度条与各阶段人数，点击面试记录查看详情。',
    create({find, all, action, menu, select, icon, brand, avatar, logo, button, tool, badge, text, row, nav, heading, stack, account, arrows, tabs, header, body, footer}) {
        const roles = ['Product designer','Design engineer','Product manager'];
        const counts = [[18,9,5,2],[26,8,4,1],[12,7,3,2]];
        const stages = ['Applied','Screening','Interview','Offer'];
        const colors = ['#343539','#767c84','#a9b0b4','#688c7e'];
        const people = [['Ari Mills','Portfolio review','10:00'],['Iris Martin','Design exercise','13:30'],['Jon Wells','Team interview','16:00']];
        const views = [
            [['inbox-02','Inbox',badge(6)],['bag-02','Open roles','<small>8</small>'],['users-profiles-02','Candidates','<small>124</small>'],['calendar-01','Interviews','<small>3</small>']],
            [['users-profiles-02','Team members','<small>18</small>'],['calendar-01','Availability'],['inbox-02','Invitations',badge(2)]],
            [['bar-chart-01','Funnel overview'],['clock-01','Time to hire'],['file-05','Scorecards','<small>3</small>']]
        ];
        function pipeline(index) {
            return '<div class="sb-reveal"><div class="pipeline">' + counts[index].map((count,i) =>
                '<span style="background:' + colors[i] + ';flex:' + count + '"></span>').join('') + '</div>' +
                stages.map((name,i) => row('stage','<i class="sb-dot" style="background:' + colors[i] + '"></i>',name,'<small>' + counts[index][i] + '</small>')).join('') + '</div>';
        }
        const html = header(logo(4),tool('bell-01','notifications','Notifications') + tool('plus-01','add','Add','sb-box')) +
            tabs(['Hiring','People','Reports']) + body('<div class="views">' + nav(views[0],2) + '</div><hr>' +
            row('role',brand('figma'),roles[0],arrows) + '<div class="pipeline-list">' + pipeline(0) + '</div>' +
            heading('TODAY',brand('google-calendar')) + people.map(([name,type,time],i) =>
                row('interview',avatar(i),text(name,type),'<time>' + time + '</time>' + brand(i === 1 ? 'zoom' : 'google-meet'))).join('')) +
            footer(row('score',icon('pencil-01'),'Scorecards due',badge(3)) + '<hr>' + account('account','Morgan Bell','Recruiting lead',stack([1,2,3])));
        function show(i) {
            find('.views').innerHTML = nav(views[i],i ? 0 : 2);
            find('.views .sb-nav').classList.add('sb-reveal');
        }
        return {html,actions:{
            tab(el) { show(all('.sb-tabs button').indexOf(el)); },
            role(el) { menu(el,roles,(i,label) => {
                el.querySelector('.sb-label').textContent = label;
                find('.pipeline-list').innerHTML = pipeline(i);
            },'Open roles'); },
            stage(el) { select(el); },
            notifications(el) { menu(el,['6 inbox messages','3 scorecards due'],i => {
                all('.sb-tabs button')[0].click();
                if (i) action('score').focus(); else action('nav').click();
            }); },
            add(el) { menu(el,['Open role','Candidate','Interview'],i => {
                all('.sb-tabs button')[0].click();
                all('.sb-nav button')[i+1].click();
            },'Hiring'); },
            interview(el) { menu(el,['Scheduled','Completed','Rescheduled'],(_,label) => {
                const i = all('[data-do=interview]').indexOf(el);
                el.querySelector('small').textContent = label === 'Scheduled' ? people[i][1] : label;
            },el.querySelector('time').textContent + ' · ' + el.querySelector('small').textContent); },
            score(el) { menu(el,people.map(item => item[0]),i => all('[data-do=interview]')[i].focus(),'Scorecards due'); }
        }};
    }
};
