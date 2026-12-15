/* Hanging Carousel · 悬挂轮播
   A cyclic vertical chain of image cards on strings. One spring moves the chain; every card
   is a low-damped pendulum fed by the chain velocity and the pointer "breeze". Per frame only
   transform and opacity are written, and the loop stops once everything is at rest. */
(() => {
    'use strict';
    const defaults = Object.freeze({
        cardWidth:354, aspect:'3:2', radius:16, stringLength:170, stringWidth:24, tilt:16, depth:28,
        swing:12, sway:25, stiffness:140, damping:16, breeze:50,
        showText:false, hoverSwitch:true, wheel:true
    });
    const ranges = [['cardWidth',200,480],['radius',0,40],['stringLength',80,280],['stringWidth',1,40],['tilt',0,30],['depth',0,60],['swing',0,30],['sway',5,60],['stiffness',60,400],['damping',6,40],['breeze',0,100]];
    const aspects = Object.freeze({ '3:2':1.5,'4:3':4 / 3,'1:1':1,'4:5':.8 });
    // Design base: a 760px tall stage (the reference frame); narrower stages scale down further.
    const BASE_HEIGHT = 760, BASE_WIDTH = 640, PERSPECTIVE = 1400;
    const MAX_SPEED = 14, SWING_STIFFNESS = 260, SHIFT_STIFFNESS = 60, SHIFT_DAMPING = 4, VISIBLE = 2.4;
    // Strands follow the pointer's distance (measured on the footage): full width with the pointer on the gap,
    // about half at a card's centre, none beyond ~250px at the 760px base. Width lags the target (grow ~0.4s,
    // thin ~0.33s); a strand appears as a hairline once in reach and snaps when it has thinned to a hairline.
    // The flares at both card edges scale with their strand; without a strand they vanish and the edge stays clean.
    const LINK_REACH = 250, LINK_GROW = .4, LINK_THIN = .33, LINK_FORM_AT = .08, LINK_BREAK_AT = .06, LINK_FADE = .25;
    const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
    const mod = (value,size) => ((value % size) + size) % size;
    function normalize(input) {
        const result = { ...defaults,...input };
        for (const [key,min,max] of ranges) {
            const value = Number(result[key]);
            result[key] = clamp(Number.isFinite(value) ? value : defaults[key],min,max);
        }
        if (!(result.aspect in aspects)) result.aspect = defaults.aspect;
        result.showText = Boolean(result.showText); result.hoverSwitch = Boolean(result.hoverSwitch); result.wheel = Boolean(result.wheel);
        return result;
    }

    /* ---- Pure model: chain spring + per-card pendulums (also used by node tests) ---- */
    function createModel(slots,position = 0) {
        return { position,velocity:0,target:position,
            cards:Array.from({ length:slots },() => ({ angle:0,spin:0,shift:0,drift:0 })) };
    }
    // The chain index of a slot closest to the chain position (the chain is cyclic).
    const chainIndex = (slot,position,slots) => slot + Math.round((position - slot) / slots) * slots;
    function step(model,config,seconds) {
        const count = Math.max(1,Math.ceil(seconds * 240)), h = seconds / count;
        const zeta = config.sway / 100, drive = config.swing / 4;
        for (let n = 0; n < count; n++) {
            const accel = config.stiffness * (model.target - model.position) - config.damping * model.velocity;
            model.velocity = clamp(model.velocity + accel * h,-MAX_SPEED,MAX_SPEED);
            model.position += model.velocity * h;
            // Rotation follows the chain velocity, then swings past rest when the chain stops.
            const target = clamp(model.velocity * drive,-config.swing,config.swing);
            model.cards.forEach((card,slot) => {
                const k = SWING_STIFFNESS * (1 + .14 * (slot % 3 - 1)), c = 2 * zeta * Math.sqrt(k);
                card.spin += (-k * (card.angle - target) - c * card.spin) * h; card.angle += card.spin * h;
                card.drift += (-SHIFT_STIFFNESS * card.shift - SHIFT_DAMPING * card.drift) * h; card.shift += card.drift * h;
            });
        }
        return model;
    }
    const chainSettled = model => Math.abs(model.target - model.position) < 5e-4 && Math.abs(model.velocity) < 5e-3;
    function settled(model) {
        return chainSettled(model) && model.cards.every(card => Math.abs(card.angle) < .03 && Math.abs(card.spin) < .06 && Math.abs(card.shift) < .1 && Math.abs(card.drift) < .2);
    }
    function rest(model) {
        model.position = model.target; model.velocity = 0;
        model.cards.forEach(card => { card.angle = card.spin = card.shift = card.drift = 0; });
        return model;
    }

    function mount(root,input = {},items = []) {
        root.libraryComponent?.destroy();
        let config = normalize(input), disposed = false, frame = 0, last = 0, width = 1, height = 1, scale = 1, chainX = .5;
        let cardWidth = 1, cardHeight = 1, spacing = 1, stringPixels = 1, perspective = PERSPECTIVE, shown = -1, pointer = null;
        let wheelSum = 0, wheelLock = 0, wheelLast = 0;
        const media = matchMedia('(prefers-reduced-motion: reduce)'), cleanups = [], animations = new Set();
        const listen = (node,type,handler,options) => { node.addEventListener(type,handler,options); cleanups.push(() => node.removeEventListener(type,handler,options)); };
        const element = (tag,className,text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
        const projects = (items.length ? items : [{ title:'请提供图片',src:'' }]).map((item,index) => ({
            src:item.src || '',title:String(item.title || 'Project ' + (index + 1)),category:String(item.category || ''),year:String(item.year || '')
        }));
        const count = projects.length, slots = count * Math.ceil(5 / count);
        const model = createModel(slots);
        root.classList.add('library-hanging'); root.tabIndex = 0;
        root.setAttribute('role','region'); root.setAttribute('aria-roledescription','carousel');
        root.setAttribute('aria-label','悬挂图片轮播，上下方向键或滚轮切换项目');
        const scene = element('div','hanging-scene'), meta = element('div','hanging-meta');
        const list = element('ol','hanging-list'), status = element('span','hanging-sr');
        list.setAttribute('aria-label','项目列表'); status.setAttribute('aria-live','polite');
        const strings = [], cards = [];
        const links = Array.from({ length:slots },() => ({ width:0,target:0,exists:false,alpha:0,geometry:null,draw:null,opacity:'' }));
        for (let slot = 0; slot < slots; slot++) {
            const project = projects[slot % count];
            const string = element('span','hanging-string'), card = element('div','hanging-card'), face = element('div','hanging-face');
            const top = element('span','hanging-neck hanging-neck-top'), bottom = element('span','hanging-neck hanging-neck-bottom');
            card.dataset.slot = slot; card.setAttribute('aria-hidden','true');
            if (project.src) {
                const image = element('img'); image.alt = ''; image.draggable = false; image.decoding = 'async'; image.src = project.src;
                face.append(image);
                if (image.complete && image.naturalWidth) queueMicrotask(() => sample(slot)); else listen(image,'load',() => sample(slot));
            }
            card.append(top,bottom,face); strings.push(string);
            cards.push({ node:card,top,bottom,image:face.firstChild,colors:null,visible:true,depth:0,z:0,index:0,rz:0,topScale:'',bottomScale:'' });
        }
        scene.append(...strings,...cards.map(card => card.node));
        const fields = {};
        for (const name of ['index','name','category','year']) {
            fields[name] = element('span','hanging-field hanging-' + name);
            meta.append(fields[name]);
        }
        meta.setAttribute('aria-hidden','true');
        const options = projects.map((project,index) => {
            const item = element('li'), button = element('button','hanging-option',project.title);
            button.type = 'button'; button.dataset.project = index; item.append(button); list.append(item);
            return button;
        });
        root.replaceChildren(scene,meta,list,status);

        const active = () => mod(model.target,count);
        // Sample the visible crop's top and bottom edge: four tones across the neck base and the centre tone the strand ends in.
        function sample(slot) {
            const card = cards[slot], image = card.image;
            if (disposed || !image?.naturalWidth) return;
            try {
                const ratio = aspects[config.aspect], canvas = document.createElement('canvas');
                canvas.width = 40; canvas.height = Math.max(8,Math.round(40 / ratio));
                const context = canvas.getContext('2d',{ willReadFrequently:true });
                const natural = image.naturalWidth / image.naturalHeight;
                let sw = image.naturalWidth, sh = image.naturalHeight;
                if (natural > ratio) sw = sh * ratio; else sh = sw / ratio;
                context.drawImage(image,(image.naturalWidth - sw) / 2,(image.naturalHeight - sh) / 2,sw,sh,0,0,canvas.width,canvas.height);
                const row = y => {
                    const data = context.getImageData(16,y,8,1).data, tones = [];
                    for (let x = 0; x < 8; x += 2) tones.push([0,1,2].map(c => Math.round((data[x * 4 + c] + data[x * 4 + 4 + c]) / 2)));
                    const centre = [0,1,2].map(c => Math.round((tones[1][c] + tones[2][c]) / 2));
                    return { colors:tones.map(tone => 'rgb(' + tone + ')'),centre:'rgb(' + centre + ')',clear:'rgba(' + centre + ',0)' };
                };
                card.colors = { top:row(0),bottom:row(canvas.height - 1) };
            } catch { card.colors = null; }
            paint();
        }
        function paint() {
            cards.forEach((card,slot) => {
                const below = cards[(slot + 1) % slots];
                // The neck's tip takes exactly the colour its strand ends in, then blends into the card edge at its base.
                for (const [neck,edge,toward] of [[card.top,'top','to bottom'],[card.bottom,'bottom','to top']]) {
                    const tone = card.colors?.[edge];
                    neck.style.setProperty('--hanging-neck-fill',tone ? 'linear-gradient(' + toward + ',' + tone.centre + ' 0%,' + tone.centre + ' 35%,' + tone.clear + ' 100%),linear-gradient(90deg,' + tone.colors.join(',') + ')' : '');
                }
                const from = card.colors?.bottom, to = below.colors?.top;
                strings[slot].style.setProperty('--hanging-string-fill',from && to ? 'linear-gradient(' + from.centre + ' 18%,' + to.centre + ' 82%)' : '');
            });
        }
        function measure() {
            if (disposed) return;
            // The scene is the chain's frame; compact layouts shrink it and move the chain off-centre (CSS --hanging-chain-x).
            width = scene.clientWidth || 1; height = scene.clientHeight || 1;
            chainX = clamp(parseFloat(getComputedStyle(scene).getPropertyValue('--hanging-chain-x')) || .5,.2,.8);
            scale = Math.max(.12,Math.min(height / BASE_HEIGHT,width / BASE_WIDTH));
            cardWidth = config.cardWidth * scale; cardHeight = cardWidth / aspects[config.aspect];
            spacing = cardHeight + config.stringLength * scale; perspective = PERSPECTIVE * scale;
            // Footage strands: ~13px at the 760px base, flaring into a concave neck at each card edge.
            const stringWidth = Math.max(1,config.stringWidth * scale); stringPixels = stringWidth;
            for (const [name,value] of [['card-width',cardWidth],['card-height',cardHeight],['radius',config.radius * scale],['perspective',perspective],
                ['neck-width',(20 + config.stringWidth * 2.2) * scale],['neck-height',(10 + config.stringWidth * .8) * scale],['string-width',stringWidth]]) {
                root.style.setProperty('--hanging-' + name,value.toFixed(2) + 'px');
            }
            render();
        }
        // CSS transform: translate3d(centre) rotateZ(rz) rotateX(rx), origin at the card centre.
        function attach(x,y,rz,rx,offset) {
            const point = new DOMMatrix().translateSelf(x,y,0).rotateSelf(0,0,rz).rotateSelf(rx,0,0).transformPoint(new DOMPoint(0,offset,0));
            const f = perspective / (perspective - point.z), ox = width * chainX, oy = height / 2;
            return [ox + (point.x - ox) * f,oy + (point.y - oy) * f];
        }
        function render() {
            const position = model.position, cx = width * chainX, cy = height / 2, tension = clamp(Math.abs(model.velocity) / 5,0,.75), reduced = media.matches;
            const ends = new Array(slots);
            cards.forEach((card,slot) => {
                const index = chainIndex(slot,position,slots), d = index - position, state = model.cards[slot];
                card.index = index; card.depth = d;
                if (Math.abs(d) > VISIBLE) {
                    if (card.visible) { card.visible = false; card.node.style.visibility = 'hidden'; }
                    return;
                }
                if (!card.visible) { card.visible = true; card.node.style.visibility = ''; }
                // Rest tilt grows with distance from the centre; the dynamic swing pivots on the string.
                const swing = state.angle * Math.PI / 180, rz = clamp(d,-1.6,1.6) * config.tilt + state.angle;
                const rx = -Math.sign(d) * config.depth * Math.min(1,d * d);
                const x = cx + state.shift * scale - cardHeight / 2 * Math.sin(swing);
                const y = cy + d * spacing + cardHeight / 2 * (Math.cos(swing) - 1);
                card.node.style.transform = 'translate3d(' + (x - cardWidth / 2).toFixed(2) + 'px,' + (y - cardHeight / 2).toFixed(2) + 'px,0) rotateZ(' + rz.toFixed(3) + 'deg) rotateX(' + rx.toFixed(3) + 'deg)';
                const z = 10 - Math.round(Math.abs(d) * 2);
                if (z !== card.z) { card.z = z; card.node.style.zIndex = z; }
                card.rz = rz;
                // Strings run from card edge to card edge, under the pointed necks; the rest pose gives each strand its natural length.
                const reach = cardHeight / 2 - 1, restX = cx, restY = cy + d * spacing, restZ = clamp(d,-1.6,1.6) * config.tilt;
                ends[slot] = { top:attach(x,y,rz,rx,-reach),bottom:attach(x,y,rz,rx,reach),restTop:attach(restX,restY,restZ,rx,-reach),restBottom:attach(restX,restY,restZ,rx,reach),index };
            });
            strings.forEach((string,slot) => {
                const upper = ends[slot], lower = ends[(slot + 1) % slots], link = links[slot];
                const hide = () => { if (string.style.visibility !== 'hidden') string.style.visibility = 'hidden'; };
                link.draw = null;
                if (!upper || !lower || lower.index !== upper.index + 1) { link.geometry = null; hide(); return; }
                const [ax,ay] = upper.bottom, [bx,by] = lower.top, length = Math.max(0,Math.hypot(bx - ax,by - ay));
                link.geometry = [ax,ay,bx,by];
                if (!link.exists && link.alpha <= 0) { hide(); return; }
                const natural = Math.hypot(lower.restTop[0] - upper.restBottom[0],lower.restTop[1] - upper.restBottom[1]);
                // Gooey strand: it thins as it stretches past its rest length and while the chain is moving fast.
                const thin = clamp(Math.pow(natural / Math.max(1,length),1.5) * (1 - .55 * tension),.25,1.2);
                // Even width (the flares make the ends swell) following the pointer's distance, never thinner than a hairline;
                // its end colours hold over the stretch the neck stems cover. Reduced motion fades strands in and out.
                const hair = Math.min(1,1.2 / stringPixels), grown = hair + (1 - hair) * link.width;
                const opacity = link.alpha.toFixed(3);
                const angle = Math.atan2(ax - bx,by - ay) * 180 / Math.PI;
                if (string.style.visibility !== 'visible') string.style.visibility = 'visible';
                if (link.opacity !== opacity) { link.opacity = opacity; string.style.opacity = opacity; }
                string.style.transform = 'translate(' + ax.toFixed(2) + 'px,' + ay.toFixed(2) + 'px) rotate(' + angle.toFixed(3) + 'deg) scale(' + (thin * grown).toFixed(3) + ',' + (length / 100).toFixed(4) + ')';
                link.draw = { angle,width:thin * grown,grown };
            });
            // Necks: the narrow end is exactly as wide as the strand's end and the flare leans (skewX about its base) along the
            // strand's direction, so strand and neck join without a step or kink. No strand, no neck. Shorter while the chain moves fast.
            cards.forEach((card,slot) => {
                if (!card.visible) return;
                for (const [neck,key,link] of [[card.top,'topScale',links[(slot + slots - 1) % slots]],[card.bottom,'bottomScale',links[slot]]]) {
                    const draw = link.draw;
                    const value = draw ? 'skewX(' + clamp(card.rz - draw.angle,-40,40).toFixed(2) + 'deg) scale(' + draw.width.toFixed(3) + ',' + (draw.grown * (1 - tension)).toFixed(3) + ')' : 'scale(0)';
                    if (card[key] !== value) { card[key] = value; neck.style.transform = value; }
                }
            });
        }
        function text(name,index) {
            const project = projects[index];
            return name === 'index' ? String(index + 1).padStart(2,'0') : name === 'name' ? project.title : project[name];
        }
        // Labels change once the chain arrives, never once per passing card.
        function showLabels(index,instant = false) {
            shown = index;
            for (const [name,field] of Object.entries(fields)) {
                field.querySelectorAll('.is-leaving').forEach(node => node.remove());
                const previous = field.querySelector('.hanging-text'), value = text(name,index);
                if (previous?.textContent === value) continue;
                const next = element('span','hanging-text',value); field.append(next);
                if (!previous) continue;
                previous.classList.add('is-leaving');
                if (instant) { previous.remove(); continue; }
                const reduced = media.matches;
                const out = previous.animate(reduced ? [{ opacity:1 },{ opacity:0 }] : [{ opacity:1,transform:'none' },{ opacity:0,transform:'translateY(-30%) scale(1.12,.3)' }],{ duration:reduced ? 160 : 360,easing:'cubic-bezier(.55,0,.75,.4)',fill:'forwards' });
                const enter = next.animate(reduced ? [{ opacity:0 },{ opacity:1 }] : [{ opacity:0,transform:'translateY(30%) scale(1.12,.3)' },{ opacity:1,transform:'none' }],{ duration:reduced ? 200 : 420,delay:reduced ? 0 : 90,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards' });
                for (const animation of [out,enter]) { animations.add(animation); animation.finished.catch(() => {}).finally(() => animations.delete(animation)); }
                out.finished.then(() => previous.remove(),() => previous.remove());
            }
            const project = projects[index];
            cards.forEach((card,slot) => {
                const current = slot % count === index && card.index === model.target;
                card.node.classList.toggle('is-active',current);
                if (current) { card.node.removeAttribute('aria-hidden'); card.node.setAttribute('role','img'); card.node.setAttribute('aria-label',project.title); }
                else { card.node.setAttribute('aria-hidden','true'); card.node.removeAttribute('role'); card.node.removeAttribute('aria-label'); }
            });
        }
        function highlight() {
            const index = active();
            options.forEach((button,i) => button.setAttribute('aria-current',String(i === index)));
            const project = projects[index];
            status.textContent = (index + 1) + ' / ' + count + '：' + project.title + (project.category ? '，' + project.category : '');
        }
        // Target width from the pointer's distance to the gap between two cards (base px, so it scales with the stage).
        function reach(link) {
            if (!pointer || !link.geometry) return 0;
            const [ax,ay,bx,by] = link.geometry, dx = bx - ax, dy = by - ay;
            const t = clamp(((pointer.x - ax) * dx + (pointer.y - ay) * dy) / (dx * dx + dy * dy || 1),0,1);
            return clamp(1 - Math.hypot(pointer.x - ax - dx * t,pointer.y - ay - dy * t) / scale / LINK_REACH,0,1);
        }
        function updateLinks(seconds) {
            const reduced = media.matches;
            let busy = false;
            for (const link of links) {
                const target = link.target = reach(link);
                if (!link.exists && target > LINK_FORM_AT) { link.exists = true; link.width = reduced ? target : 0; }
                if (link.exists) {
                    if (reduced) link.width = target;
                    else link.width += (target - link.width) * (1 - Math.exp(-seconds / (target > link.width ? LINK_GROW : LINK_THIN)));
                    if (Math.abs(target - link.width) < .004) link.width = target;
                    if (target < LINK_BREAK_AT && link.width < LINK_BREAK_AT) { link.exists = false; if (!reduced) link.width = 0; }
                }
                const alpha = link.exists ? 1 : 0;
                link.alpha = reduced ? (alpha > link.alpha ? Math.min(alpha,link.alpha + seconds / LINK_FADE) : Math.max(alpha,link.alpha - seconds / LINK_FADE)) : alpha;
                if (!link.exists && link.alpha <= 0) link.width = 0;
                if ((link.exists && link.width !== target) || link.alpha !== alpha) busy = true;
            }
            return busy;
        }
        // Start the loop when a pointer change can form, move or break a strand.
        const linksNeedUpdate = () => links.some(link => link.exists || link.alpha > 0 || reach(link) > LINK_FORM_AT);
        function clearLinks() { links.forEach(link => { link.width = link.target = link.alpha = 0; link.exists = false; }); }
        function tick(time) {
            frame = 0;
            const seconds = last ? Math.min(.05,(time - last) / 1000) : 1 / 60; last = time;
            step(model,config,seconds);
            const done = settled(model);
            if (done) rest(model);
            const linking = updateLinks(seconds);
            render();
            if (shown !== active() && Math.abs(model.target - model.position) < .05 && Math.abs(model.velocity) < .5) showLabels(active());
            root.dataset.moving = String(!done);
            if ((!done || linking) && !disposed) frame = requestAnimationFrame(tick);
            else last = 0;
        }
        function start() {
            if (frame || disposed) return;
            if (!settled(model)) root.dataset.moving = 'true';
            frame = requestAnimationFrame(tick);
        }
        function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; root.dataset.moving = 'false'; }
        // Reduced motion: no travel or swing, the scene and labels cross-fade instead.
        function fade() {
            const animation = scene.animate([{ opacity:0 },{ opacity:1 }],{ duration:240,easing:'ease-out' });
            animations.add(animation); animation.finished.catch(() => {}).finally(() => animations.delete(animation));
        }
        function retarget(target,instant = false) {
            if (disposed) return;
            target = Math.round(target);
            const changed = target !== model.target;
            model.target = target; highlight();
            if (instant || media.matches) {
                if (changed && !instant) fade();
                rest(model); render(); showLabels(active(),instant || !changed); root.dataset.moving = 'false';
            } else start();
            if (changed) root.dispatchEvent(new CustomEvent('hangingchange',{ bubbles:true,detail:{ index:active(),item:{ ...projects[active()] } } }));
        }
        const goTo = (index,instant) => retarget(model.target + mod(Math.round(index),count) - active(),instant);
        const move = steps => retarget(model.target + steps);

        options.forEach((button,index) => {
            listen(button,'pointerenter',event => { if (config.hoverSwitch && event.pointerType === 'mouse') goTo(index); });
            listen(button,'click',() => goTo(index));
        });
        cards.forEach(card => listen(card.node,'click',() => { if (card.visible && card.index !== model.target) retarget(card.index); }));
        listen(root,'keydown',event => {
            const steps = { ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1 }[event.key];
            if (steps === undefined && !['Home','End'].includes(event.key)) return;
            event.preventDefault();
            if (event.key === 'Home') goTo(0); else if (event.key === 'End') goTo(count - 1); else move(steps);
            if (event.target.closest('.hanging-list')) options[active()].focus();
        });
        listen(root,'wheel',event => {
            if (!config.wheel || event.ctrlKey) return;
            event.preventDefault();
            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
            const delta = (Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX) * unit;
            if (event.timeStamp - wheelLast > 220) wheelSum = 0;
            wheelLast = event.timeStamp;
            if (event.timeStamp < wheelLock) return;
            wheelSum += delta;
            if (Math.abs(wheelSum) >= 40) { move(Math.sign(wheelSum)); wheelSum = 0; wheelLock = event.timeStamp + 140; }
        },{ passive:false });
        // A pointer sweeping past the chain pushes nearby cards like a breeze.
        listen(root,'pointermove',event => {
            const box = scene.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, time = event.timeStamp;
            const previous = pointer; pointer = { x,y,time };
            if (linksNeedUpdate()) start();
            if (!previous || media.matches || !config.breeze || disposed) return;
            const elapsed = Math.max(8,time - previous.time);
            if (elapsed > 120) return;
            const velocity = clamp((x - previous.x) / elapsed * 1000 / scale,-2400,2400), sigma = cardWidth * .9;
            let touched = false;
            cards.forEach((card,slot) => {
                if (!card.visible || Math.abs(card.depth) > 1.4) return;
                const dy = height / 2 + card.depth * spacing - y, dx = width * chainX - x;
                const weight = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)) * config.breeze / 100;
                if (weight < .01) return;
                const state = model.cards[slot];
                state.spin = clamp(state.spin - velocity * weight * .07,-220,220);
                state.drift = clamp(state.drift + velocity * weight * .07,-240,240);
                touched = true;
            });
            if (touched) start();
        });
        // A tap near a gap links it too; leaving lets every strand thin out and snap.
        listen(root,'pointerdown',event => {
            const box = scene.getBoundingClientRect();
            pointer = { x:event.clientX - box.left,y:event.clientY - box.top,time:event.timeStamp };
            if (linksNeedUpdate()) start();
        });
        listen(root,'pointerleave',() => { pointer = null; if (linksNeedUpdate()) start(); });
        // Switching to reduced motion ends travel and swing at once; a strand already fading keeps fading.
        listen(media,'change',() => { if (media.matches) { rest(model); showLabels(active(),true); root.dataset.moving = 'false'; } render(); });
        const observer = new ResizeObserver(measure); observer.observe(root);

        // Text off (default): labels and list are hidden, the chain re-centres; the live region still announces each project.
        function applyText() {
            const value = config.showText ? 'shown' : 'hidden';
            if (root.dataset.text === value) return;
            if (!config.showText && list.contains(document.activeElement)) root.focus();
            root.dataset.text = value;
            root.setAttribute('aria-label',config.showText ? '悬挂图片轮播，悬停或点击项目列表、上下方向键或滚轮切换项目' : '悬挂图片轮播，上下方向键或滚轮切换项目，也可点击上下露出的卡片');
        }
        const api = {
            update(next) {
                if (disposed) return;
                const previous = config.aspect;
                config = normalize({ ...config,...next });
                applyText();
                if (config.aspect !== previous) cards.forEach((card,slot) => sample(slot)); else paint();
                measure(); if (!settled(model)) start();
            },
            goTo:(index,options = {}) => goTo(index,options.instant),
            next:() => move(1), prev:() => move(-1),
            reset() { if (disposed) return; stop(); model.target = model.position = 0; rest(model); clearLinks(); highlight(); render(); showLabels(0,true); },
            settle() { if (disposed) return; stop(); rest(model); clearLinks(); render(); showLabels(active(),true); },
            getConfig:() => ({ ...config }),
            inspect:() => ({
                position:model.position,velocity:model.velocity,target:model.target,active:active(),shown,
                moving:Boolean(frame) && !settled(model),animating:Boolean(frame),reducedMotion:media.matches,disposed,
                links:links.map((link,slot) => ({ slot,width:link.width,target:link.target,exists:link.exists,alpha:link.alpha,visible:Boolean(link.geometry) })).filter(link => link.visible).map(({ visible,...link }) => link),
                cards:cards.filter(card => card.visible).map(card => {
                    const slot = Number(card.node.dataset.slot), state = model.cards[slot];
                    return { project:slot % count,depth:card.depth,angle:state.angle,spin:state.spin,shift:state.shift };
                }).sort((a,b) => a.depth - b.depth)
            }),
            destroy() {
                if (disposed) return;
                stop(); disposed = true; observer.disconnect();
                animations.forEach(animation => animation.cancel()); animations.clear();
                cleanups.forEach(cleanup => cleanup());
                root.replaceChildren(); root.removeAttribute('tabindex'); root.removeAttribute('role'); root.removeAttribute('aria-roledescription'); root.removeAttribute('aria-label');
                for (const name of ['card-width','card-height','radius','perspective','neck-width','neck-height','string-width']) root.style.removeProperty('--hanging-' + name);
                delete root.dataset.moving; delete root.dataset.text; delete root.libraryComponent;
            }
        };
        root.libraryComponent = api;
        root.dataset.moving = 'false';
        applyText(); highlight(); measure(); showLabels(0,true); paint();
        return api;
    }
    window.LibraryHangingCarousel = { defaults,aspects,mount,model:{ create:createModel,step,settled,rest,chainIndex,normalize } };
})();
