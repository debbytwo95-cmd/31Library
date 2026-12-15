/* CurvedCarousel reference: https://framer.com/m/CurvedCarousel-6Vfn6S.js@CFLWGhRLCdNq6k2tnwOY
 * Canvas projection adapted to an isolated native runtime for Vue and standalone delivery. */
(() => {
    'use strict';
    const defaults = { curve:.4,cardWidth:250,cardHeight:340,gap:36,radius:14,momentum:92,showCaptions:true,showNumbers:true,captionSize:14,numberSize:12,captionPadding:14,captionFade:.55 };
    const mod = (x,n) => (x % n + n) % n;
    const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
    function mount(root,config = {},items = []) {
        root.libraryComponent?.destroy();
        let p = { ...defaults,...config },offset = 0,velocity = 0,frame = 0,last = 0,pointer = null,dead = false,inView = true;
        let width = 1,height = 1,w,h,pitch,total,density,projection,atlas,images = [];
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.setAttribute('aria-hidden','true');
        const list = document.createElement('ul');list.className = 'curved-sr';
        items.forEach(item => { const li = document.createElement('li');li.textContent = item.title;list.append(li); });
        root.replaceChildren(canvas,list);root.tabIndex = 0;root.setAttribute('role','region');root.setAttribute('aria-roledescription','carousel');root.setAttribute('aria-label','曲面轮播；左右拖拽或方向键浏览，Home 复位，Escape 停止');
        const media = matchMedia('(prefers-reduced-motion: reduce)'), removers = [];
        function on(target,type,fn,opts) { target.addEventListener(type,fn,opts);removers.push(() => target.removeEventListener(type,fn,opts)); }
        function draw() {
            if (dead || !atlas || !total) return;
            const dpr = Math.min(2,devicePixelRatio || 1);
            if(canvas.width !== Math.round(width*dpr)) canvas.width = Math.round(width*dpr);
            if(canvas.height !== Math.round(height*dpr)) canvas.height = Math.round(height*dpr);
            ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
            for(let x=0;x<projection.length/4;x++) {
                const i=x*4,source=mod(projection[i]-offset,total),span=projection[i+1],first=Math.min(span,total-source),dest=first/span;
                ctx.drawImage(atlas,source*density,0,first*density,atlas.height,x,projection[i+2],dest+.12,projection[i+3]);
                if(first<span)ctx.drawImage(atlas,0,0,(span-first)*density,atlas.height,x+dest,projection[i+2],1-dest+.12,projection[i+3]);
            }
        }
        function rebuild() {
            if(dead) return;
            width=Math.max(1,root.clientWidth);height=Math.max(1,root.clientHeight);
            const scale=Math.min(1,Math.max(120,width*.64)/p.cardWidth,Math.max(110,height-150)/p.cardHeight);
            w=Math.max(80,p.cardWidth*scale);h=Math.max(90,p.cardHeight*scale);pitch=w+Math.max(8,p.gap*scale);total=Math.max(1,items.length*pitch);
            density=Math.min(2,8192/total,2048/h);atlas=document.createElement('canvas');atlas.width=Math.max(1,Math.round(total*density));atlas.height=Math.max(1,Math.round(h*density));
            const a=atlas.getContext('2d');a.setTransform(density,0,0,density,0,0);
            items.forEach((item,i) => {
                const x=i*pitch;a.save();a.beginPath();a.roundRect(x,0,w,h,clamp(p.radius,0,Math.min(w,h)/2));a.clip();a.fillStyle='#18181c';a.fillRect(x,0,w,h);
                const image=images[i];if(image?.naturalWidth) { const cover=Math.max(w/image.naturalWidth,h/image.naturalHeight),cw=w/cover,ch=h/cover;a.drawImage(image,(image.naturalWidth-cw)/2,(image.naturalHeight-ch)/2,cw,ch,x,0,w,h); }
                if(p.showCaptions || p.showNumbers) {
                    const inset=Math.min(p.captionPadding,w/4),fadeHeight=Math.max(92,inset+Math.max(p.captionSize,p.numberSize)+38),fade=a.createLinearGradient(0,h-fadeHeight,0,h);
                    fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(1,'rgba(0,0,0,'+p.captionFade+')');a.fillStyle=fade;a.fillRect(x,h-fadeHeight,w,fadeHeight);a.fillStyle='#fff';a.textBaseline='bottom';
                    if(p.showCaptions) { a.font='500 '+p.captionSize+'px '+getComputedStyle(root).fontFamily;a.textAlign='left';const limit=Math.max(1,w-inset*2-(p.showNumbers?Math.max(25,p.numberSize*2+8):0));let label=item.title;while(label.length>1 && a.measureText(label).width>limit)label=label.slice(0,-1);if(label!==item.title)label+='…';a.fillText(label,x+inset,h-inset,limit); }
                    if(p.showNumbers) { a.font='400 '+p.numberSize+'px '+getComputedStyle(root).fontFamily;a.textAlign='right';a.fillText(String(i+1).padStart(2,'0'),x+w-inset,h-inset); }
                }a.restore();
            });
            projection=new Float64Array(Math.ceil(width)*4);const half=Math.max(260,width/2),bend=clamp(p.curve,0,1.5),perspective=Math.max(900,width*1.15),lift=Math.min(bend*120,Math.max(0,(height-h)/2+16)),arc=x=>x*(1+bend*.2*(x/half)**2);
            for(let col=0;col<Math.ceil(width);col++) { const x=col-width/2,n=(x+.5)/half,projected=perspective/(perspective+bend*210*n*n),i=col*4;projection[i]=arc(x)+w/2;projection[i+1]=arc(x+1)-arc(x);projection[i+2]=height/2-lift*n*n-h*.5*projected;projection[i+3]=h*projected; }
            draw();root.dataset.ready=String(images.length===items.length);
        }
        function stop() { cancelAnimationFrame(frame);frame=0;velocity=0;last=0;const id=pointer?.id;pointer=null;root.classList.remove('is-dragging');if(id!=null && root.hasPointerCapture(id))root.releasePointerCapture(id); }
        function tick(now) { frame=0;if(dead || document.hidden || !inView || media.matches)return stop();const dt=last?Math.min(.04,(now-last)/1000):1/60;last=now;velocity*=Math.pow(clamp(p.momentum/100,.7,.98),dt*60);offset=mod(offset+velocity*dt,total);draw();if(Math.abs(velocity)>.1)frame=requestAnimationFrame(tick);else stop(); }
        on(root,'pointerdown',e => { if(e.button!==0 || !e.isPrimary)return;stop();pointer={ id:e.pointerId,x:e.clientX,time:performance.now() };root.setPointerCapture(e.pointerId);root.classList.add('is-dragging'); });
        on(root,'pointermove',e => { if(pointer?.id!==e.pointerId)return;const now=performance.now(),dx=e.clientX-pointer.x;offset=mod(offset+dx,total);velocity=clamp(.35*velocity+.65*dx/(Math.max(8,now-pointer.time)/1000),-2200,2200);pointer.x=e.clientX;pointer.time=now;draw(); });
        on(root,'pointerup',e => { if(pointer?.id!==e.pointerId)return;const v=performance.now()-pointer.time>100 || media.matches?0:velocity;stop();velocity=v;if(Math.abs(v)>.1)frame=requestAnimationFrame(tick); });
        ['pointercancel','lostpointercapture'].forEach(type => on(root,type,() => { if(pointer)stop(); }));
        on(root,'keydown',e => { if(!['ArrowLeft','ArrowRight','Home','Escape'].includes(e.key))return;e.preventDefault();stop();if(e.key==='Home')offset=0;else if(e.key!=='Escape')offset=mod(offset+(e.key==='ArrowLeft'?pitch:-pitch),total);draw(); });
        on(root,'blur',stop);on(window,'blur',stop);on(document,'visibilitychange',() => {if(document.hidden)stop();});on(media,'change',stop);
        const resize=new ResizeObserver(rebuild);resize.observe(root);const intersection=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView)stop();});intersection.observe(root);
        const api={update(next){p={...p,...next};stop();rebuild();},reset(){stop();offset=0;draw();},settle:stop,resume:draw,getConfig:()=>({...p}),getState:()=>({offset,velocity,dragging:!!pointer,animating:!!frame,destroyed:dead}),destroy(){if(dead)return;stop();dead=true;resize.disconnect();intersection.disconnect();removers.forEach(fn=>fn());root.replaceChildren();root.removeAttribute('tabindex');delete root.libraryComponent;}};
        root.libraryComponent=api;rebuild();
        Promise.all(items.map(item=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=item.src;}))).then(result=>{if(!dead){images=result;rebuild();}});
        document.fonts.ready.then(()=>{if(!dead)rebuild();});return api;
    }
    window.LibraryCurved={defaults,mount};
})();
