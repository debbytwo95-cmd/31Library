/* Donut Chart. Geometry adapted from the public Arc UI donut-chart registry.
 * Stable-key DOM runtime; physical angle springs retain velocity on interruption.
 * No automatic reveal: only real input or explicit API updates animate. */
(() => {
    'use strict';
    const TAU=Math.PI*2,OTHER='__other',NS='http://www.w3.org/2000/svg';
    const defaults={label:'Visits by source',unit:'visits',totalLabel:'Visits',size:208,thickness:24,groupBelow:.04,maxSegments:6,otherLabel:'Other',legend:true,legendAction:'toggle',emptyLabel:'No data yet',duration:500,defaultActiveKey:null,defaultHiddenKeys:[],data:[
        {key:'search',label:'Search',value:16840},{key:'direct',label:'Direct',value:8120},{key:'newsletter',label:'Newsletter',value:5260},{key:'referrals',label:'Referrals',value:6430},{key:'social',label:'Social',value:2910},{key:'podcasts',label:'Podcasts',value:640},{key:'partners',label:'Partners',value:410}
    ]};
    const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
    const share=n=>n>0&&n<.01?'<1%':Math.round(n*100)+'%';
    const n2=n=>String(Math.round(n*100)/100);
    // Parallel radial edges keep the 3px gap equal at both radii. Closing arcs
    // narrow to a wedge before fading, and a single visible arc becomes a ring.
    function sector(c,R,r,t0,t1,gap,corner) {
        const turns=t1-t0;if(turns<=1e-6)return '';
        const at=(radius,angle)=>`${n2(c+radius*Math.cos(angle))} ${n2(c+radius*Math.sin(angle))}`;
        if(turns>=1-1e-6)return `M${at(R,-Math.PI/2)}A${n2(R)} ${n2(R)} 0 1 1 ${at(R,Math.PI/2)}A${n2(R)} ${n2(R)} 0 1 1 ${at(R,-Math.PI/2)}ZM${at(r,-Math.PI/2)}A${n2(r)} ${n2(r)} 0 1 0 ${at(r,Math.PI/2)}A${n2(r)} ${n2(r)} 0 1 0 ${at(r,-Math.PI/2)}Z`;
        const p=Math.min(gap/2,((1-turns)*TAU*R)/2),a0=t0*TAU-Math.PI/2,a1=t1*TAU-Math.PI/2,s=Math.sin(Math.min((a1-a0)/2,Math.PI/2));
        if(s*R<=p+1e-6)return '';
        const side=(t,angle,sign)=>`${n2(c+t*Math.cos(angle)-sign*p*Math.sin(angle))} ${n2(c+t*Math.sin(angle)+sign*p*Math.cos(angle))}`;
        const band=(R-r)/2,ro=Math.max(0,Math.min(corner,band,s>=.9999?Infinity:(s*R-p)/(1+s)));
        const dO=Math.asin(Math.min(1,(p+ro)/(R-ro))),tO=Math.sqrt(Math.max(0,(R-ro)**2-(p+ro)**2)),bigO=a1-a0-2*dO>Math.PI?1:0;
        let d=`M${side(tO,a0,1)}`;
        if(ro>.01)d+=`A${n2(ro)} ${n2(ro)} 0 0 1 ${at(R,a0+dO)}`;
        d+=`A${n2(R)} ${n2(R)} 0 ${bigO} 1 ${at(R,a1-dO)}`;
        if(ro>.01)d+=`A${n2(ro)} ${n2(ro)} 0 0 1 ${side(tO,a1,-1)}`;
        if(s*r>p+1e-6||s>=.9999) {
            const ri=Math.max(0,Math.min(corner,band,s>=.9999?Infinity:(s*r-p)/(1-s))),dI=Math.asin(Math.min(1,(p+ri)/(r+ri))),tI=Math.sqrt(Math.max(0,(r+ri)**2-(p+ri)**2)),bigI=a1-a0-2*dI>Math.PI?1:0;
            d+=`L${side(tI,a1,-1)}`;
            if(ri>.01)d+=`A${n2(ri)} ${n2(ri)} 0 0 1 ${at(r,a1-dI)}`;
            d+=`A${n2(r)} ${n2(r)} 0 ${bigI} 0 ${at(r,a0+dI)}`;
            if(ri>.01)d+=`A${n2(ri)} ${n2(ri)} 0 0 1 ${side(tI,a0,1)}`;
        } else d+=`L${at(p/s,(a0+a1)/2)}`;
        return d+'Z';
    }
    function slicesFor(data,threshold,max,label) {
        const parts=data.filter(d=>d.value>0),total=parts.reduce((s,d)=>s+d.value,0);
        if(!total)return [];
        const ranked=[...parts].sort((a,b)=>b.value-a.value),keep=new Set(ranked.filter((d,i)=>d.value/total>=threshold&&i<max-1).map(d=>d.key));
        const rest=parts.filter(d=>!keep.has(d.key));
        return rest.length<2?parts:[...parts.filter(d=>keep.has(d.key)),{key:OTHER,label,value:rest.reduce((s,d)=>s+d.value,0),members:rest}];
    }
    function mount(root,options={}) {
        root.libraryComponent?.destroy();
        const config={...defaults,...options},events=[],states=new Set(),segments=new Map(),readouts=new Map(),palette=new Map();
        const media=matchMedia('(prefers-reduced-motion: reduce)');
        let dead=false,raf=0,last=0,initial=true,slices=[],drawn=[],total=0,preview=null,selected=config.defaultActiveKey,hidden=[...config.defaultHiddenKeys],current=null;
        const node=(tag,cls,parent,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;};
        const svgNode=(tag,parent)=>{const n=document.createElementNS(NS,tag);parent.append(n);return n;};
        const on=(target,type,fn)=>{target.addEventListener(type,fn);events.push(()=>target.removeEventListener(type,fn));};
        const spring=(value,ms=500,epsilon=.00005)=>{const s={x:value,t:value,v:0,ms,epsilon};states.add(s);return s;};
        const target=(s,v)=>{s.t=v;if(initial||media.matches){s.x=v;s.v=0;}};
        const step=(s,dt)=>{const omega=TAU/(s.ms/1000*1.2),a=s.x-s.t,b=s.v+omega*a,e=Math.exp(-omega*dt);s.x=s.t+(a+b*dt)*e;s.v=(s.v-omega*b*dt)*e;if(Math.abs(s.x-s.t)<s.epsilon&&Math.abs(s.v)<s.epsilon*2){s.x=s.t;s.v=0;}return s.x!==s.t||s.v!==0;};
        const fmt=n=>{try{return (config.formatValue|| (v=>number.format(v)))(n);}catch{return number.format(n);}};
        const chosen=()=>config.activeKey!==undefined?config.activeKey:selected;
        const hiddenList=()=>config.hiddenKeys!==undefined?config.hiddenKeys:hidden;
        const isOff=key=>hiddenList().includes(key);
        function color(item) {
            if(!palette.has(item.key))palette.set(item.key,palette.size);
            return item.color||(item.key===OTHER?'var(--dc-other)':`var(--dc-series-${palette.get(item.key)%7+1})`);
        }
        root.classList.add('library-donut-chart');
        root.replaceChildren();
        const figure=node('figure','dc-figure',root),layout=node('div','dc-layout',figure),ring=node('div','dc-ring',layout),svg=svgNode('svg',ring),track=svgNode('circle',svg),center=node('div','dc-center',ring),legend=node('ul','dc-legend',layout),summary=node('p','dc-sr',figure),live=node('p','dc-sr',figure),table=node('table','dc-sr',figure);
        center.setAttribute('aria-hidden','true');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');track.setAttribute('class','dc-track');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');
        function describe(item) {return `${item.label}, ${fmt(item.value)} ${config.unit}, ${share(isOff(item.key)?0:item.value/(total||1))}${item.members?'. Includes '+item.members.map(d=>d.label).join(', '):''}`;}
        function makeReadout(key) {
            const el=node('div','dc-readout',center),label=node('span','dc-center-label',el),value=node('span','dc-center-value',el),meta=node('span','dc-center-meta',el);
            el.dataset.key=key;
            const result={el,label,value,meta,valueState:spring(0,400,.001),shareState:spring(0,400,.00001),y:spring(0,160),opacity:spring(0,150)};
            readouts.set(key,result);return result;
        }
        function animate(){if(dead)return;if(media.matches){settle();return;}const moving=[...states].some(s=>s.x!==s.t||s.v!==0);root.dataset.moving=String(moving);if(!moving){cancelAnimationFrame(raf);raf=0;prune();return;}if(!raf){last=performance.now();raf=requestAnimationFrame(frame);}}
        function frame(time){raf=0;if(dead)return;const dt=Math.min(.064,(time-last)/1000);last=time;let moving=false;for(const s of states)moving=step(s,dt)||moving;paint();root.dataset.moving=String(moving);if(moving)raf=requestAnimationFrame(frame);else prune();}
        function settle(){cancelAnimationFrame(raf);raf=0;for(const s of states){s.x=s.t;s.v=0;}paint();prune();root.dataset.moving='false';}
        function prune(){for(const [key,s] of segments)if(!slices.some(d=>d.key===key)&&s.end.x===s.end.t&&s.start.x===s.start.t){s.path.remove();s.row.remove();for(const v of [s.start,s.end,s.lift,s.height])states.delete(v);segments.delete(key);const r=readouts.get(key);if(r){r.el.remove();for(const v of [r.valueState,r.shareState,r.y,r.opacity])states.delete(v);readouts.delete(key);}}drawn=drawn.filter(d=>segments.has(d.key));}
        function paint() {
            const c=config.size/2,outer=c-7,inner=Math.max(8,outer-config.thickness),activeIndex=current?slices.findIndex(d=>d.key===current)+1:0;
            root.dataset.current=current||'';
            for(const item of drawn) {
                const s=segments.get(item.key);if(!s)continue;
                const lift=Math.max(0,s.lift.x),R=outer+lift*2,r=inner-lift,turns=s.end.x-s.start.x;
                s.path.setAttribute('d',sector(c,R,r,s.start.x,s.end.x,3,Math.min(4,config.thickness/4)));
                const breadth=turns>=1-1e-6?Infinity:Math.sin(Math.min(turns*Math.PI,Math.PI/2))*R-Math.min(1.5,((1-turns)*TAU*R)/2);
                s.path.setAttribute('fill-opacity',n2(Math.min(1,Math.max(0,(breadth-1)/3))));
                const mid=(s.start.x+s.end.x)/2*TAU-Math.PI/2;
                s.path.setAttribute('transform',`translate(${n2(Math.cos(mid)*lift*4)} ${n2(Math.sin(mid)*lift*4)})`);
                s.row.style.height=Math.max(0,s.height.x)+'px';s.row.style.opacity=String(Math.min(1,s.height.x/40));
                s.path.toggleAttribute('data-dim',current!==null&&item.key!==current);
                s.button.toggleAttribute('data-active',item.key===current);s.button.toggleAttribute('data-pinned',item.key===chosen());
                s.button.setAttribute('aria-pressed',String(config.legendAction==='select'?chosen()===item.key:!isOff(item.key)));
                const read=readouts.get(item.key);if(read){s.value.textContent=fmt(Number.isInteger(read.valueState.t)?Math.round(read.valueState.x):read.valueState.x);s.percent.textContent=share(read.shareState.x);}
            }
            for(const [key,r] of readouts){r.el.style.transform=`translateY(${r.y.x}em)`;r.el.style.opacity=String(Math.max(0,Math.min(1,r.opacity.x)));r.value.textContent=total||key!=='__total'?fmt(Number.isInteger(r.valueState.t)?Math.round(r.valueState.x):r.valueState.x):' ';r.meta.textContent=key==='__total'?(config.unit||' '):share(r.shareState.x)+' of '+config.totalLabel.toLowerCase();}
            // A fixed center cell holds every readout; inactive labels never affect layout.
            center.dataset.index=String(activeIndex);
        }
        function refreshReadouts() {
            const activeIndex=current?slices.findIndex(d=>d.key===current)+1:0;
            [{key:'__total',label:total?config.totalLabel:config.emptyLabel,value:total},...slices].forEach((item,index)=>{
                const r=readouts.get(item.key)||makeReadout(item.key);r.label.textContent=item.label;
                target(r.valueState,item.value);target(r.shareState,total&&!isOff(item.key)?item.value/total:0);
                target(r.y,.45*Math.sign(index-activeIndex));target(r.opacity,index===activeIndex?1:0);
            });
            for(const [key,r] of readouts)if(key!=='__total'&&!slices.some(d=>d.key===key))target(r.opacity,0);
        }
        function focusState() {
            current=[preview,chosen()].find(key=>key&&slices.some(d=>d.key===key&&!isOff(key)))||null;
            for(const [key,s] of segments)target(s.lift,key===current?1:0);
            refreshReadouts();paint();animate();
        }
        function emit(name,detail){root.dispatchEvent(new CustomEvent('donut:'+name,{detail,bubbles:true}));}
        function select(key){if(config.activeKey===undefined)selected=key;config.onActiveChange?.(key);focusState();emit('active-change',key);}
        function toggle(key){const off=isOff(key);if(!off&&slices.filter(d=>!isOff(d.key)).length<=1)return;const next=off?hiddenList().filter(k=>k!==key):[...hiddenList(),key];if(config.hiddenKeys===undefined)hidden=next;config.onHiddenKeysChange?.([...next]);rebuild();live.textContent=`${slices.find(d=>d.key===key)?.label||key} ${isOff(key)?'hidden':'shown'}. ${config.totalLabel} ${fmt(total)} ${config.unit}.`;emit('hidden-change',[...next]);}
        function rowAction(key){if(config.legendAction==='select')select(chosen()===key?null:key);else toggle(key);}
        function keyboard(event,key) {
            if(!event.isTrusted)return;
            if(event.key==='Escape'){event.preventDefault();preview=null;select(null);return;}
            const index=slices.findIndex(d=>d.key===key),next={ArrowDown:index+1,ArrowRight:index+1,ArrowUp:index-1,ArrowLeft:index-1,Home:0,End:slices.length-1}[event.key];
            if(next!==undefined&&slices.length){event.preventDefault();segments.get(slices[(next+slices.length)%slices.length].key)?.button.focus();}
        }
        function rebuild() {
            config.size=Math.max(120,Math.min(480,Number(config.size)||208));config.thickness=Math.max(6,Math.min(config.size/2-20,Number(config.thickness)||24));config.duration=Math.max(150,Math.min(1500,Number(config.duration)||500));
            config.data=(Array.isArray(config.data)?config.data:[]).filter((d,i,a)=>d&&typeof d.key==='string'&&d.key!==OTHER&&d.key!=='__total'&&Number.isFinite(d.value)&&a.findIndex(x=>x?.key===d.key)===i).map(d=>({...d,label:String(d.label||d.key)}));
            config.data.forEach(d=>{if(!palette.has(d.key))palette.set(d.key,palette.size);});
            const previous=drawn;slices=slicesFor(config.data,Math.max(0,Math.min(1,Number(config.groupBelow)||0)),Math.max(2,Math.min(12,Math.round(config.maxSegments)||6)),String(config.otherLabel));
            drawn=[...slices];previous.forEach((item,index)=>{if(drawn.some(d=>d.key===item.key))return;const prior=previous.slice(0,index).reverse().find(d=>drawn.some(n=>n.key===d.key));drawn.splice(prior?drawn.findIndex(d=>d.key===prior.key)+1:0,0,{...item,value:0});});
            total=slices.reduce((sum,d)=>sum+(isOff(d.key)?0:d.value),0);
            figure.setAttribute('aria-label',config.label);root.style.setProperty('--dc-size',config.size+'px');root.style.setProperty('--dc-inner',Math.max(8,config.size/2-7-config.thickness)*2/config.size*100+'%');
            svg.setAttribute('viewBox',`0 0 ${config.size} ${config.size}`);track.setAttribute('cx',config.size/2);track.setAttribute('cy',config.size/2);track.setAttribute('r',config.size/2-7-config.thickness/2);track.setAttribute('stroke-width',config.thickness);track.style.opacity=total?'0':'1';
            root.toggleAttribute('data-legend',!!config.legend);legend.hidden=!config.legend;legend.setAttribute('aria-label',config.label+', segments');ring.tabIndex=config.legend?-1:0;ring.setAttribute('role','group');ring.setAttribute('aria-label',config.label+'. Use arrow keys to read segments, Enter to pin, Escape to clear.');
            let at=0;
            for(const [index,item] of drawn.entries()) {
                let s=segments.get(item.key);
                if(!s){const path=svgNode('path',svg);path.setAttribute('class','dc-segment');path.dataset.key=item.key;const row=node('li','dc-item',legend),button=node('button','dc-row',row);button.type='button';button.dataset.key=item.key;
                    const dot=node('span','dc-dot',button),text=node('span','dc-row-text',button),label=node('span','dc-row-label',text),members=node('span','dc-row-members',text),value=node('span','dc-row-value',button),percent=node('span','dc-row-share',button);dot.setAttribute('aria-hidden','true');value.setAttribute('aria-hidden','true');percent.setAttribute('aria-hidden','true');
                    s={path,row,button,label,members,value,percent,start:spring(at),end:spring(at),lift:spring(0,200),height:spring(0,300,.01)};segments.set(item.key,s);
                    // Delegated listeners below survive disappearing and returning keys.
                }
                s.path.style.setProperty('--dc-slice',color(item));s.button.style.setProperty('--dc-slice',color(item));
                const exists=slices.some(d=>d.key===item.key),off=isOff(item.key),end=at+(exists&&!off?item.value/(total||1):0);
                s.start.ms=s.end.ms=config.duration;target(s.start,at);target(s.end,end);target(s.height,exists?(item.members?58:42):0);at=end;
                s.button.tabIndex=exists?0:-1;s.row.setAttribute('aria-hidden',String(!exists));s.button.setAttribute('aria-pressed',String(config.legendAction==='select'?chosen()===item.key:!off));s.button.setAttribute('aria-label',off?item.label+', hidden':describe(item));s.button.toggleAttribute('data-hidden',off);
                s.label.textContent=item.label;s.members.textContent=item.members?item.members.map(d=>d.label).join(' and '):'';s.members.hidden=!item.members;
                const read=readouts.get(item.key)||makeReadout(item.key);s.value.textContent=fmt(item.value);s.percent.textContent=share(off?0:item.value/(total||1));
                // Reorder existing nodes without replacing their animation state or focus.
                if(legend.children[index]!==s.row)legend.insertBefore(s.row,legend.children[index]||null);svg.append(s.path);read.label.textContent=item.label;
            }
            summary.textContent=total?`${config.label}. ${config.totalLabel} ${fmt(total)} ${config.unit}. ${slices.filter(d=>!isOff(d.key)).map(describe).join('. ')}.`:config.emptyLabel;
            table.replaceChildren();node('caption','',table,config.label);const head=node('tr','',node('thead','',table));['Segment','Value','Share'].forEach(t=>{const th=node('th','',head,t);th.scope='col';});const body=node('tbody','',table);
            slices.filter(d=>!isOff(d.key)).flatMap(d=>d.members?d.members.map(m=>({...m,label:m.label+' ('+config.otherLabel+')'})):[d]).forEach(d=>{const tr=node('tr','',body);node('th','',tr,d.label).scope='row';node('td','',tr,fmt(d.value));node('td','',tr,share(d.value/(total||1)));});
            focusState();if(initial){settle();initial=false;}
        }
        function hit(event){const b=svg.getBoundingClientRect();if(!b.width)return null;const x=(event.clientX-b.left)*config.size/b.width-config.size/2,y=(event.clientY-b.top)*config.size/b.width-config.size/2,r=Math.hypot(x,y);if(r<Math.max(8,config.size/2-7-config.thickness)-6||r>config.size/2)return null;const turn=((Math.atan2(y,x)+Math.PI/2)/TAU+1)%1;for(const d of drawn){const s=segments.get(d.key);if(s&&!isOff(d.key)&&slices.some(n=>n.key===d.key)&&turn>=s.start.x&&turn<s.end.x)return d.key;}return preview;}
        on(svg,'pointermove',e=>{if(e.isTrusted&&e.pointerType==='mouse'){preview=hit(e);focusState();}});
        on(svg,'pointerleave',()=>{preview=null;focusState();});
        let pressed=null;
        on(svg,'pointerdown',e=>{if(e.isTrusted)pressed={key:hit(e),x:e.clientX,y:e.clientY};});
        on(svg,'pointerup',e=>{if(e.isTrusted&&pressed&&pressed.key&&pressed.key===hit(e)&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)<12){preview=null;select(chosen()===pressed.key?null:pressed.key);}pressed=null;});
        on(legend,'pointerover',e=>{if(e.isTrusted&&e.pointerType==='mouse'){const row=e.target.closest('.dc-row');if(row){preview=isOff(row.dataset.key)?null:row.dataset.key;focusState();}}});
        on(legend,'pointerleave',()=>{preview=null;focusState();});
        on(legend,'focusin',e=>{if(e.target.matches('.dc-row:focus-visible')){preview=isOff(e.target.dataset.key)?null:e.target.dataset.key;focusState();}});
        on(legend,'focusout',e=>{if(!legend.contains(e.relatedTarget)){preview=null;focusState();}});
        on(legend,'click',e=>{const row=e.target.closest('.dc-row');if(e.isTrusted&&row)rowAction(row.dataset.key);});
        on(legend,'keydown',e=>{const row=e.target.closest('.dc-row');if(row)keyboard(e,row.dataset.key);});
        on(ring,'keydown',e=>{if(!e.isTrusted||config.legend)return;const visible=slices.filter(d=>!isOff(d.key));if(!visible.length)return;if(e.key==='Escape'){e.preventDefault();preview=null;select(null);return;}if(['Enter',' '].includes(e.key)&&current){e.preventDefault();select(chosen()===current?null:current);return;}const index=visible.findIndex(d=>d.key===current),next={ArrowDown:index+1,ArrowRight:index+1,ArrowUp:(index<0?0:index)-1,ArrowLeft:(index<0?0:index)-1,Home:0,End:visible.length-1}[e.key];if(next!==undefined){e.preventDefault();preview=visible[(next+visible.length)%visible.length].key;focusState();live.textContent=describe(visible[(next+visible.length)%visible.length]);}});
        on(ring,'blur',()=>{preview=null;focusState();});
        function cancel(){pressed=null;preview=null;focusState();settle();}
        on(root,'pointercancel',cancel);on(window,'blur',cancel);on(document,'visibilitychange',()=>{if(document.hidden)cancel();});on(media,'change',()=>{if(media.matches)settle();});
        const api={update(next){if(dead)return;Object.assign(config,next);rebuild();},getConfig(){return {...config,data:config.data.map(d=>({...d})),defaultActiveKey:chosen(),defaultHiddenKeys:[...hiddenList()]};},inspect(){return {selected:chosen(),preview,current,hidden:[...hiddenList()],total,moving:raf!==0,reduced:media.matches,slices:slices.map(d=>({...d})),arcs:[...segments].map(([key,s])=>({key,start:s.start.x,end:s.end.x,targetStart:s.start.t,targetEnd:s.end.t,velocity:s.end.v,lift:s.lift.x}))};},reset(){if(dead)return;selected=config.defaultActiveKey;hidden=[...config.defaultHiddenKeys];preview=null;pressed=null;rebuild();settle();},destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);events.splice(0).forEach(off=>off());states.clear();segments.clear();readouts.clear();root.replaceChildren();delete root.libraryComponent;delete root.dataset.moving;}};
        root.libraryComponent=api;makeReadout('__total');rebuild();return api;
    }
    window.LibraryDonutChart={defaults,mount};
})();
