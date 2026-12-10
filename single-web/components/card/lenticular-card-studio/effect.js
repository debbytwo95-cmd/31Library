/* Lenticular image layers and a finite, input-driven spring. No idle animation. */
(() => {
    'use strict';
    const defaults = { width:280, tilt:26, perspective:850, pitch:3, sheen:0.55, stiffness:180, damping:22, radius:14 };
    const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
    function mount(root, options={}) {
        root.libraryComponent?.destroy();
        const original = root.getAttribute('style');
        const config = {...defaults}, media = matchMedia('(prefers-reduced-motion: reduce)');
        let images=[], dead=false, raf=0, last=0, pointer=null, x=0, y=0, vx=0, vy=0, tx=0, ty=0, frame=-1;
        const removers=[];
        root.classList.add('library-lenticular');
        root.tabIndex=0; root.setAttribute('role','group');
        root.setAttribute('aria-label','柱镜照片卡片；移动指针或触摸拖动倾斜，方向键调整视角，Home 或 Escape 回正');
        root.innerHTML='<div class="library-lenticular-card"><img class="library-lenticular-base" alt=""><img class="library-lenticular-next" alt=""><div class="library-lenticular-ridges"></div><div class="library-lenticular-spectrum"></div><div class="library-lenticular-glare"></div></div>';
        const card=root.firstElementChild, base=card.children[0], next=card.children[1];
        function on(node,type,fn,opts) { node.addEventListener(type,fn,opts);removers.push(() => node.removeEventListener(type,fn,opts)); }
        function paint() {
            card.style.transform=media.matches?'none':`rotateX(${-y*config.tilt}deg) rotateY(${x*config.tilt}deg)`;
            const position=clamp(x+1,0,2), index=Math.min(1,Math.floor(position));
            if(frame!==index) { base.src=images[index];next.src=images[index+1];frame=index; }
            const mix=position-index;
            card.style.setProperty('--lc-mix',mix*mix*(3-2*mix));
            card.style.setProperty('--lc-hue',(x*110+y*45)+'deg');
            card.style.setProperty('--lc-gx',(50+x*40)+'%');card.style.setProperty('--lc-gy',(50+y*40)+'%');
            card.style.setProperty('--lc-light',config.sheen*(0.16+Math.min(1,Math.hypot(x,y))*0.84));
            root.dataset.view=position.toFixed(3);root.dataset.moving=String(Boolean(raf));
        }
        function stop() { cancelAnimationFrame(raf);raf=0;last=0;vx=vy=0; }
        function tick(time) {
            const dt=last?Math.min((time-last)/1000,1/30):1/60;last=time;
            for(let i=0;i<4;i++) {
                vx+=((tx-x)*config.stiffness-vx*config.damping)*dt/4;
                vy+=((ty-y)*config.stiffness-vy*config.damping)*dt/4;
                x+=vx*dt/4;y+=vy*dt/4;
            }
            if(Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(vx),Math.abs(vy))<0.001) { x=tx;y=ty;stop();paint();return; }
            paint();raf=requestAnimationFrame(tick);
        }
        function aim(a,b) {
            if(dead) return;
            tx=clamp(a,-1,1);ty=clamp(b,-1,1);
            if(media.matches) { stop();x=tx;y=ty;paint(); }
            else if(!raf && (tx!==x || ty!==y)) { raf=requestAnimationFrame(tick);root.dataset.moving='true'; }
        }
        function release() {
            const held=pointer;pointer=null;
            if(held!==null && root.hasPointerCapture(held)) root.releasePointerCapture(held);
        }
        function reset() { if(dead)return;release();stop();tx=ty=x=y=0;paint(); }
        function point(e) {
            if(!e.isTrusted || (e.pointerType!=='mouse' && e.pointerId!==pointer))return;
            const b=root.getBoundingClientRect();aim((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1);
        }
        on(root,'pointermove',point);
        on(root,'pointerenter',e => { if(e.pointerType==='mouse') point(e); });
        on(root,'pointerdown',e => {
            if(!e.isTrusted || e.button!==0)return;
            if(e.pointerType!=='mouse') { pointer=e.pointerId;root.setPointerCapture(pointer);point(e); }
        });
        on(root,'pointerup',e => { if(e.pointerId===pointer) { release();aim(0,0); } });
        on(root,'pointercancel',() => { release();aim(0,0); });
        on(root,'lostpointercapture',() => { pointer=null;aim(0,0); });
        on(root,'pointerleave',e => { if(e.pointerType==='mouse')aim(0,0); });
        on(root,'keydown',e => {
            if(!e.isTrusted)return;
            const keys={ArrowLeft:[tx-0.35,ty],ArrowRight:[tx+0.35,ty],ArrowUp:[tx,ty-0.35],ArrowDown:[tx,ty+0.35],Home:[0,0],Escape:[0,0]};
            if(keys[e.key]) { e.preventDefault();aim(...keys[e.key]); }
        });
        on(root,'blur',() => { release();aim(0,0); });
        on(window,'blur',reset);on(document,'visibilitychange',() => { if(document.hidden)reset(); });
        on(media,'change',reset);
        function update(patch={}) {
            if(dead)return;
            for(const [key,lo,hi] of [['width',160,420],['tilt',0,45],['perspective',400,1600],['pitch',1,8],['sheen',0,1],['stiffness',60,400],['damping',12,40],['radius',0,40]]) {
                if(Number.isFinite(Number(patch[key]))) config[key]=clamp(Number(patch[key]),lo,hi);
            }
            if(Array.isArray(patch.images) && patch.images.length===3 && patch.images.some((src,i) => src!==images[i])) {
                images=patch.images.slice();frame=-1;
                images.forEach(src => { const image=new Image();image.src=src; });
            }
            if(images.length!==3) throw new Error('Lenticular Card requires three image URLs.');
            root.style.setProperty('--lc-width',config.width+'px');root.style.setProperty('--lc-perspective',config.perspective+'px');
            root.style.setProperty('--lc-pitch',config.pitch+'px');root.style.setProperty('--lc-radius',config.radius+'px');
            paint();
        }
        const api={ update,reset,inspect:() => ({x,y,target:[tx,ty],moving:Boolean(raf),reduced:media.matches,config:{...config,images:images.slice()}}),
            destroy() { if(dead)return;reset();dead=true;removers.forEach(off => off());if(original===null)root.removeAttribute('style');else root.setAttribute('style',original);if(root.libraryComponent===api)delete root.libraryComponent; }
        };
        update(options);root.libraryComponent=api;return api;
    }
    window.LibraryLenticular={defaults,mount};
})();
