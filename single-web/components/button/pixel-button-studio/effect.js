(() => {
    'use strict';
    const defaults = { label:'Get Started', mode:'hover', width:226, height:56, radius:28, gap:5, size:1.5, revealMs:500, beamSeconds:3, color:'#00ff44', color2:'#94ffb0', background:'#000000' };
    function mount(root, options = {}) {
        root.libraryComponent?.destroy();
        let config = {...defaults,...options}, frame = 0, last = 0, progress = 0, active = false, angle = 0, time = 0, dead = false, width = 0, height = 0, pixels = [], ripple = null;
        const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), media = matchMedia('(prefers-reduced-motion: reduce)'), events = [];
        let origin = {x:0,y:0}, paused = false, glow = 0;
        const visiblePixels = () => active || config.mode === 'always';
        function paintGlow() {
            root.style.setProperty('--pixel-glow-opacity',glow);
            root.style.setProperty('--pixel-beam-span',(72+216*glow)+'deg');
        }
        function listen(target, type, fn) { target.addEventListener(type,fn); events.push(() => target.removeEventListener(type,fn)); }
        function paint() {
            ctx.clearRect(0,0,width,height);
            const radius = Math.hypot(width,height) * progress;
            for (const pixel of pixels) {
                const distance = Math.hypot(pixel.x-origin.x,pixel.y-origin.y);
                const reveal = Math.max(0,Math.min(1,(radius-distance)/22));
                if (!reveal) continue;
                const shimmer = media.matches ? .65 : .3+.7*(.5+.5*Math.sin(time*.004+pixel.phase));
                let alpha = reveal*shimmer*pixel.opacity;
                if (ripple) alpha = Math.min(1,alpha+Math.max(0,1-Math.abs(Math.hypot(pixel.x-ripple.x,pixel.y-ripple.y)-ripple.age*.45)/12)*(1-ripple.age/700));
                ctx.globalAlpha = alpha; ctx.fillStyle = pixel.color;
                ctx.fillRect(pixel.x,pixel.y,config.size,config.size);
            }
            ctx.globalAlpha = 1;
        }
        function tick(now) {
            frame = 0; if (dead) return;
            const dt = Math.min(40,last ? now-last : 16); last=now; time+=dt;
            const shown = visiblePixels();
            glow=media.matches?Number(active):Math.max(0,Math.min(1,glow+(active?1:-1)*dt/250));
            paintGlow();
            progress = media.matches ? Number(shown) : Math.max(0,Math.min(1,progress+(shown ? 1 : -1)*dt/(shown ? config.revealMs : 320)));
            if (!media.matches) { angle=(angle+dt*360/(config.beamSeconds*1000))%360; root.style.setProperty('--pixel-angle',angle+'deg'); }
            if (ripple) { ripple.age+=dt; if(ripple.age>=700 || media.matches) ripple=null; }
            paint();
            if (!media.matches || progress !== Number(shown) || ripple) schedule(); else last=0;
        }
        function schedule() { if (!frame && !dead && !paused && !document.hidden) frame=requestAnimationFrame(tick); }
        function point(event) { const rect=root.getBoundingClientRect(); return event && !(event.type==='click' && event.detail===0) && Number.isFinite(event.clientX) ? {x:(event.clientX-rect.left)*width/rect.width,y:(event.clientY-rect.top)*height/rect.height} : {x:width/2,y:height/2}; }
        function activate(event) { if (!active) origin=point(event); active=true; root.setAttribute('data-active',''); schedule(); }
        function leave() { active=false; root.removeAttribute('data-active'); root.removeAttribute('data-pressed'); schedule(); }
        function reset() { cancelAnimationFrame(frame); frame=0; last=0; progress=Number(config.mode==='always'); active=false; glow=0; ripple=null; root.removeAttribute('data-active');root.removeAttribute('data-pressed');paintGlow();paint();if(!media.matches)schedule(); }
        function setPaused(value) { paused=Boolean(value);reset(); }
        function resize() {
            if (!root.clientWidth || !root.clientHeight) return;
            width=root.clientWidth;height=root.clientHeight;
            const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
            pixels=[];for(let y=3;y<height;y+=config.gap)for(let x=3;x<width;x+=config.gap){const seed=Math.abs(Math.sin(x*12.9898+y*78.233));pixels.push({x,y,phase:seed*30,opacity:.3+seed*.7,color:seed>.8?config.color2:config.color});}
            origin={x:width/2,y:height/2};paint();
        }
        function update(next) {
            const previousMode=config.mode;
            config={...config,...next};for(const key of ['width','height','radius','gap','size','revealMs','beamSeconds'])config[key]=Math.max(key==='radius'?0:.5,Number(config[key])||defaults[key]);
            config.mode=config.mode==='always'?'always':'hover';
            if(config.mode!==previousMode)progress=Number(visiblePixels());
            root.querySelector('.library-pixel-label').textContent=config.label||defaults.label;
            for(const key of ['width','height','radius'])root.style.setProperty('--pixel-'+key,config[key]+'px');
            for(const key of ['color','color2','background'])root.style.setProperty('--pixel-'+key,config[key]);
            resize();if(!media.matches)schedule();
        }
        listen(root,'pointerenter',e=>{if(e.pointerType!=='touch')activate(e);});
        listen(root,'pointerdown',e=>{if(e.button!==0)return;activate(e);root.setAttribute('data-pressed','');});
        listen(root,'pointerleave',leave);listen(root,'pointercancel',leave);
        listen(window,'pointerup',e=>{root.removeAttribute('data-pressed');if(e.pointerType==='touch')leave();});
        listen(root,'focus',()=>{if(root.matches(':focus-visible'))activate();});listen(root,'blur',leave);
        listen(root,'keydown',e=>{if(e.key===' '||e.key==='Enter')root.setAttribute('data-pressed','');});
        listen(root,'keyup',()=>root.removeAttribute('data-pressed'));
        listen(root,'click',e=>{if(media.matches)return;const pos=point(e);ripple={...pos,age:0};if(!active)origin=pos;progress=Math.max(progress,.12);schedule();});
        listen(window,'blur',reset);listen(document,'visibilitychange',reset);listen(media,'change',reset);
        const observer=new ResizeObserver(resize);observer.observe(root);
        const api={update,reset,setPaused,destroy(){dead=true;reset();observer.disconnect();events.forEach(off=>off());delete root.libraryComponent;},inspect(){return {active,progress,frame,angle,paused,pixels:pixels.length,ripple:!!ripple,reduced:media.matches,config:{...config}};}};
        root.libraryComponent=api;progress=Number(config.mode==='always');update(config);return api;
    }
    window.LibraryPixelButton={defaults,mount};
})();
