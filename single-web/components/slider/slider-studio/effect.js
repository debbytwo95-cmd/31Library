/* Arc UI Slider adapted to an isolated DOM runtime. No framework or animation dependency. */
(() => {
    'use strict';
    const defaults={label:'Budget',value:[2000,8000],min:0,max:10000,step:500,largeStep:1000,minStepsBetweenThumbs:1,prefix:'$',suffix:'',marks:false,showValue:true,disabled:false,name:'',width:420,thumbSize:22,trackSize:6,duration:200,accent:'#18181c',darkAccent:'#ffffff'};
    const clamp=(v,a,b) => Math.min(b,Math.max(a,v));
    const decimals=n => {const [base,exponent='0']=String(n).toLowerCase().split('e');return Math.max(0,(base.split('.')[1]?.length || 0)-Number(exponent));};
    const copy=value => Array.isArray(value)?[...value]:value;
    const node=(tag,cls,text) => {const n=document.createElement(tag);if(cls) n.className='library-slider-'+cls;if(text!==undefined) n.textContent=text;return n;};
    function normalize(input) {
        const c={...defaults,...input};
        for(const key of ['min','max','step','largeStep','minStepsBetweenThumbs','width','thumbSize','trackSize','duration']) if(!Number.isFinite(Number(c[key]))) c[key]=defaults[key];else c[key]=Number(c[key]);
        if(c.max<=c.min) c.max=c.min+1;
        c.step=clamp(c.step,1e-6,c.max-c.min);c.width=clamp(c.width,160,1000);c.thumbSize=clamp(c.thumbSize,16,36);c.trackSize=clamp(c.trackSize,2,12);c.duration=clamp(c.duration,100,1000);
        c.minStepsBetweenThumbs=clamp(Math.floor(c.minStepsBetweenThumbs),0,Math.floor((c.max-c.min)/c.step));
        const precision=Math.min(10,Math.max(decimals(c.step),decimals(c.min),decimals(c.max)));
        const snap=v => Number((Number(v)>=c.max?c.max:clamp(c.min+Math.round((Number(v)-c.min)/c.step)*c.step,c.min,c.max)).toFixed(precision));
        const values=(Array.isArray(c.value)?c.value.slice(0,2):[c.value]).map((v,i) => snap(Number.isFinite(Number(v))?v:i?c.max:c.min));
        if(Array.isArray(c.value)) {
            if(values.length<2) values.push(c.max);
            values.sort((a,b) => a-b);
            const gap=c.minStepsBetweenThumbs*c.step;
            const upperLow=Number((c.min+Math.floor((c.max-gap-c.min)/c.step+1e-9)*c.step).toFixed(precision));
            values[0]=Math.min(values[0],upperLow);values[1]=Math.max(values[1],Number((values[0]+gap).toFixed(precision)));
        }
        c.value=Array.isArray(c.value)?values:values[0];
        return c;
    }
    function mount(root,input={}) {
        root.libraryComponent?.destroy();
        let config=normalize(input),initial={...config,value:copy(config.value)},values=[],thumbs=[],readouts=[],hidden=[],markNodes=[],drag=null,keyFocus=-1,linger=-1,lastActive=0,quiet=false,dead=false,frame=0,lastTime=0,timer=0;
        const media=matchMedia('(prefers-reduced-motion: reduce)'),channels=new Set(),listeners=[];
        root.classList.add('library-slider');
        const header=node('div','header'),label=node('span','label'),readout=node('span','readout'),control=node('div','control'),track=node('div','track'),fill=node('div','fill'),layers=node('div','thumbs'),marks=node('div','marks');
        header.append(label,readout);readout.setAttribute('aria-hidden','true');track.append(fill);control.append(track,layers);marks.setAttribute('aria-hidden','true');root.replaceChildren(header,control,marks);
        const on=(target,type,fn,options) => {target.addEventListener(type,fn,options);listeners.push(() => target.removeEventListener(type,fn,options));};
        const range=() => values.length===2;
        const pct=v => (v-config.min)/(config.max-config.min)*100;
        const at=p => config.min+p/100*(config.max-config.min);
        const precision=() => Math.min(10,Math.max(decimals(config.step),decimals(config.min),decimals(config.max)));
        const snap=v => Number((v>=config.max?config.max:config.min+Math.round((v-config.min)/config.step)*config.step).toFixed(precision()));
        const low=i => i===1?values[0]+config.minStepsBetweenThumbs*config.step:config.min;
        const high=i => i===0 && range()?values[1]-config.minStepsBetweenThumbs*config.step:config.max;
        const settleValue=(i,v) => Number(clamp(snap(clamp(v,config.min,config.max)),low(i),high(i)).toFixed(precision()));
        const format=v => typeof config.format==='function'?String(config.format(v)):String(config.prefix)+v.toLocaleString('en-US',{maximumFractionDigits:precision(),minimumFractionDigits:precision()})+String(config.suffix);
        const value=() => range()?[...values]:values[0];
        const channel=(x,duration=config.duration) => ({x,t:x,v:0,duration});
        function wake() {if(!frame && !dead) {lastTime=performance.now();frame=requestAnimationFrame(tick);root.dataset.moving='true';}}
        function target(ch,to,velocity) {ch.t=to;if(velocity!==undefined) ch.v=velocity;if(media.matches) {ch.x=to;ch.v=0;}else if(Math.abs(ch.x-to)>.00001 || Math.abs(ch.v)>.00001) wake();}
        function jump(ch,to) {ch.x=ch.t=to;ch.v=0;}
        function integrate(ch,dt) {
            const w=2*Math.PI/(ch.duration/1000*1.2),y=ch.x-ch.t,b=ch.v+w*y,e=Math.exp(-w*dt);
            ch.x=ch.t+(y+b*dt)*e;ch.v=(ch.v-w*b*dt)*e;
            if(Math.abs(ch.x-ch.t)<.002 && Math.abs(ch.v)<.02) jump(ch,ch.t);
            return ch.x!==ch.t || ch.v!==0;
        }
        function tick(time) {
            frame=0;if(dead) return;
            const dt=Math.min(.064,Math.max(.001,(time-lastTime)/1000));lastTime=time;let moving=false;
            for(const ch of channels) moving=integrate(ch,dt)||moving;
            paint();
            if(moving) frame=requestAnimationFrame(tick);else root.dataset.moving='false';
        }
        // Columns are keyed by decimal place. Wheel targets wrap in the direction of the value change.
        function numberView(host) {
            const slots=new Map();let previous;
            function update(v,immediate=false) {
                const text=format(v),chars=[...text],first=chars.findIndex(c => /[0-9]/.test(c)),last=chars.length-1-[...chars].reverse().findIndex(c => /[0-9]/.test(c));
                let place=chars.filter(c => /[0-9]/.test(c)).length;const seen=new Set(),direction=previous===undefined || v>=previous?1:-1;
                for(let i=0;i<chars.length;i++) {
                    const char=chars[i],digit=/[0-9]/.test(char),key=digit?'d'+(--place):i<first?'p'+i+char:i>last?'s'+(chars.length-i)+char:'g'+place+char;
                    seen.add(key);let slot=slots.get(key);
                    if(!slot) {
                        const el=node('span',digit?'column':'symbol');
                        slot={el,digit:digit?Number(char):null,wheel:channel(digit?Number(char):0),reveal:channel(previous===undefined || immediate?1:0,300),remove:false};
                        if(digit) {el.append(node('span','sizer','0'));slot.glyphs=Array.from({length:10},(_,n) => node('span','glyph',n));el.append(...slot.glyphs);}else el.textContent=char;
                        channels.add(slot.wheel);channels.add(slot.reveal);slots.set(key,slot);
                    }
                    slot.remove=false;host.append(slot.el);
                    if(digit && slot.digit!==Number(char)) {
                        const delta=direction>0?(Number(char)-slot.digit+10)%10:-((slot.digit-Number(char)+10)%10);
                        slot.digit=Number(char);slot.wheel.duration=config.duration;
                        if(immediate) jump(slot.wheel,slot.digit);else target(slot.wheel,slot.wheel.t+delta);
                    }
                    if(immediate) jump(slot.reveal,1);else target(slot.reveal,1);
                }
                for(const [key,slot] of slots) if(!seen.has(key)) {slot.remove=true;if(immediate) jump(slot.reveal,0);else target(slot.reveal,0);}
                previous=v;paint();
            }
            function paint() {
                for(const [key,s] of slots) {
                    if(s.remove && s.reveal.x===0) {s.el.remove();channels.delete(s.wheel);channels.delete(s.reveal);slots.delete(key);continue;}
                    const reveal=clamp(s.reveal.x,0,1);s.el.style.maxWidth=reveal*2+'em';s.el.style.opacity=reveal;s.el.style.transform='translateY('+(1-reveal)*.3+'em) scale('+(0.6+reveal*.4)+')';
                    if(s.glyphs) s.glyphs.forEach((glyph,d) => {const offset=(((d-s.wheel.x)%10+15)%10)-5,dist=Math.abs(offset);glyph.style.transform='translateY('+offset*1.05+'em)';glyph.style.opacity=Math.max(0,1-dist**1.5*1.1);glyph.style.visibility=dist>=1?'hidden':'visible';glyph.style.filter=dist<.02 || dist>=1?'none':'blur('+(dist*3).toFixed(2)+'px)';});
                }
            }
            return {update,paint};
        }
        function bounds() {return track.getBoundingClientRect();}
        function paint() {
            if(!thumbs.length) return;
            const from=range()?clamp(thumbs[0].pos.x+thumbs[0].lag.x,0,100):0,to=clamp(thumbs.at(-1).pos.x+thumbs.at(-1).lag.x,0,100);
            fill.style.clipPath='inset(0 '+(100-to)+'% 0 '+from+'% round 999px)';
            for(let i=0;i<thumbs.length;i++) {
                const t=thumbs[i],shown=t.pos.x+t.lag.x;
                t.layer.style.transform='translateX('+(shown-100)+'%)';t.layer.style.zIndex=i===lastActive?'2':'1';t.anchor.style.setProperty('--at',shown);
                t.thumb.style.transform='scale('+t.scale.x+')';
                const lift=clamp(t.bubble.x,0,1);t.bubbleNode.style.opacity=lift;t.bubbleNode.style.transform='translateY('+((1-lift)*6)+'px) scale('+(0.6+lift*.4)+')';t.bubbleNode.style.filter=lift===1?'none':'blur('+((1-lift)*2)+'px)';
                t.number.paint();readouts[i]?.paint();
            }
        }
        function bubbles(immediate=false) {
            thumbs.forEach((t,i) => {
                const shown=drag?.index===i || keyFocus===i || linger===i;
                (immediate?jump:target)(t.bubble,shown?1:0);(immediate?jump:target)(t.scale,drag?.index===i?1.16:1);
                t.thumb.dataset.quiet=String(quiet);t.thumb.dataset.active=String(drag?.index===i);
            });paint();
        }
        function renderValues(immediate=false) {
            config.value=value();
            thumbs.forEach((t,i) => {
                t.thumb.setAttribute('aria-label',range()?(config.thumbLabels?.[i] || config.label+(i?' maximum':' minimum')):config.label);
                for(const [k,v] of Object.entries({'aria-valuemin':low(i),'aria-valuemax':high(i),'aria-valuenow':values[i],'aria-valuetext':format(values[i]),'aria-disabled':String(config.disabled)})) t.thumb.setAttribute(k,v);
                t.thumb.tabIndex=config.disabled?-1:0;
                readouts[i].update(values[i],immediate);t.number.update(values[i],immediate);hidden[i].value=values[i];
            });
            markNodes.forEach(({el,v}) => el.dataset.on=String(range()?v>=values[0] && v<=values[1]:v<=values[0]));
            root.dataset.value=JSON.stringify(value());paint();
        }
        function emit(type) {
            const current=value();root.dispatchEvent(new CustomEvent('slider:'+type,{bubbles:true,detail:{value:copy(current)}}));
            config[type==='change'?'onValueChange':'onValueCommit']?.(current);
        }
        function commit(i,next) {if(values[i]!==next) {values[i]=next;renderValues();emit('change');}}
        function focus(i) {quiet=true;keyFocus=-1;thumbs[i].thumb.focus({preventScroll:true});}
        function nearest(p) {if(!range()) return 0;const a=Math.abs(p-pct(values[0])),b=Math.abs(p-pct(values[1]));return a===b?(p<pct(values[0])?0:1):a<b?0:1;}
        function move(i,v,velocity) {const next=settleValue(i,v);thumbs[i].pos.duration=config.duration;target(thumbs[i].pos,pct(next),velocity);jump(thumbs[i].lag,0);commit(i,next);paint();}
        function follow(state,p,time,press=false) {
            const i=state.index,t=thumbs[i],raw=p-state.grab,edge=clamp(raw,pct(low(i)),pct(high(i))),width=bounds().width || 1,distance=(raw-edge)/100*width;
            const placed=media.matches?edge:edge+Math.sign(distance)*(1-1/(Math.abs(distance)*.55/9+1))*9/width*100;
            if(press && !media.matches) {const from=t.pos.x+t.lag.x;jump(t.pos,placed);jump(t.lag,from-placed);target(t.lag,0);}else jump(t.pos,placed);
            state.raw=raw;state.samples.push({t:time,p:placed});if(state.samples.length>6) state.samples.shift();
            commit(i,settleValue(i,at(raw)));paint();
        }
        function begin(state,i,p,press) {
            state.index=i;lastActive=i;const t=thumbs[i];state.grab=press?0:p-t.pos.x-t.lag.x;
            jump(t.pos,t.pos.x+t.lag.x);jump(t.lag,0);focus(i);clearTimeout(timer);linger=-1;
            if(press) follow(state,p,performance.now(),true);bubbles();
        }
        function pointerDown(event) {
            if(!event.isTrusted || config.disabled || event.button!==0 || !event.isPrimary || drag) return;
            const rect=bounds(),p=(event.clientX-rect.left)/(rect.width || 1)*100,grabbed=event.target.closest('[data-slider-thumb]');
            const state={pointer:event.pointerId,index:null,x:event.clientX,grab:0,raw:p,samples:[]};drag=state;
            control.setPointerCapture(event.pointerId);root.dataset.dragging='true';
            if(grabbed && range() && values[0]===values[1]) {focus(Number(grabbed.dataset.index));return;}
            begin(state,grabbed?Number(grabbed.dataset.index):nearest(p),p,!grabbed);state.samples=[{t:event.timeStamp,p:thumbs[state.index].pos.x}];
        }
        function pointerMove(event) {
            if(!drag || event.pointerId!==drag.pointer) return;
            const rect=bounds(),p=(event.clientX-rect.left)/(rect.width || 1)*100;
            if(drag.index===null) {const dx=event.clientX-drag.x;if(Math.abs(dx)<2) return;begin(drag,dx<0?0:1,p-dx/(rect.width || 1)*100,false);}
            follow(drag,p,event.timeStamp);
        }
        function end(event) {
            if(!drag || event && event.pointerId!==undefined && event.pointerId!==drag.pointer) return;
            const state=drag;drag=null;root.dataset.dragging='false';
            if(control.hasPointerCapture(state.pointer)) control.releasePointerCapture(state.pointer);
            if(state.index===null) return;
            const i=state.index,t=thumbs[i],first=state.samples[0],last=state.samples.at(-1),elapsed=last && first?(last.t-first.t)/1000:0,up=event?.type==='pointerup';
            const velocity=!media.matches && up?((elapsed>.008 && event.timeStamp-last.t<60?(last.p-first.p)/elapsed:0)+t.lag.v):0;
            const stepPct=config.step/(config.max-config.min)*100,carry=up && !media.matches && stepPct/100*bounds().width>=12?clamp(velocity*.099,-stepPct,stepPct):0;
            const from=t.pos.x+t.lag.x;jump(t.pos,from);jump(t.lag,0);move(i,at(state.raw+carry),velocity);
            if(up) {linger=i;clearTimeout(timer);timer=setTimeout(() => {linger=-1;bubbles();},700);emit('commit');}else {linger=-1;keyFocus=-1;}
            bubbles();
        }
        function keydown(event) {
            const thumb=event.target.closest('[data-slider-thumb]');if(!thumb || config.disabled || !event.isTrusted) return;
            const i=Number(thumb.dataset.index),now=values[i],large=config.largeStep>0?config.largeStep:Math.max(config.step,(config.max-config.min)/10),moves={ArrowRight:config.step,ArrowUp:config.step,ArrowLeft:-config.step,ArrowDown:-config.step,PageUp:large,PageDown:-large};
            let wanted;if(event.key==='Home') wanted=low(i);else if(event.key==='End') wanted=high(i);else if(event.key in moves) wanted=now+(event.shiftKey && event.key.startsWith('Arrow')?Math.sign(moves[event.key])*large:moves[event.key]);else return;
            event.preventDefault();keyFocus=lastActive=i;quiet=false;
            const next=settleValue(i,wanted);
            if(next===now && !media.matches) {const t=thumbs[i];t.pos.duration=300;target(t.pos,pct(now),Math.sign(wanted-now)*150/(bounds().width || 1)*100);}else if(next!==now) {thumbs[i].pos.duration=config.duration;move(i,next);emit('commit');}
            bubbles();
        }
        function settle() {
            if(dead) return;end();clearTimeout(timer);keyFocus=linger=-1;
            for(const ch of channels) jump(ch,ch.t);cancelAnimationFrame(frame);frame=0;root.dataset.moving='false';bubbles(true);paint();
        }
        function build() {
            channels.clear();readout.replaceChildren();layers.replaceChildren();marks.replaceChildren();root.querySelectorAll('input[type=hidden]').forEach(n => n.remove());
            values=Array.isArray(config.value)?[...config.value]:[config.value];thumbs=[];readouts=[];hidden=[];markNodes=[];
            label.textContent=config.label;readout.hidden=!config.showValue;root.dataset.disabled=String(config.disabled);
            root.style.width=config.width+'px';root.style.setProperty('--slider-thumb',config.thumbSize+'px');root.style.setProperty('--slider-track',config.trackSize+'px');root.style.setProperty('--slider-accent',config.accent);root.style.setProperty('--slider-dark-accent',config.darkAccent);
            values.forEach((v,i) => {
                const layer=node('div','thumb-layer'),thumb=node('div','thumb'),anchor=node('span','bubble-anchor'),bubbleNode=node('span','bubble'),numberHost=node('span','number'),readoutHost=node('span','number');
                thumb.dataset.sliderThumb='';thumb.dataset.index=i;thumb.setAttribute('role','slider');thumb.setAttribute('aria-orientation','horizontal');bubbleNode.setAttribute('aria-hidden','true');
                bubbleNode.append(numberHost);anchor.append(bubbleNode);layer.append(thumb,anchor);layers.append(layer);
                if(i) readout.append(node('span','dash','–'));readout.append(readoutHost);readouts.push(numberView(readoutHost));
                const t={layer,thumb,anchor,bubbleNode,number:numberView(numberHost),pos:channel(pct(v)),lag:channel(0),scale:channel(1),bubble:channel(0)};
                ['pos','lag','scale','bubble'].forEach(k => channels.add(t[k]));thumbs.push(t);
                const h=node('input');h.type='hidden';h.name=config.name || '';h.disabled=config.disabled || !config.name;hidden.push(h);root.append(h);
            });
            const list=Array.isArray(config.marks)?config.marks:config.marks?Array.from({length:5},(_,i) => ({value:snap(config.min+(config.max-config.min)*i/4),label:format(snap(config.min+(config.max-config.min)*i/4))})):[];
            list.forEach(item => {
                const mark=typeof item==='number'?{value:item}:item,v=mark.value;if(v<config.min || v>config.max) return;
                if(v>config.min && v<config.max) {const tick=node('span','tick');tick.style.left=pct(v)+'%';track.append(tick);fill.append(tick.cloneNode());}
                if(mark.label) {const el=node('span','mark',mark.label);el.style.left=pct(v)+'%';el.dataset.value=v;el.dataset.edge=v===config.min?'start':v===config.max?'end':'';marks.append(el);markNodes.push({el,v});}
            });
            marks.hidden=!markNodes.length;renderValues(true);bubbles(true);root.dataset.dragging=root.dataset.moving='false';
        }
        function update(patch={}) {
            if(dead) return;settle();track.querySelectorAll('.library-slider-tick').forEach(n => n.remove());
            config=normalize({...config,...patch});build();
        }
        on(control,'pointerdown',pointerDown);on(control,'pointermove',pointerMove);on(control,'pointerup',end);on(control,'pointercancel',end);on(control,'lostpointercapture',end);
        on(control,'mousedown',event => event.preventDefault());on(layers,'keydown',keydown);
        on(layers,'focusin',event => {if(!quiet && event.target.matches(':focus-visible')) {keyFocus=Number(event.target.dataset.index);bubbles();}});
        on(layers,'focusout',() => {quiet=false;keyFocus=-1;bubbles();});
        on(marks,'click',event => {if(!event.isTrusted || config.disabled) return;const mark=event.target.closest('[data-value]');if(!mark) return;const v=Number(mark.dataset.value),i=nearest(pct(v));lastActive=i;focus(i);const previous=values[i];move(i,v);if(previous!==values[i]) emit('commit');});
        on(window,'blur',settle);on(window,'pagehide',settle);on(document,'visibilitychange',() => {if(document.hidden) settle();});on(media,'change',settle);
        on(root.closest('form') || root,'reset',() => {queueMicrotask(() => update(initial));});
        const observer=new ResizeObserver(settle);observer.observe(root);
        const api={update,setValue(v) {update({value:v});},reset() {update(initial);},settle,getConfig:() => ({...config,value:value(),marks:Array.isArray(config.marks)?config.marks.map(m => typeof m==='number'?m:{...m}):config.marks}),inspect:() => ({value:value(),moving:!!frame,dragging:drag?.index ?? null,positions:thumbs.map(t => t.pos.x+t.lag.x),targets:thumbs.map(t => pct(values[Number(t.thumb.dataset.index)])),wheels:[...channels].filter(c => c.x!==c.t).length,config:{...config,value:value()}}),destroy() {if(dead) return;settle();dead=true;observer.disconnect();listeners.forEach(off => off());thumbs.forEach(t => {t.thumb.tabIndex=-1;t.thumb.setAttribute('aria-disabled','true');});hidden.forEach(n => n.disabled=true);channels.clear();if(root.libraryComponent===api) delete root.libraryComponent;}};
        root.libraryComponent=api;build();return api;
    }
    window.LibrarySlider={defaults,mount};
})();
