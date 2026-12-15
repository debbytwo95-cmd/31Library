/* Adapted from the supplied uibrik Pagination: fixed slots, directional digit rolls and a no-bounce spring. */
(() => {
    'use strict';
    const defaults = Object.freeze({total:24,defaultPage:6,siblings:1,boundaries:1,jump:true,size:'md',duration:.35,width:520,label:'Pagination',chevronIcon:'',dotsIcon:''});
    const sizes = {sm:{h:32,text:13,radius:8,icon:16},md:{h:36,text:14,radius:10,icon:17},lg:{h:40,text:15,radius:11,icon:18}};
    const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
    const range = (a,b) => Array.from({length:Math.max(0,b-a+1)},(_,i) => a+i);
    function slotsFor(page,total,siblings,boundaries) {
        const run=siblings*2+1;
        if(run+1+boundaries>=total) return range(1,total);
        const start=Math.max(1,page-siblings);
        if(start+run-1<total-boundaries) return [...range(start,start+run-1),'end-gap',...range(total-boundaries+1,total)];
        return [...range(1,boundaries),'start-gap',...range(total-run+1,total)];
    }
    function mount(root,options={}) {
        root.libraryComponent?.destroy();
        let config={...defaults}, current=1, controlled=false, editing=null, dir=1, dead=false, frame=0, last=0, values=[], target=[], velocity=[], slots=[], nodes=[];
        const cleanups=[], animations=new Map(), media=matchMedia('(prefers-reduced-motion: reduce)');
        const originalStyle=root.getAttribute('style'), originalLabel=root.getAttribute('aria-label');
        root.classList.add('library-pagination');
        root.innerHTML='<nav class="lp-nav"><div class="lp-bar"><button type="button" class="lp-button lp-arrow lp-prev" aria-label="Previous page"></button><div class="lp-compact" aria-hidden="true"><span class="lp-rolling"></span><span class="lp-total"></span></div><div class="lp-row"><span class="lp-pill" aria-hidden="true"></span></div><button type="button" class="lp-button lp-arrow lp-next" aria-label="Next page"></button></div><span class="lp-sr" aria-live="polite" aria-atomic="true"></span></nav>';
        const nav=root.querySelector('nav'), row=root.querySelector('.lp-row'), pill=root.querySelector('.lp-pill'), prev=root.querySelector('.lp-prev'), next=root.querySelector('.lp-next'), compact=root.querySelector('.lp-compact .lp-rolling'), totalText=root.querySelector('.lp-total'), live=root.querySelector('.lp-sr');
        const on=(node,type,fn) => {node.addEventListener(type,fn);cleanups.push(() => node.removeEventListener(type,fn));};
        function normalize(patch) {
            const result={...config,...patch};
            for(const [key,min,max] of [['total',1,9999],['defaultPage',1,9999],['siblings',0,4],['boundaries',1,3],['duration',.15,1.2],['width',180,1000]]) {
                const n=Number(result[key]);result[key]=Number.isFinite(n)?clamp(n,min,max):defaults[key];
                if(!['duration','width'].includes(key)) result[key]=Math.floor(result[key]);
            }
            if(!sizes[result.size])result.size='md';
            result.jump=Boolean(result.jump); result.label=String(result.label||'Pagination');
            if(result.page!==undefined) result.page=clamp(Math.round(Number(result.page)||1),1,result.total);
            return result;
        }
        function flag() { root.dataset.moving=String(Boolean(frame||animations.size)); }
        function cancelAnimation(element) {const a=animations.get(element);if(a){a.cancel();animations.delete(element);}}
        function animate(element,frames,duration,finish) {
            cancelAnimation(element);
            if(media.matches||dead){finish?.();return;}
            const a=element.animate(frames,{duration,fill:'both'});animations.set(element,a);flag();
            a.onfinish=() => {if(animations.get(element)!==a)return;animations.delete(element);finish?.();a.cancel();flag();};
        }
        function springFrames(from,to,opacityFrom,opacityTo) {
            return Array.from({length:41},(_,i) => {
                const t=i/40, p=(1-(1+8*t)*Math.exp(-8*t))/(1-9*Math.exp(-8));
                return {transform:'translateY('+(from+(to-from)*p)+'%)',opacity:opacityFrom+(opacityTo-opacityFrom)*p,offset:t};
            });
        }
        function rolling(element,value,instant) {
            const digits=String(value).split(''), old=[...element.children];
            while(element.children.length>digits.length) {const n=element.firstElementChild;n.querySelectorAll('*').forEach(cancelAnimation);n.remove();}
            while(element.children.length<digits.length) {const place=document.createElement('span');place.className='lp-place';element.prepend(place);}
            [...element.children].forEach((place,i) => {
                const digit=digits[i]; if(place.dataset.digit===digit) return;
                place.querySelectorAll('*').forEach(cancelAnimation);
                const before=place.dataset.digit;place.replaceChildren();place.dataset.digit=digit;
                const incoming=document.createElement('span');incoming.className='lp-digit';incoming.textContent=digit;place.append(incoming);
                if(instant||before===undefined||!old.length||media.matches)return;
                const outgoing=document.createElement('span');outgoing.className='lp-digit lp-old';outgoing.textContent=before;place.append(outgoing);
                animate(outgoing,springFrames(0,-dir*100,1,0),config.duration*1000,() => outgoing.remove());
                animate(incoming,springFrames(dir*100,0,0,1),config.duration*1000);
            });
        }
        function stop() {if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
        function paint() {
            const s=sizes[config.size];
            pill.style.cssText=`height:${s.h}px;border-radius:${s.radius}px;transform:translateX(${values[0]||0}px);width:${values[1]||s.h}px`;
            nodes.forEach((node,i) => {if(typeof slots[i]!=='number')node.style.width=(values[2]||s.h)+'px';});
        }
        function settle() {
            stop(); values=[...target];velocity=target.map(() => 0);paint();
            for(const [element,a] of animations){a.finish();if(element.classList.contains('lp-old'))element.remove();a.cancel();}
            animations.clear();flag();
        }
        function tick(time) {
            if(dead)return;const dt=last?Math.min((time-last)/1000,.04):1/60;last=time;
            const omega=8/config.duration, decay=Math.exp(-omega*dt);
            let moving=false;
            target.forEach((goal,i) => {
                const displacement=values[i]-goal, b=velocity[i]+omega*displacement;
                values[i]=goal+(displacement+b*dt)*decay;velocity[i]=(velocity[i]-omega*b*dt)*decay;
                if(Math.abs(values[i]-goal)>.015||Math.abs(velocity[i])>.04)moving=true;
            });
            paint();
            if(moving){frame=requestAnimationFrame(tick);flag();}else{stop();values=[...target];velocity=target.map(() => 0);paint();flag();}
        }
        function move(instant) {if(instant||media.matches||values.length!==target.length){settle();return;}if(!frame){last=0;frame=requestAnimationFrame(tick);}flag();}
        function geometry(instant) {
            const s=sizes[config.size], width=Math.max(s.h,Math.ceil(String(config.total).length*s.text*.64+12));
            let x=0,activeX=0,activeWidth=width;const gapWidth=editing?s.h*1.75:s.h;
            slots.forEach(slot => {const w=typeof slot==='number'?width:gapWidth;if(slot===current){activeX=x;activeWidth=w;}x+=w+4;});
            target=[activeX,activeWidth,gapWidth];
            // A page-to-gap replacement must reserve its width in this layout pass,
            // before the next animation frame, or the bar briefly loses one slot.
            if(values.length===target.length)paint();
            move(instant);
        }
        function responsive() {
            const s=sizes[config.size], width=Math.max(s.h,Math.ceil(String(config.total).length*s.text*.64+12));
            const required=slots.reduce((sum,slot) => sum+(typeof slot==='number'?width:s.h)+4,0)+2*s.h+4;
            const compactMode=root.getBoundingClientRect().width<Math.max(352,required);
            root.dataset.compact=String(compactMode);
            return compactMode;
        }
        function arrow(button) {
            button.replaceChildren();if(!config.chevronIcon)return;
            const img=document.createElement('img');img.src=config.chevronIcon;img.alt='';img.setAttribute('aria-hidden','true');button.append(img);
        }
        function dots(button) {
            if(!config.dotsIcon){button.replaceChildren();return;}
            let icon=button.firstElementChild;
            if(!icon){icon=document.createElement('span');icon.className='lp-dots';icon.setAttribute('aria-hidden','true');button.append(icon);}
            icon.style.maskImage='url('+JSON.stringify(config.dotsIcon)+')';
        }
        function closeEdit(submit,restore=true) {
            if(editing===null)return;
            const field=row.querySelector('input'), number=field?.value?Number(field.value):NaN;
            editing=null;
            if(submit&&Number.isFinite(number))go(number);
            render(false);
            if(restore)(nodes[slots.indexOf(current)]||next).focus({preventScroll:true});
        }
        function openEdit(slot) {
            if(!config.jump)return;editing=slot;render(false);
            const field=row.querySelector('input');field?.focus({preventScroll:true});
        }
        function render(instant=false) {
            const s=sizes[config.size], width=Math.max(s.h,Math.ceil(String(config.total).length*s.text*.64+12));
            root.style.width=config.width+'px';root.style.fontSize=s.text+'px';root.style.setProperty('--lp-icon',s.icon+'px');nav.setAttribute('aria-label',config.label);
            const nextSlots=slotsFor(current,config.total,config.siblings,config.boundaries);
            const oldFocus=document.activeElement, focusWithin=row.contains(oldFocus);
            while(nodes.length>nextSlots.length){const n=nodes.pop();n.querySelectorAll('*').forEach(cancelAnimation);n.remove();}
            nextSlots.forEach((slot,i) => {
                const kind=typeof slot==='number'?'page':editing===slot?'input':'gap';
                let node=nodes[i];
                if(!node||node.dataset.kind!==kind){
                    const replacement=document.createElement(kind==='page'?'button':'div');replacement.dataset.kind=kind;replacement.dataset.index=i;
                    if(node){node.querySelectorAll('*').forEach(cancelAnimation);node.replaceWith(replacement);}else row.append(replacement);
                    nodes[i]=node=replacement;
                    if(kind==='page'){node.type='button';node.className='lp-button lp-page';node.innerHTML='<span class="lp-rolling" aria-hidden="true"></span>';}
                    else {node.className='lp-gap';node.innerHTML=kind==='input'?'<input class="lp-input" inputmode="numeric" autocomplete="off" placeholder="#">':'<button type="button" class="lp-button lp-gap-button"></button>';}
                    if(!instant&&kind!=='page')animate(node.firstElementChild,[{opacity:0},{opacity:1}],150);
                }
                node.dataset.slot=String(slot);node.style.height=s.h+'px';node.style.borderRadius=s.radius+'px';
                if(kind==='page'){
                    node.style.width=width+'px';node.setAttribute('aria-label','Page '+slot);
                    if(slot===current)node.setAttribute('aria-current','page');else node.removeAttribute('aria-current');
                    rolling(node.firstElementChild,slot,instant);
                } else {
                    const child=node.firstElementChild;child.style.borderRadius=s.radius+'px';
                    child.setAttribute('aria-label',kind==='input'?'Go to page, 1 to '+config.total:'Jump to a page');
                    if(kind==='gap'){child.disabled=!config.jump;dots(child);}
                }
            });
            slots=nextSlots;prev.disabled=current<=1;next.disabled=current>=config.total;
            [prev,next].forEach(button => {button.style.width=s.h+'px';button.style.height=s.h+'px';button.style.borderRadius=s.radius+'px';});
            rolling(compact,current,instant);totalText.textContent='/ '+config.total;live.textContent='Page '+current+' of '+config.total;
            root.dataset.page=current;root.dataset.editing=String(editing!==null);responsive();geometry(instant);
            if(focusWithin&&!oldFocus.isConnected&&!editing)(nodes[slots.indexOf(current)]||next).focus({preventScroll:true});
        }
        function go(value) {
            if(dead)return;
            const to=clamp(Math.round(Number(value)||1),1,config.total);if(to===current)return;
            dir=to>current?1:-1;
            if(!controlled){current=to;render();}
            config.onPageChange?.(to);root.dispatchEvent(new CustomEvent('pagination:change',{detail:{page:to}}));
        }
        on(prev,'click',() => go(current-1));on(next,'click',() => go(current+1));
        on(row,'click',event => {const node=event.target.closest('[data-slot]');if(!node)return;const slot=slots[Number(node.dataset.index)];if(typeof slot==='number')go(slot);else if(event.target.closest('button'))openEdit(slot);});
        on(row,'input',event => {if(event.target.matches('.lp-input'))event.target.value=event.target.value.replace(/\D/g,'').slice(0,String(config.total).length);});
        on(row,'keydown',event => {if(!event.target.matches('.lp-input'))return;if(event.key==='Enter'||event.key==='Escape'){event.preventDefault();closeEdit(event.key==='Enter');}});
        on(row,'focusout',event => {if(event.target.matches('.lp-input')&&editing!==null)closeEdit(true,false);});
        const cancel=() => {closeEdit(false,false);settle();};
        on(root,'pointercancel',cancel);on(window,'blur',cancel);on(window,'pagehide',cancel);
        on(document,'visibilitychange',() => {if(document.hidden)cancel();});
        on(media,'change',settle);
        const observer=new ResizeObserver(() => {
            const before=root.dataset.compact, compactMode=responsive();
            if(before!==String(compactMode)){closeEdit(false,false);settle();}
        });observer.observe(root);
        const api={
            update(patch={}) {
                if(dead)return;const before=current;config=normalize(patch);controlled=config.page!==undefined;
                current=clamp(controlled?config.page:current,1,config.total);dir=current>=before?1:-1;editing=null;arrow(prev);arrow(next);render(before===current);return api;
            },
            getConfig:() => ({...config}),
            inspect:() => ({page:current,slots:[...slots],direction:dir,editing,compact:root.dataset.compact==='true',moving:root.dataset.moving==='true',pill:[...values],target:[...target],animations:animations.size,controlled}),
            go,
            reset() {if(dead)return;editing=null;current=clamp(config.page??config.defaultPage,1,config.total);render(true);},
            destroy() {if(dead)return;dead=true;stop();animations.forEach(a => a.cancel());animations.clear();observer.disconnect();cleanups.forEach(fn => fn());root.replaceChildren();if(originalStyle===null)root.removeAttribute('style');else root.setAttribute('style',originalStyle);if(originalLabel===null)root.removeAttribute('aria-label');else root.setAttribute('aria-label',originalLabel);['moving','page','editing','compact'].forEach(key => delete root.dataset[key]);delete root.libraryComponent;}
        };
        config=normalize(options);current=clamp(config.page??config.defaultPage,1,config.total);controlled=config.page!==undefined;
        arrow(prev);arrow(next);render(true);root.libraryComponent=api;return api;
    }
    window.LibraryPagination={defaults,mount,slotsFor};
})();
