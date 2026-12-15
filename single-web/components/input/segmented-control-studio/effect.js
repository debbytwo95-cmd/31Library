/* Arc UI Segmented Control: independent DOM instances with a critically damped morph spring. */
(() => {
    'use strict';
    const defaults = Object.freeze({label:'Project view',value:'Review',fullWidth:false,width:360,height:32,padding:12,radius:14,duration:300,options:Object.freeze([
        Object.freeze({value:'Review',label:'Review',accessory:''}),Object.freeze({value:'Activity',label:'Activity',accessory:''}),Object.freeze({value:'Files',label:'Files',accessory:''})
    ])});
    function mount(root, initial = {}) {
        if(typeof initial.onValueChange!=='function') throw new TypeError('Segmented Control requires onValueChange; acknowledge with update({value}).');
        root.libraryComponent?.destroy();
        const media=matchMedia('(prefers-reduced-motion: reduce)'),removers=[];
        let config={...defaults},callback=initial.onValueChange,intent=initial.onOptionIntent,buttons=[],current,target,velocity=[0,0],frame=0,last=0,dead=false,resetValue;
        root.classList.add('library-segmented-control');root.setAttribute('role','group');
        const track=document.createElement('div'),pill=document.createElement('span');
        track.className='library-segmented-track';pill.className='library-segmented-selection';pill.setAttribute('aria-hidden','true');track.append(pill);root.replaceChildren(track);
        function on(node,type,fn) {node.addEventListener(type,fn);removers.push(()=>node.removeEventListener(type,fn));}
        function normalize(next) {
            const out={...config,...next};delete out.onValueChange;delete out.onOptionIntent;
            for(const [key,min,max] of [['width',160,720],['height',28,56],['padding',8,28],['radius',4,28],['duration',100,900]]) {
                const n=Number(out[key]);out[key]=Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaults[key];
            }
            out.fullWidth=Boolean(out.fullWidth);out.label=String(out.label??defaults.label).slice(0,120);
            const seen=new Set();out.options=(Array.isArray(out.options)?out.options:defaults.options).filter(option=>{
                const value=String(option?.value??'');if(!value||seen.has(value)) return false;seen.add(value);return true;
            }).slice(0,5).map(option=>({value:String(option.value),label:String(option.label??option.value).slice(0,120),accessory:String(option.accessory??'').slice(0,40)}));
            if(out.options.length<2) out.options=defaults.options.map(option=>({...option}));
            return out;
        }
        function paint() {pill.style.transform=`translateX(${current[0]}px)`;pill.style.width=Math.max(0,current[1])+'px';}
        function stop() {cancelAnimationFrame(frame);frame=0;last=0;root.dataset.moving='false';}
        function settle() {if(dead||!target) return;stop();current=[...target];velocity=[0,0];paint();}
        function tick(time) {
            if(dead) return;
            const dt=Math.min((time-(last||time-16.667))/1000,.064),frequency=2*Math.PI/(config.duration/1000*1.2);last=time;
            let moving=false;
            current.forEach((position,i)=>{
                const delta=position-target[i],c=velocity[i]+frequency*delta,decay=Math.exp(-frequency*dt);
                current[i]=target[i]+(delta+c*dt)*decay;velocity[i]=(velocity[i]-frequency*c*dt)*decay;
                if(Math.abs(current[i]-target[i])>.001||Math.abs(velocity[i])>.01) moving=true;
            });
            paint();if(moving) frame=requestAnimationFrame(tick);else settle();
        }
        function edges() {
            track.toggleAttribute('data-fade-start',track.scrollLeft>1);
            track.toggleAttribute('data-fade-end',track.scrollWidth-track.clientWidth-track.scrollLeft>1);
        }
        function selected() {return buttons[config.options.findIndex(option=>option.value===config.value)];}
        function reveal(immediate=false) {
            const button=selected();if(!button) return;
            const start=button.offsetLeft-20,end=button.offsetLeft+button.offsetWidth+20-track.clientWidth;
            const left=track.scrollLeft>start?start:track.scrollLeft<end?end:track.scrollLeft;
            track.scrollTo({left:Math.max(0,left),behavior:immediate||media.matches?'instant':'smooth'});edges();
        }
        function place(immediate=false) {
            const button=selected();if(!button) return;
            const next=[button.offsetLeft,button.offsetWidth];
            if(!immediate&&target&&next.every((n,i)=>n===target[i])) return;
            target=next;
            if(!current||immediate||media.matches) {settle();return;}
            root.dataset.moving='true';if(!frame) frame=requestAnimationFrame(tick);
        }
        function request(value) {
            if(dead||value===config.value||!config.options.some(option=>option.value===value)) return;
            callback(value);root.dispatchEvent(new CustomEvent('segmented-control:change',{bubbles:true,detail:{value}}));
        }
        const observer=new ResizeObserver(()=>{
            if(dead) return;
            const button=selected();if(button&&(!target||button.offsetLeft!==target[0]||button.offsetWidth!==target[1])) place(true);
            reveal(true);
        });
        function build() {
            observer.disconnect();stop();current=target=undefined;velocity=[0,0];buttons=[];track.replaceChildren(pill);
            config.options.forEach(option=>{
                const button=document.createElement('button'),label=document.createElement('span');
                button.type='button';button.className='library-segmented-button';button.dataset.value=option.value;label.className='library-segmented-label';label.textContent=option.label;
                if(option.accessory) {const badge=document.createElement('span');badge.className='library-segmented-accessory';badge.textContent=option.accessory;label.append(badge);}
                button.append(label);track.append(button);buttons.push(button);observer.observe(button);
            });observer.observe(track);
        }
        function update(next={}) {
            if(dead) return;
            if(Object.hasOwn(next,'onValueChange')) {if(typeof next.onValueChange!=='function') throw new TypeError('onValueChange must be a function');callback=next.onValueChange;}
            if(Object.hasOwn(next,'onOptionIntent')) intent=next.onOptionIntent;
            const previous=config;config=normalize(next);
            const changed=!buttons.length||JSON.stringify(previous.options)!==JSON.stringify(config.options);
            const valid=config.options.some(option=>option.value===String(config.value));config.value=valid?String(config.value):config.options[0].value;
            if(changed) build();
            root.setAttribute('aria-label',config.label);root.toggleAttribute('data-full-width',config.fullWidth);root.dataset.value=config.value;
            for(const key of ['height','padding','radius']) root.style.setProperty('--segmented-'+key,config[key]+'px');
            root.style.width=config.fullWidth?config.width+'px':'';
            buttons.forEach(button=>{const active=button.dataset.value===config.value;button.setAttribute('aria-pressed',String(active));button.tabIndex=active?0:-1;});
            const edit=changed||Object.keys(next).some(key=>!['value','onValueChange','onOptionIntent'].includes(key));
            place(edit);reveal(edit);
        }
        function option(event) {const button=event.target.closest('.library-segmented-button');return buttons.includes(button)?button:null;}
        on(track,'click',event=>{const button=option(event);if(event.isTrusted&&button) request(button.dataset.value);});
        on(track,'keydown',event=>{
            if(!event.isTrusted||!option(event)) return;
            const index=config.options.findIndex(option=>option.value===config.value),length=buttons.length;
            const next=['ArrowRight','ArrowDown'].includes(event.key)?(index+1)%length:['ArrowLeft','ArrowUp'].includes(event.key)?(index+length-1)%length:event.key==='Home'?0:event.key==='End'?length-1:-1;
            if(next<0) return;event.preventDefault();request(config.options[next].value);buttons[next].focus({preventScroll:true});
        });
        function announce(event) {
            const button=option(event);if(!event.isTrusted||!button||(event.type==='pointerover'&&button.contains(event.relatedTarget))) return;
            root.dataset.intent=button.dataset.value;if(typeof intent==='function') intent(button.dataset.value);
            root.dispatchEvent(new CustomEvent('segmented-control:intent',{bubbles:true,detail:{value:button.dataset.value}}));
        }
        on(track,'pointerover',announce);on(track,'focusin',announce);on(track,'scroll',edges);
        on(root,'pointerleave',()=>{delete root.dataset.intent;});on(root,'pointercancel',()=>{delete root.dataset.intent;settle();reveal(true);});
        on(root,'focusout',event=>{if(!root.contains(event.relatedTarget)) delete root.dataset.intent;});
        on(window,'blur',()=>{delete root.dataset.intent;settle();reveal(true);});on(media,'change',()=>{settle();reveal(true);});
        on(document,'visibilitychange',()=>{if(document.hidden) {settle();reveal(true);}});
        const api={update,select:request,settle,
            reset() {if(dead) return;request(config.options.some(option=>option.value===resetValue)?resetValue:config.options[0].value);settle();},
            getConfig() {return {...config,options:config.options.map(option=>({...option}))};},
            inspect() {return {value:config.value,moving:!!frame,positions:[...current],target:[...target],config:api.getConfig()};},
            destroy() {if(dead) return;settle();track.scrollTo({left:track.scrollLeft,behavior:'instant'});dead=true;observer.disconnect();removers.splice(0).forEach(remove=>remove());buttons.forEach(button=>button.disabled=true);delete root.dataset.intent;if(root.libraryComponent===api) delete root.libraryComponent;}
        };
        update(initial);resetValue=config.value;root.libraryComponent=api;return api;
    }
    window.LibrarySegmentedControl={mount,defaults};
})();
