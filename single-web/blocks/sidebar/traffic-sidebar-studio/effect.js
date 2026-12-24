window.SidebarDesign = {
    id:'traffic', team:'Web analytics', dark:true,
    prompt:'深色访客热力图，切换 Web 与移动端视图，悬停或聚焦查看小时数据，报告支持切换周期。',
    create({find, all, action, listen, menu, source, icon, brand, avatar, logo, button, tool, text, row, nav, heading, account, arrows, toggle, header, body, footer, space}) {
        const scale = ['#3a3b40','#505559','#657f79','#94b5a3','#c3e6d1'];
        const cells = '001121324242424232211000001121324243434232211000001122324343434232211000001122324343434332211000001122334343434332211000001122334343434332211000001122334344444332211000';
        const reports = [['Activation','74.8%','72.1%'],['Trial conversion','8.6%','9.2%'],['Retention','41.2%','40.1%']];
        const lines = [[3,4,3,9,7,12,11,10,16],[13,9,10,6,6,8,4,3,5],[3,5,9,8,11,14,13,12,16]];
        const ticks = '<div class="sb-line axis sb-mono">00<span>06</span><span>12</span><span>18</span>23</div>';
        const chart = '<div class="sb-card live"><div class="sb-line"><span><i class="sb-dot"></i> Live</span><small class="sb-mono">LAST 7 DAYS</small></div>' +
            '<div class="sb-line visitors"><strong>1,846</strong><small>active visitors</small></div><div class="heat">' +
            Array.from({length:24},(_,i) => button('hour',Array.from({length:7},(_,day) =>
                '<span style="background:' + scale[cells[day*24+i]] + '"></span>').join(''),'','aria-label="' + i + ':00"')).join('') +
            '</div>' + ticks + '<div class="sb-line key sb-mono">UTC<span>Low</span>' +
            scale.map(color => '<i style="background:' + color + '"></i>').join('') + 'High</div></div>';
        const html = header(logo(1,true),button('platform','WEB' + arrows,'sb-mono')) +
            body(chart + nav([['grid-01','Overview'],['waveform','Events','<small>128</small>'],['layers-03','Funnels'],['users-profiles-02','Cohorts'],['play-03','Session replays']]) +
            heading('SAVED REPORTS',tool('plus-01','reports','Report period')) +
            reports.map(([name,value],i) => row('report','',name,'<canvas width="116" height="40" aria-hidden="true"></canvas><span class="sb-mono">' + value + '</span>')).join('') +
            space + '<hr>' + heading('DATA SOURCES',tool('plus-01','sources','Data sources')) +
            row('connection',brand('posthog'),'PostHog','<i class="sb-dot"></i>') + row('connection',brand(),'Snowflake','<i class="sb-dot"></i>')) +
            footer(button('profile',avatar('account') + text('Kim Tan') + icon('audio-settings-01'),'sb-account'));
        let total = 1846;
        function show(i) {
            const hour = i == null ? null : all('.heat button').indexOf(i);
            const value = hour === null ? total : Math.round(total * (Number(cells[hour+144])+1) / 5);
            find('.visitors strong').textContent = value.toLocaleString('en-US');
            find('.visitors small').textContent = hour === null ? 'active visitors' : String(hour).padStart(2,'0') + ':00 UTC';
        }
        return {html, init(){
            all('.heat button').forEach(el => {
                listen(el,'pointerenter',() => show(el));
                listen(el,'focus',() => show(el));
                listen(el,'blur',() => show());
            });
            listen(find('.heat'),'pointerleave',() => show());
            all('canvas').forEach((canvas,i) => {
                const ctx = canvas.getContext('2d');
                ctx.strokeStyle = i===1 ? '#e1aa91' : '#a2ccb4';
                ctx.lineWidth = 3;
                lines[i].forEach((v,j) => ctx.lineTo(j*14+2,38-2*v));
                ctx.stroke();
            });
        },actions:{
            platform(el) { menu(el,['WEB','MOBILE'],(i,label) => { el.firstChild.textContent=label; total=i ? 936 : 1846; show(); }); },
            hour:show,
            reports(el) { menu(el,['Last 7 days','Last 30 days'],(i,label) => {
                all('[data-do=report]').forEach((node,j) => node.lastElementChild.textContent=reports[j][i+1]);
                find('.sb-heading').firstChild.textContent = 'REPORTS · ' + label.toUpperCase();
            }); },
            report(el) { menu(el,['Last 7 days','Last 30 days'],i => el.lastElementChild.textContent=reports[all('[data-do=report]').indexOf(el)][i+1],el.firstElementChild.textContent); },
            connection(el) { el.lastElementChild.classList.toggle('offline'); el.setAttribute('aria-pressed',String(!el.lastElementChild.classList.contains('offline'))); },
            sources(el) { menu(el,['PostHog','Snowflake'],i => all('[data-do=connection]')[i].click(),'Toggle data source'); },
            profile(el) { menu(el,['WEB','MOBILE'],(i,label) => { action('platform').firstChild.textContent=label; total=i ? 936 : 1846; show(); },'Kim Tan'); }
        }};
    }
};
