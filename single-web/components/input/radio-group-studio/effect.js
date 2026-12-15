/* Arc UI Radio Group adapted to independent DOM instances and analytic, critically damped springs. */
(() => {
    'use strict';
    const defaults = Object.freeze({ label:'Review mode', name:'', value:'focused', width:384, padding:12, gap:8, radius:14, duration:300, dotDuration:200, accent:'#18181c', darkAccent:'#ffffff', disabled:false, options:Object.freeze([
        Object.freeze({value:'focused',label:'Focused review',description:'One reviewer at a time.'}),
        Object.freeze({value:'open',label:'Open review',description:'Everyone can comment together.'}),
        Object.freeze({value:'async',label:'Async review',description:'Reviewers leave notes when they can.'})
    ]) });
    let serial = 0;
    function mount(root, initial = {}) {
        root.libraryComponent?.destroy();
        const uid = 'library-radio-' + (++serial), media = matchMedia('(prefers-reduced-motion: reduce)'), removers = [];
        let config = {...defaults}, value, dead = false, frame = 0, last = 0, current, velocity, target, rows = [], inputs = [], dots = [], resetValue;
        let callback = initial.onValueChange;
        root.classList.add('library-radio-group');
        const fieldset = document.createElement('fieldset'), legend = document.createElement('legend'), list = document.createElement('div'), highlight = document.createElement('span');
        list.className = 'library-radio-options'; highlight.className = 'library-radio-highlight'; highlight.setAttribute('aria-hidden','true');
        fieldset.append(legend,list);root.replaceChildren(fieldset);
        function on(node,event,fn) { node.addEventListener(event,fn);removers.push(() => node.removeEventListener(event,fn)); }
        function normalize(next) {
            const out = {...config,...next};
            for(const [key,min,max] of [['width',240,640],['padding',8,24],['gap',4,20],['radius',0,28],['duration',100,900],['dotDuration',100,600]]) {
                const n = Number(out[key]);out[key] = Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaults[key];
            }
            for(const key of ['accent','darkAccent']) if(!/^#[\da-f]{6}$/i.test(out[key])) out[key] = defaults[key];
            out.label = String(out.label ?? defaults.label).slice(0,120);out.name = String(out.name ?? '').slice(0,100);out.disabled = Boolean(out.disabled);
            const seen = new Set();
            out.options = (Array.isArray(out.options)?out.options:defaults.options).filter(option => {
                const id = String(option?.value ?? '');if(!id || seen.has(id)) return false;seen.add(id);return true;
            }).slice(0,6).map(option => ({value:String(option.value),label:String(option.label ?? option.value).slice(0,120),description:String(option.description ?? '').slice(0,300)}));
            if(out.options.length<2) out.options = defaults.options.map(option => ({...option}));
            return out;
        }
        function paint() {
            highlight.style.transform = `translateY(${current[0]}px)`;highlight.style.height = Math.max(0,current[1])+'px';
            dots.forEach((dot,i) => { const amount = current[i+2];dot.style.transform = `scale(${.4+.6*amount})`;dot.style.opacity = Math.max(0,Math.min(1,amount)); });
        }
        function stop() { cancelAnimationFrame(frame);frame=0;last=0;root.dataset.moving='false'; }
        function settle() { if(dead || !target) return;stop();current=[...target];velocity=target.map(() => 0);paint(); }
        function tick(time) {
            if(dead) return;
            const dt = Math.min((time-(last||time-16.667))/1000,.064);last=time;
            let moving = false;
            current.forEach((position,i) => {
                // Motion's visualDuration/bounce=0 frequency, integrated analytically (no overshoot).
                const frequency = 2*Math.PI/((i<2?config.duration:config.dotDuration)/1000*1.2);
                const delta = position-target[i], c = velocity[i]+frequency*delta, decay = Math.exp(-frequency*dt);
                current[i] = target[i]+(delta+c*dt)*decay;
                velocity[i] = (velocity[i]-frequency*c*dt)*decay;
                if(Math.abs(current[i]-target[i])>.0005 || Math.abs(velocity[i])>.005) moving=true;
            });
            paint();if(moving) frame=requestAnimationFrame(tick);else settle();
        }
        function place(immediate = false) {
            const index = config.options.findIndex(option => option.value===value), row = rows[index];
            if(!row) return;
            const next = [row.offsetTop,row.offsetHeight,...rows.map((_,i) => i===index?1:0)];
            if(!immediate && target && next.every((n,i) => n===target[i])) return;
            target=next;
            if(!current || current.length!==target.length || immediate || media.matches) { settle();return; }
            root.dataset.moving='true';if(!frame) frame=requestAnimationFrame(tick);
        }
        function commit(next, immediate = false) {
            value = next;config.value = next;root.dataset.value=next;
            inputs.forEach(input => { input.checked=input.value===next; });
            place(immediate);
        }
        function request(next) {
            if(dead || config.disabled || !config.options.some(option => option.value===next) || next===value) return;
            if(typeof callback==='function') {
                // Controlled consumers acknowledge synchronously with update({value}).
                inputs.forEach(input => { input.checked=input.value===value; });
                callback(next);
            } else commit(next);
            root.dispatchEvent(new CustomEvent('radio-group:change',{bubbles:true,detail:{value:next}}));
        }
        function build() {
            observer.disconnect();list.replaceChildren(highlight);rows=[];inputs=[];dots=[];current=undefined;target=undefined;
            config.options.forEach((option,i) => {
                const row = document.createElement('label'), input = document.createElement('input'), mark = document.createElement('span'), dot = document.createElement('span'), copy = document.createElement('span'), strong = document.createElement('strong');
                row.className='library-radio-option';input.type='radio';input.value=option.value;input.name=config.name||uid;input.id=uid+'-'+i;
                mark.className='library-radio-mark';mark.setAttribute('aria-hidden','true');dot.className='library-radio-dot';mark.append(dot);
                copy.className='library-radio-copy';strong.textContent=option.label;copy.append(strong);
                if(option.description) { const small=document.createElement('small');small.textContent=option.description;small.id=input.id+'-description';input.setAttribute('aria-describedby',small.id);copy.append(small); }
                row.append(input,mark,copy);list.append(row);rows.push(row);inputs.push(input);dots.push(dot);observer.observe(row);
            });
            observer.observe(list);
        }
        function update(next = {}) {
            if(dead) return;
            const previous = config;config=normalize(next);
            if(Object.hasOwn(next,'onValueChange')) callback=next.onValueChange;
            const changed = !inputs.length || JSON.stringify(previous.options)!==JSON.stringify(config.options);
            if(changed) { stop();build(); }
            legend.textContent=config.label;fieldset.disabled=config.disabled;
            root.style.width=config.width+'px';
            for(const key of ['padding','gap','radius']) root.style.setProperty('--radio-'+key,config[key]+'px');
            root.style.setProperty('--radio-accent',config.accent);root.style.setProperty('--radio-dark-accent',config.darkAccent);
            inputs.forEach(input => {input.name=config.name||uid;});
            const proposed = Object.hasOwn(next,'value')?String(next.value):value;
            const selected = config.options.some(option => option.value===proposed)?proposed:config.options[0].value;
            // Parameter and content edits place instantly; controlled value updates may glide.
            const visualEdit = changed || Object.keys(next).some(key => !['value','onValueChange'].includes(key));
            commit(selected,visualEdit);
        }
        const observer = new ResizeObserver(() => {
            if(dead || !target) return;
            const row=rows[config.options.findIndex(option => option.value===value)];
            // Initial notifications must not cancel a selection spring when geometry is unchanged.
            if(row && (row.offsetTop!==target[0] || row.offsetHeight!==target[1])) place(true);
        });
        on(list,'pointerover',event => {
            if(!event.isTrusted || event.pointerType!=='mouse') return;
            const row=event.target.closest('.library-radio-option');
            if(row && list.contains(row)) request(row.querySelector('input').value);
        });
        on(list,'change',event => { if(event.isTrusted && inputs.includes(event.target)) request(event.target.value); });
        on(list,'click',event => { if(!event.isTrusted) {event.preventDefault();return;} });
        on(root,'pointercancel',settle);on(window,'blur',settle);on(media,'change',settle);
        on(document,'visibilitychange',() => {if(document.hidden) settle();});
        const resetTarget = () => config.options.some(option => option.value===resetValue)?resetValue:config.options[0].value;
        if(root.closest('form')) on(root.closest('form'),'reset',event => { queueMicrotask(() => { if(!dead && !event.defaultPrevented) { if(callback) callback(resetTarget());else commit(resetTarget(),true); } }); });
        const api = {
            update,select(next) { if(!dead) request(next); },settle,
            reset() { if(dead) return;if(callback) {callback(resetTarget());settle();} else commit(resetTarget(),true); },
            getConfig() { return {...config,value,options:config.options.map(option => ({...option}))}; },
            inspect() { return {value,moving:!!frame,positions:[...current],target:[...target],config:api.getConfig()}; },
            destroy() { if(dead) return;settle();dead=true;observer.disconnect();removers.splice(0).forEach(remove => remove());fieldset.disabled=true;if(root.libraryComponent===api) delete root.libraryComponent; }
        };
        update(initial);resetValue=value;root.libraryComponent=api;return api;
    }
    window.LibraryRadioGroup = {mount,defaults};
})();
