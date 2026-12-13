/* Independently drawn writing strokes. The same runtime powers preview, cover and delivery. */
(() => {
    'use strict';
    const defaults = Object.freeze({mode:'comet',placeholder:'Type something',flyDuration:.3,sparkCount:14,penSpeed:380,width:420,label:'Message',disabled:false,defaultValue:''});
    // Each entry is [advance in px, pen strokes]. These are text outlines, not UI icons.
    const writing = {
        a:[11,['M0 15 Q5 5 8 9 Q10 12 5 17 Q0 20 2 13 Q5 6 8 9 L7 15 Q7 20 12 13']],
        b:[11,['M0 15 Q12 -5 7 -2 Q4 0 2 15 Q2 20 7 17 Q14 11 9 9 Q6 7 3 13 Q7 18 12 13']],
        c:[10,['M0 15 Q5 6 8 9 Q10 12 7 11 Q3 8 2 15 Q1 21 11 13']],
        d:[12,['M0 15 Q5 6 8 9 Q10 12 5 17 Q0 20 2 13 Q5 6 8 9 Q15 -5 11 -2 L8 15 Q8 20 13 13']],
        e:[10,['M0 15 Q9 10 7 8 Q5 6 2 12 Q-1 20 6 17 L11 13']],
        f:[9,['M0 15 Q13 -5 8 -2 Q4 0 3 20 Q1 29 -2 24 Q-4 20 10 13','M0 8 Q6 11 10 8']],
        g:[11,['M0 15 Q5 6 8 9 Q10 12 5 17 Q0 20 2 13 Q5 6 8 9 L5 23 Q2 30 -1 25 Q-3 21 12 13']],
        h:[12,['M0 15 Q12 -5 7 -2 Q4 0 2 17 Q9 4 9 12 Q6 23 13 13']],
        i:[6,['M0 15 L3 9 Q-1 22 7 13','M4 4 L4.2 3.8']],
        j:[6,['M0 15 L4 9 L1 23 Q-3 30 -4 24 Q-5 20 7 13','M5 4 L5.2 3.8']],
        k:[11,['M0 15 Q12 -5 7 -2 Q4 0 2 17','M2 14 Q12 4 10 9 Q9 12 4 12 Q8 24 12 13']],
        l:[7,['M0 15 Q13 -6 7 -2 Q4 0 2 13 Q-1 22 8 13']],
        m:[18,['M0 15 L3 9 L2 17 Q9 3 9 12 L8 17 Q15 3 15 12 Q12 23 19 13']],
        n:[12,['M0 15 L3 9 L2 17 Q10 3 9 12 Q6 23 13 13']],
        o:[11,['M0 15 Q2 9 6 8 Q12 7 7 15 Q3 21 1 16 Q0 12 4 9 Q5 16 12 13']],
        p:[11,['M0 15 L4 8 L0 26','M3 14 Q10 4 10 11 Q8 22 3 17 Q8 18 12 13']],
        q:[12,['M0 15 Q5 6 8 9 Q10 12 5 17 Q0 20 2 13 Q5 6 8 9 L5 26 Q4 22 13 13']],
        r:[9,['M0 15 L4 8 Q3 15 8 9 Q5 14 7 17 Q9 18 11 13']],
        s:[10,['M0 15 L7 7 Q5 11 8 14 Q10 18 4 18 Q1 18 2 16 Q7 18 11 13']],
        t:[8,['M0 15 L7 1 L3 14 Q1 22 9 13','M1 7 L10 7']],
        u:[12,['M0 15 L4 9 Q-1 22 6 16 L10 9 L8 15 Q8 20 13 13']],
        v:[11,['M0 15 L4 9 Q0 24 8 15 Q12 7 8 9 Q7 13 12 13']],
        w:[17,['M0 15 L4 9 Q0 23 7 16 L10 9 Q6 23 14 15 Q19 7 15 9 Q14 13 18 13']],
        x:[11,['M0 15 Q5 6 7 12 Q8 20 12 13','M2 19 L11 8']],
        y:[12,['M0 15 L4 9 Q-1 22 6 16 L10 9 L5 23 Q1 30 -1 25 Q-2 21 13 13']],
        z:[11,['M0 15 Q5 7 9 9 L2 17 Q14 11 8 22 Q3 29 0 25 Q-3 21 12 13']],
        A:[18,['M-1 18 Q7 14 13 0 Q15 -3 13 5 L8 18 Q8 22 19 13','M3 12 Q11 9 17 11']],
        B:[17,['M0 18 Q8 -5 12 0 Q7 2 4 18','M1 5 Q18 -5 15 6 Q13 10 6 10 Q23 8 14 17 Q5 23 2 17']],
        C:[18,['M16 4 Q20 -5 9 0 Q0 6 0 16 Q0 25 19 13']],
        D:[19,['M1 18 L8 0','M2 2 Q18 -5 18 7 Q17 22 1 18']],
        E:[16,['M15 2 Q5 -5 5 7 Q6 10 13 8 Q0 7 0 17 Q1 24 17 13']],
        F:[16,['M0 3 Q10 -2 18 0','M12 0 Q8 20 1 19','M4 10 L15 8']],
        G:[19,['M17 4 Q21 -4 10 0 Q0 5 0 16 Q2 24 14 13','M8 11 L17 9 L12 23 Q10 29 4 25']],
        H:[20,['M0 6 Q8 -5 10 0 L4 18','M20 0 Q12 10 12 18 Q13 22 21 13','M0 12 Q10 8 19 11']],
        I:[10,['M0 2 Q8 -1 13 0','M8 0 L3 18','M-1 19 Q7 16 11 18']],
        J:[13,['M1 2 Q9 -1 17 0','M12 0 L6 20 Q0 29 -3 21 Q-3 16 4 16']],
        K:[19,['M1 18 L8 0','M19 0 Q12 8 6 10 Q11 10 12 16 Q14 21 20 13']],
        L:[15,['M0 14 Q17 -6 12 -2 Q6 0 4 15 Q2 21 -1 18 Q7 14 16 18']],
        M:[24,['M0 18 L9 0 L8 17 L21 0 Q15 19 19 18 L25 13']],
        N:[20,['M0 18 L9 0 Q6 8 13 18 L21 0']],
        O:[20,['M11 0 Q-1 2 0 16 Q2 24 14 16 Q26 5 18 0 Q9 -3 8 5']],
        P:[18,['M0 18 L8 0','M2 3 Q20 -5 18 7 Q16 13 6 10']],
        Q:[21,['M11 0 Q-1 2 0 16 Q2 24 14 16 Q26 5 18 0 Q9 -3 8 5','M5 15 Q12 11 17 19 L24 19']],
        R:[19,['M0 18 L8 0','M2 3 Q20 -5 18 7 Q16 12 6 10 Q12 11 13 17 Q15 21 20 13']],
        S:[17,['M17 3 Q16 -4 6 1 Q-2 6 9 10 Q23 16 8 20 Q-2 22 0 16']],
        T:[17,['M-1 3 Q11 -2 23 0','M14 0 Q9 17 3 20']],
        U:[21,['M0 5 L6 0 Q-1 17 4 19 Q10 22 19 0 L14 16 Q14 22 22 13']],
        V:[20,['M0 5 L7 0 Q1 17 6 20 Q14 12 21 0']],
        W:[27,['M0 5 L6 0 Q0 17 5 20 L16 1 Q10 18 15 20 Q24 11 29 0']],
        X:[19,['M1 3 Q9 -3 9 10 Q9 23 20 15','M0 20 L22 0']],
        Y:[20,['M0 5 L6 0 Q-1 18 6 15 Q12 13 18 0 L10 22 Q5 30 1 25']],
        Z:[19,['M0 4 Q9 -1 21 0 L-1 20 Q12 16 20 19','M5 10 L15 10']],
        '0':[12,['M8 1 Q-1 5 1 16 Q3 22 10 12 Q15 0 8 1']],
        '1':[8,['M0 6 L7 1 L2 19']],
        '2':[12,['M0 6 Q9 -5 11 3 Q13 8 0 19 L12 18']],
        '3':[12,['M0 4 Q14 -4 10 6 L5 10 Q16 7 10 16 Q5 23 -1 18']],
        '4':[13,['M9 0 L0 13 L13 12','M11 4 L6 20']],
        '5':[12,['M12 1 L4 1 L1 10 Q17 5 10 16 Q4 23 -1 18']],
        '6':[12,['M12 1 Q2 1 0 13 Q-1 23 9 17 Q15 8 2 10']],
        '7':[12,['M0 2 L13 1 L3 20']],
        '8':[12,['M7 1 Q-3 4 5 10 Q17 17 6 20 Q-4 20 3 12 Q16 2 7 1']],
        '9':[12,['M9 10 Q-1 17 1 7 Q5 -3 11 2 Q15 9 1 21']],
        '.':[5,['M1 18 L1.2 17.8']], ',':[5,['M2 17 L0 22']], '!':[5,['M5 0 L2 13','M1 18 L1.2 17.8']],
        '?':[11,['M0 4 Q4 -3 10 1 Q15 6 5 10 L3 14','M2 19 L2.2 18.8']],
        '-':[9,['M1 11 L8 10']], '_':[12,['M0 21 L12 21']], ':':[5,['M3 9 L3.2 8.8','M1 18 L1.2 17.8']],
        "'":[4,['M3 0 L1 5']], ' ':[6,[]]
    };
    const clamp = (v,min,max,fallback) => Number.isFinite(Number(v)) ? Math.min(max,Math.max(min,Number(v))) : fallback;
    const segmenter = new Intl.Segmenter(undefined,{granularity:'grapheme'});
    const segments = text => [...segmenter.segment(text)].map(({segment,index}) => ({char:segment,start:index,end:index+segment.length}));
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = {...defaults,...options}, destroyed = false, composing = false, compositionTrusted = false, value = '', records = [], frame = 0, scroll = 0, penEnd = 0, drag = null;
        const listeners = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)'), sparks = [];
        const input = document.createElement('input'); input.type = 'text'; input.className = 'tf-input'; input.autocomplete = 'off'; input.spellcheck = false;
        const display = document.createElement('div'); display.className = 'tf-display'; display.setAttribute('aria-hidden','true');
        const viewport = document.createElement('div'); viewport.className = 'tf-viewport';
        const line = document.createElement('div'); line.className = 'tf-line';
        const selection = document.createElement('div'); selection.className = 'tf-selection'; line.append(selection);
        const caret = document.createElement('div'); caret.className = 'tf-caret';
        const effects = document.createElement('div'); effects.className = 'tf-effects'; effects.setAttribute('aria-hidden','true');
        viewport.append(line); display.append(viewport); root.replaceChildren(input,display,effects);
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        const on = (target,type,fn) => target.addEventListener(type,fn,{signal:listeners.signal});
        function normalize() {
            config.mode = config.mode === 'cursive' ? 'cursive' : 'comet';
            config.flyDuration = clamp(config.flyDuration,.1,1.2,.3); config.sparkCount = Math.round(clamp(config.sparkCount,0,40,14));
            config.penSpeed = clamp(config.penSpeed,80,1000,380); config.width = clamp(config.width,180,720,420);
            config.placeholder = String(config.placeholder ?? ''); config.label = String(config.label || 'Message');
            root.style.setProperty('--tf-width',config.width+'px'); root.dataset.mode = config.mode;
            root.dataset.disabled = String(Boolean(config.disabled)); input.disabled = Boolean(config.disabled);
            input.placeholder = config.placeholder; input.setAttribute('aria-label',config.label);
        }
        function moving() { return records.some(r => r.motion) || sparks.length > 0; }
        function mark() { root.dataset.moving = String(moving()); }
        function setCaret() {
            if (destroyed || composing) return;
            const start = input.selectionStart ?? value.length, end = input.selectionEnd ?? value.length, width = Math.max(0,input.clientWidth-32);
            const position = index => {
                let x = 0;
                for (const r of records) { if (r.end <= index) x = r.x+r.width; else if (r.start < index) x = r.x; }
                return x;
            };
            const x = position(input.selectionDirection === 'backward' ? start : end);
            selection.style.left = position(start)+'px'; selection.style.width = (position(end)-position(start))+'px';
            selection.hidden = start === end || document.activeElement !== input;
            scroll = Math.max(0,Math.min(scroll,Math.max(0,totalWidth()-width+2)));
            if (x-scroll > width-2) scroll = x-width+2;
            if (x-scroll < 0) scroll = Math.max(0,x);
            line.style.transform = `translateX(${-scroll}px)`; caret.style.transform = `translateX(${x}px)`;
            // Keep the real input's selection and the visible glyphs in the same coordinate space.
            input.scrollLeft = scroll;
        }
        function totalWidth() { const last = records.at(-1); return last ? last.x+last.width : 0; }
        function layout() {
            if (destroyed) return;
            ctx.font = getComputedStyle(input).font;
            let x = 0, prefix = '';
            for (const r of records) {
                r.x = x;
                if (config.mode === 'cursive' && writing[r.char]) r.width = writing[r.char][0];
                else {
                    r.width = ctx.measureText(prefix+r.char).width-ctx.measureText(prefix).width;
                }
                prefix += r.char; x += r.width;
                r.node.style.transform = `translateX(${r.x}px)`;
            }
            setCaret();
        }
        function glyph(data) {
            const r = {...data,x:0,width:0,parts:[],motion:null}, node = document.createElement('span'); r.node = node; node.className = 'tf-glyph';
            const hand = config.mode === 'cursive' ? writing[r.char] : null;
            if (hand) {
                const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.classList.add('tf-hand');
                svg.setAttribute('width',hand[0]+10); svg.setAttribute('viewBox',`-4 -4 ${hand[0]+10} 32`);
                for (const d of hand[1]) {
                    const path = document.createElementNS(svg.namespaceURI,'path'); path.setAttribute('d',d); path.setAttribute('pathLength','1');
                    svg.append(path); r.parts.push({node:path,length:0});
                }
                node.append(svg);
            } else node.textContent = r.char;
            line.append(node);
            for (const part of r.parts) part.length = part.node.getTotalLength();
            return r;
        }
        function land(r, now) {
            r.node.style.visibility = ''; r.motion.fly.remove();
            if (media.matches || config.disabled || document.activeElement !== input) return;
            for (let i=0;i<config.sparkCount;i++) {
                const node = document.createElement('i'); node.className = 'tf-spark'; effects.append(node);
                const angle = Math.random()*Math.PI*2, distance = 12+Math.random()*36;
                sparks.push({node,start:now,duration:240+Math.random()*180,x:r.x+r.width/2,dx:Math.cos(angle)*distance,dy:Math.sin(angle)*distance});
            }
        }
        function finish(r) {
            r.motion?.fly?.remove(); r.motion = null; r.node.style.visibility = ''; r.node.style.clipPath = '';
            for (const part of r.parts) { part.node.style.strokeDasharray = ''; part.node.style.strokeDashoffset = ''; }
        }
        function settle() {
            cancelAnimationFrame(frame); frame = 0; penEnd = 0;
            records.forEach(finish); sparks.splice(0).forEach(s=>s.node.remove());
            for (const r of records) r.node.style.transform = `translateX(${r.x}px)`;
            if (drag && input.hasPointerCapture(drag.id)) input.releasePointerCapture(drag.id);
            drag = null; mark();
        }
        function animate(r, now, index) {
            if (r.char.trim() === '') return;
            if (config.mode === 'comet') {
                const fly = document.createElement('span'); fly.className = 'tf-flight'; fly.textContent = r.char;
                effects.append(fly); r.node.style.visibility = 'hidden';
                const angle = Math.random()*Math.PI*2, distance = 200+Math.random()*Math.min(450,innerHeight*.6);
                r.motion = {type:'fly',start:now+index*12,duration:config.flyDuration*1000,dx:Math.cos(angle)*distance,dy:Math.sin(angle)*distance,rotate:(Math.random()-.5)*120,fly};
            } else {
                // Unmapped glyphs (including Hanzi) need a visible writing interval too.
                const length = r.parts.reduce((sum,p)=>sum+p.length,0) || r.width*4;
                const duration = Math.max(r.parts.length ? 35 : 160,length/config.penSpeed*1000);
                r.motion = {type:'write',start:Math.max(now,penEnd),duration,length}; penEnd = r.motion.start+duration;
                for (const p of r.parts) { p.node.style.strokeDasharray = '1'; p.node.style.strokeDashoffset = '1'; }
                if (!r.parts.length) r.node.style.clipPath = 'inset(0 100% 0 0)';
            }
        }
        function tick(now) {
            frame = 0;
            for (const r of records) {
                const m = r.motion; if (!m) continue;
                const t = Math.max(0,Math.min(1,(now-m.start)/m.duration));
                if (m.type === 'fly') {
                    const remain = (1-t)**3;
                    m.fly.style.transform = `translate(${r.x-scroll+m.dx*remain}px,${m.dy*remain}px) rotate(${m.rotate*remain}deg)`;
                    m.fly.style.filter = `blur(${2*remain}px)`;
                    if (t === 1) { land(r,now); r.motion = {type:'bump',start:now,duration:160}; }
                } else if (m.type === 'write') {
                    let drawn = t*m.length;
                    for (const part of r.parts) { part.node.style.strokeDashoffset = String(1-Math.max(0,Math.min(1,drawn/part.length))); drawn -= part.length; }
                    if (!r.parts.length) r.node.style.clipPath = `inset(0 ${(1-t)*100}% 0 0)`;
                    if (t === 1) finish(r);
                } else {
                    r.node.style.transform = `translate(${r.x}px,${Math.sin(t*Math.PI*3)*(1-t)*1.8}px)`;
                    if (t === 1) { finish(r); r.node.style.transform = `translateX(${r.x}px)`; }
                }
            }
            for (let i=sparks.length-1;i>=0;i--) {
                const s = sparks[i], t = Math.min(1,(now-s.start)/s.duration), ease = 1-(1-t)**2;
                s.node.style.transform = `translate(${s.x-scroll+s.dx*ease}px,${s.dy*ease+18*t*t}px) scale(${1-t*.6})`;
                s.node.style.opacity = String((1-t)*.65);
                if (t === 1) { s.node.remove(); sparks.splice(i,1); }
            }
            mark(); if (moving()) frame = requestAnimationFrame(tick);
        }
        function render(next, animated) {
            const old = records, data = segments(next); let prefix = 0, suffix = 0;
            while (prefix < old.length && prefix < data.length && old[prefix].char === data[prefix].char) prefix++;
            while (suffix < old.length-prefix && suffix < data.length-prefix && old[old.length-1-suffix].char === data[data.length-1-suffix].char) suffix++;
            for (const r of old.slice(prefix,old.length-suffix)) { finish(r); r.node.remove(); }
            penEnd = Math.max(0,...old.filter(r=>r.node.isConnected && r.motion?.type === 'write').map(r=>r.motion.start+r.motion.duration));
            records = data.map((item,i) => {
                const r = i < prefix ? old[i] : i >= data.length-suffix ? old[old.length-(data.length-i)] : glyph(item);
                Object.assign(r,{start:item.start,end:item.end}); return r;
            });
            line.append(caret); value = next; root.dataset.value = next; layout();
            if (animated && !media.matches && !config.disabled && document.activeElement === input) {
                const now = performance.now();
                records.slice(prefix,data.length-suffix).forEach((r,i)=>animate(r,now,i));
            }
            mark(); if (moving() && !frame) frame = requestAnimationFrame(tick);
        }
        function notify() {
            config.onChange?.(value);
            root.dispatchEvent(new CustomEvent('type-fighter:change',{bubbles:true,detail:{value}}));
        }
        function accept(event, animated = event.isTrusted) {
            if (composing || event.isComposing) { compositionTrusted ||= event.isTrusted; return; }
            const next = input.value;
            if (next === value) return;
            render(next,animated); notify();
        }
        on(input,'input',accept);
        on(input,'compositionstart',event=>{ settle(); composing = true; compositionTrusted = event.isTrusted; root.classList.add('tf-composing'); });
        on(input,'compositionend',event=>{
            // Some native IME commit paths expose an untrusted compositionend after
            // trusted composition/input events. Preserve the whole transaction's origin.
            const animated = compositionTrusted || event.isTrusted;
            composing = false; compositionTrusted = false; root.classList.remove('tf-composing'); accept(event,animated);
        });
        function indexAt(clientX) {
            const x = clientX-input.getBoundingClientRect().left-16+scroll;
            for (const r of records) if (x < r.x+r.width/2) return r.start;
            return value.length;
        }
        function selectAt(event) {
            const index = indexAt(event.clientX), anchor = drag.anchor;
            input.setSelectionRange(Math.min(anchor,index),Math.max(anchor,index),index < anchor ? 'backward' : 'forward');
            setCaret();
        }
        on(input,'pointerdown',event=>{
            if (config.mode !== 'cursive' || config.disabled || composing || event.button !== 0) return;
            event.preventDefault(); input.focus({preventScroll:true});
            drag = {id:event.pointerId,anchor:event.shiftKey ? input.selectionStart : indexAt(event.clientX)};
            input.setPointerCapture(event.pointerId); selectAt(event);
        });
        on(input,'pointermove',event=>{ if (drag?.id === event.pointerId) selectAt(event); });
        on(input,'pointerup',event=>{
            if (drag?.id !== event.pointerId) return;
            selectAt(event); if (input.hasPointerCapture(event.pointerId)) input.releasePointerCapture(event.pointerId); drag = null;
        });
        // The native click would otherwise position a cursive caret using sans-serif advances.
        on(input,'click',event=>{ if (config.mode === 'cursive' && event.detail) event.preventDefault(); });
        for (const type of ['click','keyup','select','focus']) on(input,type,setCaret);
        on(document,'selectionchange',()=>{ if (document.activeElement === input) setCaret(); });
        for (const type of ['blur','pointercancel']) on(input,type,settle);
        on(window,'blur',settle); on(window,'pagehide',settle);
        on(document,'visibilitychange',()=>{ if (document.hidden) settle(); });
        on(media,'change',settle);
        const observer = new ResizeObserver(layout); observer.observe(root);
        const setValue = next => {
            if (destroyed) return; settle(); composing = false; compositionTrusted = false; root.classList.remove('tf-composing');
            input.value = String(next ?? ''); render(input.value,false);
        };
        const api = {
            update(patch) {
                if (destroyed) return;
                const rebuild = patch.mode !== undefined && patch.mode !== config.mode;
                settle(); Object.assign(config,patch); normalize();
                if (rebuild) { records.forEach(r=>r.node.remove()); records = []; }
                setValue(Object.hasOwn(patch,'value') ? patch.value : value);
            },
            setValue, getValue:()=>value, getConfig:()=>({...config}),
            reset:()=>setValue(config.defaultValue), settle,
            inspect:()=>({value,mode:config.mode,moving:moving(),composing,scroll,width:totalWidth(),flights:records.filter(r=>r.motion?.type==='fly').length,writing:records.filter(r=>r.motion?.type==='write').length,sparks:sparks.length,selection:[input.selectionStart,input.selectionEnd],reducedMotion:media.matches}),
            destroy() {
                if (destroyed) return; settle(); destroyed = true; listeners.abort(); observer.disconnect();
                root.replaceChildren(); records = []; composing = false; compositionTrusted = false; root.classList.remove('tf-composing'); root.style.removeProperty('--tf-width');
                for (const key of ['moving','value','mode','disabled']) delete root.dataset[key];
                if (root.libraryComponent === api) delete root.libraryComponent;
            }
        };
        normalize(); setValue(Object.hasOwn(options,'value') ? options.value : config.defaultValue);
        root.libraryComponent = api;
        document.fonts?.ready.then(()=>{ if (!destroyed) layout(); });
        return api;
    }
    window.LibraryTypeFighter = {defaults,mount};
})();
