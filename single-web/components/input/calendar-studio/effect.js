/* Calendar: adapted from the public Arc UI registry (see README.md). No runtime dependencies. */
(() => {
    'use strict';
    const startOfDay=date=>new Date(date.getFullYear(),date.getMonth(),date.getDate());
    const addDays=(date,n)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+n);
    const addMonths=(date,n)=>new Date(date.getFullYear(),date.getMonth()+n,1);
    const key=date=>date?`${String(date.getFullYear()).padStart(4,'0')}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`:'';
    function parse(value) {
        if(value instanceof Date) return Number.isFinite(+value)?startOfDay(value):null;
        if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
        const [y,m,d]=value.split('-').map(Number),date=new Date(y,m-1,d);return key(date)===value?date:null;
    }
    const sameDay=(a,b)=>Boolean(a&&b&&key(a)===key(b));
    const index=date=>date.getFullYear()*12+date.getMonth();
    const fromIndex=i=>new Date(Math.floor(i/12),((i%12)+12)%12,1);
    const ordinal=date=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5;
    const today=startOfDay(new Date());
    const defaults=Object.freeze({value:key(addDays(today,3)),month:key(addMonths(today,0)),minDate:key(today),maxDate:'',disabledDates:Object.freeze([]),blockWeekends:false,locale:'en-US',showToday:true,width:328,duration:300});
    function mount(root,initial={}) {
        root.libraryComponent?.destroy();
        const media=matchMedia('(prefers-reduced-motion: reduce)'),removers=[],panes=new Map();
        let config={...defaults,minDate:'',value:'',month:''},selected=null,month=addMonths(today,0),focused=null,localToday=startOfDay(new Date());
        let callback=initial.onChange,monthCallback=initial.onMonthChange,controlled=Object.hasOwn(initial,'month'),dead=false,frame=0,last=0,timer=0;
        let position=index(month),velocity=0,target=position,titleAnimations=[],resetConfig;
        root.classList.add('library-calendar');
        root.innerHTML='<div class="library-calendar-header"><h2 class="library-calendar-heading"><span class="library-calendar-title"></span></h2><div class="library-calendar-navigation"><button type="button" class="library-calendar-today">Today</button><button type="button" class="library-calendar-nav" data-direction="-1" aria-label="Previous month"><span aria-hidden="true"></span></button><button type="button" class="library-calendar-nav" data-direction="1" aria-label="Next month"><span aria-hidden="true"></span></button></div></div><span class="library-calendar-sr" aria-live="polite"></span><div class="library-calendar-weekdays" aria-hidden="true"></div><div class="library-calendar-viewport"></div>';
        const title=root.querySelector('.library-calendar-title'),heading=root.querySelector('h2'),live=root.querySelector('[aria-live]'),weekdays=root.querySelector('.library-calendar-weekdays'),viewport=root.querySelector('.library-calendar-viewport'),todayButton=root.querySelector('.library-calendar-today'),nav=[...root.querySelectorAll('.library-calendar-nav')];
        root.setAttribute('role','group');
        function on(node,type,fn) {node.addEventListener(type,fn);removers.push(()=>node.removeEventListener(type,fn));}
        function disabled(date) {
            const min=parse(config.minDate),max=parse(config.maxDate),matcher=config.disabledDates;
            return Boolean((min&&date<min)||(max&&date>max)||(config.blockWeekends&&[0,6].includes(date.getDay()))||(typeof matcher==='function'?matcher(new Date(date)):matcher.includes(key(date))));
        }
        function normalize(next) {
            const out={...config,...next};delete out.onChange;delete out.onMonthChange;
            for(const name of ['value','month','minDate','maxDate']) out[name]=key(parse(out[name]));
            if(out.minDate&&out.maxDate&&out.minDate>out.maxDate) throw new RangeError('minDate must precede maxDate');
            try {new Intl.DateTimeFormat(out.locale);} catch {out.locale='en-US';}
            out.disabledDates=typeof out.disabledDates==='function'?out.disabledDates:Array.isArray(out.disabledDates)?out.disabledDates.map(parse).filter(Boolean).map(key):[];
            out.width=Math.max(180,Math.min(440,Number(out.width)||328));out.duration=Math.max(100,Math.min(900,Number(out.duration)||300));
            out.showToday=Boolean(out.showToday);out.blockWeekends=Boolean(out.blockWeekends);return out;
        }
        const label=date=>new Intl.DateTimeFormat(config.locale,{month:'long',year:'numeric'}).format(date);
        function cell(pane) {return selected?ordinal(selected)-ordinal(pane.first):-1;}
        function markPane(pane,immediate=false) {
            const c=cell(pane),visible=c>=0&&c<42;
            const next=visible?[c%7,Math.floor(c/7),1,1]:[pane.to?.[0]||0,pane.to?.[1]||0,0,.7];
            if(!pane.state||immediate||media.matches||(!pane.to?.[2]&&visible)) {pane.state=[...next];pane.speed=[0,0,0,0];}
            pane.to=next;
            let tab=focused&&index(focused)===pane.id&&!disabled(focused)?key(focused):selected&&index(selected)===pane.id&&!disabled(selected)?key(selected):index(localToday)===pane.id&&!disabled(localToday)?key(localToday):'';
            if(!tab) tab=pane.buttons.find(button=>index(parse(button.dataset.date))===pane.id&&!button.disabled)?.dataset.date||'';
            const present=pane.id===target;
            pane.node.toggleAttribute('data-present',present);pane.node.inert=!present;
            if(present) pane.node.removeAttribute('aria-hidden');else pane.node.setAttribute('aria-hidden','true');
            pane.grid.tabIndex=present&&!tab?0:-1;
            for(const button of pane.buttons) {
                const date=parse(button.dataset.date),active=sameDay(date,selected),isToday=sameDay(date,localToday);
                button.classList.toggle('is-selected',active);button.classList.toggle('is-today',isToday);
                button.setAttribute('aria-selected',String(active));button.tabIndex=present&&button.dataset.date===tab?0:-1;
                if(isToday) button.setAttribute('aria-current','date');else button.removeAttribute('aria-current');
            }
        }
        function createPane(id) {
            const paneMonth=fromIndex(id),first=addDays(paneMonth,-paneMonth.getDay()),node=document.createElement('div'),disc=document.createElement('span'),grid=document.createElement('div');
            node.className='library-calendar-month';disc.className='library-calendar-highlight';disc.innerHTML='<span></span>';disc.setAttribute('aria-hidden','true');
            grid.className='library-calendar-grid';grid.setAttribute('role','grid');grid.setAttribute('aria-label',label(paneMonth));const buttons=[];
            for(let row=0;row<6;row++) {
                const week=document.createElement('div');week.className='library-calendar-week';week.setAttribute('role','row');
                for(let col=0;col<7;col++) {
                    const date=addDays(first,row*7+col),button=document.createElement('button'),number=document.createElement('span');
                    button.type='button';button.className='library-calendar-day';button.setAttribute('role','gridcell');button.dataset.date=key(date);button.setAttribute('aria-label',new Intl.DateTimeFormat(config.locale,{dateStyle:'full'}).format(date));button.disabled=disabled(date);button.classList.toggle('is-outside',index(date)!==id);
                    number.className='library-calendar-number';number.textContent=date.getDate();button.append(number);week.append(button);buttons.push(button);
                }grid.append(week);
            }
            node.append(disc,grid);viewport.append(node);const pane={id,first,node,disc,grid,buttons};panes.set(id,pane);markPane(pane,true);return pane;
        }
        function ensurePanes() {
            const ids=new Set([Math.floor(position+.001),Math.ceil(position-.001),target]);
            for(const id of ids) if(!panes.has(id)) createPane(id);
            for(const [id,pane] of panes) if(!ids.has(id)) {pane.node.remove();panes.delete(id);}
        }
        function paint() {
            ensurePanes();
            for(const pane of panes.values()) {
                const offset=pane.id-position;pane.node.style.transform=`translateX(calc(${offset*100}% + ${offset*16}px))`;pane.node.style.opacity=1-Math.min(1,Math.abs(offset))*.6;
                const [col,row,opacity,scale]=pane.state;pane.disc.style.transform=`translate(calc(${col} * (100% + 4px)), calc(${row} * (100% + 4px))) scale(${scale})`;pane.disc.style.opacity=opacity;
            }
        }
        function stop() {cancelAnimationFrame(frame);frame=0;last=0;root.dataset.moving='false';}
        function settle() {
            if(dead) return;stop();position=target;velocity=0;
            for(const pane of panes.values()) {pane.state=[...pane.to];pane.speed=[0,0,0,0];}
            titleAnimations.forEach(a=>a.cancel());titleAnimations=[];title.replaceChildren(Object.assign(document.createElement('span'),{textContent:label(month)}));paint();
        }
        function spring(value,speed,destination,dt,seconds) {
            const w=2*Math.PI/(seconds*1.2),delta=value-destination,c=speed+w*delta,decay=Math.exp(-w*dt);
            return [destination+(delta+c*dt)*decay,(speed-w*c*dt)*decay];
        }
        function tick(time) {
            if(dead) return;const dt=Math.min(.064,(time-(last||time-16.667))/1000);last=time;let moving=false;
            [position,velocity]=spring(position,velocity,target,dt,config.duration/1000);
            if(Math.abs(position-target)>.00002||Math.abs(velocity)>.0002) moving=true;
            ensurePanes();
            for(const pane of panes.values()) pane.state.forEach((value,i)=>{
                [pane.state[i],pane.speed[i]]=spring(value,pane.speed[i],pane.to[i],dt,i===3?.2:i===2?.15:config.duration/1000);
                if(Math.abs(pane.state[i]-pane.to[i])>.0001||Math.abs(pane.speed[i])>.001) moving=true;
            });
            paint();if(moving) frame=requestAnimationFrame(tick);else settle();
        }
        function animate() {if(media.matches) {settle();return;}root.dataset.moving='true';if(!frame) frame=requestAnimationFrame(tick);}
        function renderTitle(previous,immediate) {
            const text=label(month);heading.setAttribute('aria-label',text);root.setAttribute('aria-label',text);titleAnimations.forEach(a=>a.cancel());titleAnimations=[];
            const old=Object.assign(document.createElement('span'),{textContent:previous}),next=Object.assign(document.createElement('span'),{textContent:text});
            title.replaceChildren(next);
            if(!immediate&&!media.matches&&previous&&previous!==text) {
                const direction=Math.sign(target-position)||1;old.setAttribute('aria-hidden','true');title.append(old);
                titleAnimations=[old.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:`translateX(${-direction*12}px)`}],{duration:150,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'}),next.animate([{opacity:0,transform:`translateX(${direction*12}px)`},{opacity:1,transform:'translateX(0)'}],{duration:200,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'})];
                titleAnimations[0].finished.then(()=>old.remove()).catch(()=>{});
            }
        }
        function update(next={},immediate=false) {
            if(dead) return;
            const previous=config,previousLabel=label(month),previousSelected=selected,wasMonth=index(month);
            config=normalize(next);if(Object.hasOwn(next,'onChange')) callback=next.onChange;if(Object.hasOwn(next,'onMonthChange')) monthCallback=next.onMonthChange;
            selected=parse(config.value);
            if(config.month&&(controlled||Object.hasOwn(next,'month'))) month=addMonths(parse(config.month),0);
            else if(!panes.size) month=addMonths(parse(config.month)||selected||localToday,0);
            config.month=key(month);target=index(month);
            const rebuild=['locale','minDate','maxDate','disabledDates','blockWeekends'].some(name=>JSON.stringify(previous[name])!==JSON.stringify(config[name]))||typeof next.disabledDates==='function';
            if(rebuild) {for(const pane of panes.values()) pane.node.remove();panes.clear();}
            root.style.setProperty('--calendar-width',config.width+'px');root.dataset.value=key(selected);root.dataset.month=key(month);
            todayButton.hidden=!config.showToday;todayButton.textContent=config.locale.startsWith('zh')?'今天':'Today';todayButton.setAttribute('aria-label','Today, '+new Intl.DateTimeFormat(config.locale,{dateStyle:'full'}).format(localToday));todayButton.setAttribute('aria-disabled',String(index(month)===index(localToday)&&(disabled(localToday)||sameDay(selected,localToday))));
            const min=parse(config.minDate),max=parse(config.maxDate);
            nav[0].setAttribute('aria-disabled',String(Boolean(min&&target<=index(min))));nav[1].setAttribute('aria-disabled',String(Boolean(max&&target>=index(max))));
            weekdays.replaceChildren(...Array.from({length:7},(_,i)=>Object.assign(document.createElement('span'),{textContent:new Intl.DateTimeFormat(config.locale,{weekday:'short'}).format(new Date(2024,0,7+i)).slice(0,2)})));
            if(immediate||media.matches) position=target;else if(Math.abs(target-position)>2) {position=target-Math.sign(target-position);velocity=0;}
            ensurePanes();for(const pane of panes.values()) markPane(pane,immediate||rebuild);
            if(previousSelected&&selected&&!sameDay(previousSelected,selected)) {
                const days=ordinal(selected)-ordinal(previousSelected),columns=selected.getDay()-previousSelected.getDay(),distance=Math.hypot(columns,(days-columns)/7);
                for(const pane of panes.values()) for(const button of pane.buttons) {
                    const k=button.dataset.date;button.style.setProperty('--calendar-number-delay',!media.matches&&distance?(k===key(selected)?Math.min(260,95+85*Math.log(distance)):k===key(previousSelected)?Math.max(20,130/distance):0)+'ms':'0ms');
                }
            }
            renderTitle(previousLabel,immediate);if(wasMonth!==target) live.textContent=label(month);
            if(immediate||rebuild) settle();else animate();paint();
        }
        function changeMonth(date) {
            if(dead) return;const normalized=addMonths(date,0);
            if(!controlled) update({month:normalized});
            monthCallback?.(new Date(normalized));root.dispatchEvent(new CustomEvent('calendar:monthchange',{bubbles:true,detail:{month:new Date(normalized)}}));
        }
        function select(date) {date=parse(date);if(dead||!date||disabled(date)) return;callback?.(new Date(date));root.dispatchEvent(new CustomEvent('calendar:change',{bubbles:true,detail:{value:new Date(date)}}));}
        function dayButton(event) {const button=event.target.closest('.library-calendar-day');return button&&button.closest('[data-present]')?button:null;}
        on(root,'click',event=>{
            if(!event.isTrusted) return;const day=dayButton(event);if(day) {if(!day.disabled) select(day.dataset.date);return;}
            const button=event.target.closest('button');if(!button||button.getAttribute('aria-disabled')==='true') return;
            if(button===todayButton) {focused=localToday;changeMonth(localToday);if(!disabled(localToday)) select(localToday);}
            else if(nav.includes(button)) changeMonth(addMonths(month,Number(button.dataset.direction)));
        });
        on(root,'focusin',event=>{const day=dayButton(event);if(day) {focused=parse(day.dataset.date);for(const pane of panes.values()) markPane(pane);}});
        on(root,'keydown',event=>{
            const day=dayButton(event);if(!event.isTrusted||!day) return;const date=parse(day.dataset.date);
            if(['Enter',' '].includes(event.key)) {event.preventDefault();select(date);return;}
            const shift=n=>new Date(date.getFullYear(),date.getMonth()+n,Math.min(date.getDate(),new Date(date.getFullYear(),date.getMonth()+n+1,0).getDate()));
            const moves={ArrowLeft:[addDays(date,-1),-1],ArrowRight:[addDays(date,1),1],ArrowUp:[addDays(date,-7),-1],ArrowDown:[addDays(date,7),1],Home:[addDays(date,-date.getDay()),1],End:[addDays(date,6-date.getDay()),-1],PageUp:[shift(event.shiftKey?-12:-1),-1],PageDown:[shift(event.shiftKey?12:1),1]};
            if(!moves[event.key]) return;event.preventDefault();let [next,step]=moves[event.key];const min=parse(config.minDate),max=parse(config.maxDate);if(min&&next<min) next=min;if(max&&next>max) next=max;
            for(let tries=0;tries<366&&disabled(next);tries++) {next=addDays(next,step);if((min&&next<min)||(max&&next>max)) return;}
            if(disabled(next)) return;focused=next;if(index(next)!==index(month)) changeMonth(next);
            for(const pane of panes.values()) markPane(pane);viewport.querySelector(`[data-present] [data-date="${key(next)}"]`)?.focus({preventScroll:true});
        });
        on(window,'blur',settle);on(root,'pointercancel',settle);on(media,'change',settle);on(document,'visibilitychange',()=>{if(document.hidden) settle();else refreshToday();});
        function refreshToday() {if(dead) return;const next=startOfDay(new Date());if(!sameDay(next,localToday)) {localToday=next;update({},true);}}
        function schedule() {const now=new Date(),midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);timer=setTimeout(()=>{refreshToday();schedule();},+midnight-+now+1000);}
        on(window,'focus',refreshToday);schedule();
        const observer=new ResizeObserver(()=>{if(!dead) paint();});observer.observe(root);
        const api={update,select,changeMonth,settle,
            reset() {if(dead) return;focused=null;month=addMonths(parse(resetConfig.month),0);update(resetConfig,true);},
            getConfig() {return {...config,disabledDates:Array.isArray(config.disabledDates)?[...config.disabledDates]:config.disabledDates};},
            inspect() {return {value:config.value,month:config.month,position,target,moving:!!frame,panes:[...panes.values()].map(pane=>({month:pane.id,state:[...pane.state],target:[...pane.to]}))};},
            destroy() {if(dead) return;settle();dead=true;clearTimeout(timer);observer.disconnect();removers.splice(0).forEach(remove=>remove());root.querySelectorAll('button').forEach(button=>button.disabled=true);if(root.libraryComponent===api) delete root.libraryComponent;}
        };
        update({...defaults,...initial,month:controlled?initial.month:key(addMonths(parse(initial.value)||parse(defaults.value)||localToday,0))},true);resetConfig=api.getConfig();root.libraryComponent=api;return api;
    }
    window.LibraryCalendar={mount,defaults,startOfDay,addDays,addMonths,sameDay,dateKey:key};
})();
