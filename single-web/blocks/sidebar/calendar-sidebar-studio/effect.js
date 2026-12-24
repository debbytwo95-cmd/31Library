window.SidebarDesign = {
    id:'calendar', team:'Personal calendar', dark:false,
    prompt:'六月月历支持月份翻页、日期选择、今日定位，日程按日期更新，时区开关换算时间。',
    create({find, action, menu, icon, brand, logo, button, tool, text, row, nav, heading, stack, account, arrows, toggle, header, body, footer}) {
        let date=new Date(2026,5,18),local=true,zone=2;
        const events=[['09:30','Design review','30 min · Meet'],['11:00','Customer interview','45 min · Zoom'],['14:15','Weekly planning','60 min · Studio']];
        const dates=[3,5,11,15,18,19,23,29];
        const fmt=(d,opts)=>d.toLocaleDateString('en-US',opts);
        function grid(){
         const year=date.getFullYear(),month=date.getMonth(),first=new Date(year,month,1),offset=(first.getDay()+6)%7;
         const count=Math.ceil((offset+new Date(year,month+1,0).getDate())/7)*7;
         return Array.from({length:count},(_,i)=>{const d=new Date(year,month,i-offset+1),today=d.toDateString()===date.toDateString();
         return button('day',String(d.getDate()),(d.getMonth()!==month?'other ':'')+(d.getMonth()===5&&d.getFullYear()===2026&&dates.includes(d.getDate())?'marked':''),'data-offset="'+(i-offset+1)+'" aria-label="'+fmt(d,{dateStyle:'full'})+'" aria-pressed="'+today+'"');}).join('');
        }
        function clock(t){
         const minutes=+t.slice(0,2)*60+(+t.slice(3))+(local?(zone-2)*60:-120);
         return String(Math.floor((minutes+1440)%1440/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
        }
        function agenda(){
         const sample=date.getFullYear()===2026&&date.getMonth()===5&&dates.includes(date.getDate());
         const list=sample?(date.getDate()===18?events:[events[date.getDate()%3]]):[];
         return heading(fmt(date,{weekday:'short',month:'short',day:'numeric'}).toUpperCase(),tool('dot-horizontal','agenda','Agenda options'))+
         (list.length?list.map(([t,n,sub],i)=>button('event','<time>'+clock(t)+'</time>'+text(n,sub)+stack([1,2]),'sb-row meeting','style="--stripe:'+['#739c84','#ae927a','#47505d'][i]+'"')).join(''):'<p class="sb-small no-events">No scheduled events</p>');
        }
        const html=header(logo(6),tool('plus-01','agenda','Choose date','sb-box')+tool('layout-left','compact','Collapse sidebar'))+
        body('<div class="sb-line month"><strong>June 2026</strong>'+button('today','Today','sb-tag sb-mono')+tool('chevron-left','prev','Previous month')+tool('chevron-right','next','Next month')+'</div><div class="week">'+[...'MTWTFSS'].map(s=>'<span>'+s+'</span>').join('')+'</div><div class="days">'+grid()+'</div><hr>'+nav([['calendar-01','My schedule','3'],['clock-01','Availability'],['link-angled','Booking links','6']])+'<div class="agenda">'+agenda()+'</div>')+
        footer('<div class="sb-row">'+icon('globe-01')+text('Show local time')+toggle('local','Show local time',true)+'</div><hr><div class="sb-line apps">'+['google-calendar','google-meet','zoom'].map(n=>brand(n)).join('')+button('zone','UTC +02:00','sb-mono')+'</div><hr>'+account('account','Nora Kim','Personal calendar',arrows));
        function render(){find('.month strong').textContent=fmt(date,{month:'long',year:'numeric'});find('.days').innerHTML=grid();find('.agenda').innerHTML=agenda();action('zone').textContent='UTC '+(local?'+'+String(zone).padStart(2,'0'):'+00')+':00';}
        return {html,actions:{day(el){date=new Date(date.getFullYear(),date.getMonth(),Number(el.dataset.offset));render();find('.days [aria-pressed=true]').focus({preventScroll:true});},prev(){date=new Date(date.getFullYear(),date.getMonth()-1,1);render();},next(){date=new Date(date.getFullYear(),date.getMonth()+1,1);render();},today(){date=new Date();render();},local(el){local=el.getAttribute('aria-checked')==='true';render();},zone(el){menu(el,['UTC','UTC +02:00','UTC +08:00'],i=>{zone=[0,2,8][i];local=true;action('local').setAttribute('aria-checked','true');render();});},agenda(el){menu(el,['June 18, 2026','Today'],i=>{date=i?new Date():new Date(2026,5,18);render();},'Jump to date');},event(el){menu(el,['Scheduled','Confirmed'],(_,s)=>{el.querySelector('small').textContent=s;},el.querySelector('time').textContent+' · '+el.querySelector('.sb-label').firstChild.textContent);}}};
    }
};
