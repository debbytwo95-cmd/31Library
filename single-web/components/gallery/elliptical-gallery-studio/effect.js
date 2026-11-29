/* Face-on images moving through an elliptical orbit, after the Melius hero orbit. */
(() => {
    'use strict';
    const defaults=Object.freeze({count:17,speed:8,spread:88,ellipse:31.3,size:20,depth:40.7,blur:2.2,autoplay:true,direction:-1,intro:true});
    const limits={count:[6,24],speed:[2,24],spread:[50,94],ellipse:[15,40],size:[8,20],depth:[0,50],blur:[0,5]};
    // Card proportions of the reference orbit, used for cards without an image ratio.
    const ratios=[9/16,1,16/9,.746,.748,16/9,9/16,.798,.75,2/3,9/16,16/9,9/16,1,16/9,9/16,16/9];
    const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
    const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    // The reference eases once per 16 ms frame; scale that rate to the real frame time.
    const blend=(rate,ms)=>1-Math.pow(1-rate,ms/16);
    // Card width on melius.com: 124.8px on a 900px canvas (13.9%). The default is widened to 20% on request.
    const REFERENCE_SIZE=13.9;
    const REVEAL_MS=1143,HOVER_MS=340,FLING_MAX=6,HOLD_MS=1500;
    function normalize(input={}){
        const config={...defaults,...input};
        for(const [key,[min,max]] of Object.entries(limits))config[key]=Number.isFinite(Number(config[key]))?clamp(Number(config[key]),min,max):defaults[key];
        config.count=Math.round(config.count);config.autoplay=Boolean(config.autoplay);config.intro=Boolean(config.intro);config.direction=Number(config.direction)===1?1:-1;
        return config;
    }
    function normalizeItems(items){
        return (Array.isArray(items)?items:[]).filter(item=>item&&typeof item.src==='string'&&item.src)
            .map(item=>({src:item.src,alt:String(item.alt||''),ratio:Number(item.ratio)>0?clamp(Number(item.ratio),.2,5):0}));
    }
    // The reference orbit fills the viewport. Its 1440x900 layout is scaled by canvas height (k = height / 900):
    // a 96px top band and 24px bottom band, radii and card width follow the height, the horizontal radius
    // follows the width (44%, at most 700px). The perspective distance (1400px) scales with k.
    // A narrow portrait canvas (under 700px wide, at least 1.2x as tall) uses the phone layout: 10 of 17 cards,
    // a horizontal radius of 105% of the width (at most 480px) running past the edges, and 164px cards.
    function geometry(width,height,config){
        // The phone layout keeps the reference 164px cards at the default width and scales with the width setting.
        const compact=width<700&&height>=width*1.2,k=Math.max(height,1)/900,spread=config.spread/88,size=config.size/defaults.size;
        let rx,base,top,bottom,center;
        if(compact){
            const c=Math.min(1,height/840);
            rx=Math.min(width*1.05,480)*spread;base=Math.min(164*c,width*.44)*size;top=104*c;bottom=height-16*c;center=top+(bottom-top)*.47;
        }else{
            base=height*config.size/100;top=96*k;bottom=height-24*k;center=(top+bottom)/2;
            // Side cards (scale .72, up to 1.5x wide) stay 12px inside the canvas.
            rx=Math.min(width*config.spread/200,700*spread,width/2-base*1.5*.36-12);
        }
        rx=Math.max(1,rx);
        const perspective=clamp(config.depth/100*(rx/k)/633.6,0,.5),near=.72/(1-perspective),far=.72/(1+perspective);
        // Front cards keep their full height above the bottom band, back cards below the top band.
        const front=Math.max(1,Math.min(height*config.ellipse/100,bottom-center-base*1.4*near/2));
        const back=Math.max(1,Math.min(front*.84,center-top-base*1.4*far/2));
        return {rx,front,back,base,top,bottom,center:center-height/2,perspective,compact,count:compact?Math.max(4,Math.round(config.count*10/17)):config.count};
    }
    // state: ratio, reveal (0-1 entrance), hover (0-1 progress), lift (largest hover scale) and an optional geometry.
    function project(index,phase,config,width,height,state={}){
        const g=state.geometry||geometry(width,height,config),reveal=state.reveal??1,ratio=state.ratio||ratios[index%ratios.length];
        const angle=phase+index/g.count*Math.PI*2+(1-reveal)*1.2,z=Math.cos(angle),front=z>0;
        const eased=easeInOut(clamp(state.hover||0,0,1)),depth=Math.min(1,(z+1)/2+eased),soft=!front&&depth<=.98;
        const w=g.base*clamp(.85*ratio,1,1.5),h=Math.min(w/ratio,w*1.4);
        return {x:Math.sin(angle)*g.rx*(.35+.65*reveal),y:g.center+z*(front?g.front:g.back)*reveal,scale:.72/(1-z*g.perspective)*(1+((state.lift||1)-1)*eased),width:w,height:h,z,
            opacity:(.35+.65*depth)*reveal,blur:soft?(1-depth)*config.blur:0,saturation:soft?.6+.4*depth:1,layer:front?150+Math.round(z*40):10+Math.round(depth*40)};
    }
    // Front cards grow up to 30%, back cards up to 70%, below the top band and 12px inside the other edges, as in the
    // reference. A lifted card stays under 30% of the canvas height, widened in proportion for cards wider than the reference.
    function liftLimit(p,width,height,config=defaults){
        const g=geometry(width,height,config),w=p.width*p.scale/2,h=p.height*p.scale/2,x=width/2+p.x,y=height/2+p.y;
        return Math.max(1,Math.min(p.z>0?1.3:1.7,.3*Math.max(1,config.size/REFERENCE_SIZE)*height/(2*h),(y-g.top)/h,(height-12-y)/h,(x-12)/w,(width-12-x)/w));
    }
    // Images cycle through the cards. When one card is left over, the last card would repeat the first card's
    // image right beside it on the orbit, so it takes the middle image instead.
    const imageIndex=(index,count,length)=>length>2&&index===count-1&&index%length===0?Math.floor(length/2):index%length;
    const instances=new WeakMap();
    function mount(root,input={},items=[]){
        instances.get(root)?.destroy();
        const events=new AbortController(),media=matchMedia('(prefers-reduced-motion: reduce)');
        let config=normalize(input),list=normalizeItems(items),cards=[],phase=.22,velocity=0,frame=0,previous=0,active=-1,drag=null,moved=false,pointer='mouse';
        let entrance=config.intro&&!media.matches?0:1,reveal=entrance,held=null,paused=!config.autoplay,suspended=false,visible=true,destroyed=false,width=0,height=0;
        const oldTab=root.getAttribute('tabindex'),oldLabel=root.getAttribute('aria-label'),oldRole=root.getAttribute('role');
        root.tabIndex=0;root.setAttribute('role','group');root.setAttribute('aria-label','椭圆环绕图片；左右键旋转，空格暂停或继续，Home 复位');
        const on=(node,type,fn,options={})=>node.addEventListener(type,fn,{...options,signal:events.signal});
        // Counter-clockwise (-1) moves the front of the orbit from left to right, as in the reference.
        const cruise=()=>-config.direction*config.speed*Math.PI/180;
        function running(){return !paused&&!suspended&&visible&&!document.hidden&&!media.matches;}
        function animating(){return reveal<1||velocity!==0||(running()&&active<0&&!drag)||cards.some((card,i)=>card.hover!==(i===active?1:0));}
        function stop(){cancelAnimationFrame(frame);frame=0;previous=0;}
        // Hold the entrance while the host page is still fading in around the gallery (at most 1.5s).
        function hold(){
            const pending=(document.getAnimations?.()||[]).filter(animation=>{
                const target=animation.effect?.target;
                return target&&target!==root&&target.contains?.(root)&&animation.playState==='running'&&Number.isFinite(animation.effect.getComputedTiming?.().endTime);
            });
            held=pending.length?Promise.race([Promise.all(pending.map(animation=>animation.finished.catch(()=>{}))),new Promise(done=>setTimeout(done,HOLD_MS))])
                .then(()=>{held=false;previous=0;schedule();}):false;
        }
        function state(card){return {ratio:card.ratio,reveal,hover:card.hover,lift:card.lift};}
        function render(){
            if(destroyed)return;
            root.dataset.phase=phase.toFixed(4);root.dataset.playing=String(running());
            const g=geometry(width,height,config);
            cards.forEach((card,index)=>{
                const p=project(index,phase,config,width,height,{...state(card),geometry:g}),style=card.node.style;
                const filter=p.blur>0?`blur(${p.blur.toFixed(2)}px) saturate(${p.saturation.toFixed(3)})`:'none';
                style.width=p.width.toFixed(2)+'px';style.height=p.height.toFixed(2)+'px';
                style.transform=`translate(-50%,-50%) translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) scale(${p.scale.toFixed(3)})`;
                style.opacity=p.opacity.toFixed(3);style.zIndex=index===active?'300':String(p.layer);
                if(filter!==card.filter){card.filter=filter;style.filter=filter;}
                card.node.dataset.active=String(index===active);
            });
        }
        function tick(now){
            frame=0;if(destroyed)return;
            const dt=previous?Math.min(64,now-previous):16;previous=now;
            if(reveal<1){if(held===null)hold();if(!held){entrance=Math.min(1,entrance+dt/REVEAL_MS);reveal=1-Math.pow(1-entrance,3);}}
            if(!drag){
                const target=running()&&active<0?cruise():0;
                velocity+=(target-velocity)*blend(active>=0?.12:.025,dt);
                if(Math.abs(target-velocity)<1e-4)velocity=target;
                phase=(phase+velocity*dt/1000)%(Math.PI*2);
            }
            cards.forEach((card,i)=>{const goal=i===active?1:0;card.hover=media.matches?goal:clamp(card.hover+(goal?dt:-dt)/HOVER_MS,0,1);});
            render();
            if(animating())frame=requestAnimationFrame(tick);else previous=0;
        }
        function schedule(){if(destroyed||suspended||!visible||document.hidden||frame||!animating())return;previous=performance.now();frame=requestAnimationFrame(tick);}
        function size(){const rect=root.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);}
        // Crossing into the phone layout changes the number of cards.
        function measure(){if(destroyed)return;size();if(cards.length!==geometry(width,height,config).count)build();render();}
        function select(index){
            if(active===index)return;
            if(index>=0&&cards[index].hover===0)cards[index].lift=liftLimit(project(index,phase,config,width,height,{...state(cards[index]),hover:0}),width,height,config);
            active=index;
            if(media.matches){cards.forEach((card,i)=>card.hover=i===index?1:0);render();}else schedule();
        }
        function clearDrag(){const id=drag?.id;drag=null;root.removeAttribute('data-dragging');if(id!=null&&root.hasPointerCapture(id))root.releasePointerCapture(id);}
        function settle(){active=-1;cards.forEach(card=>card.hover=0);}
        function pause(){paused=true;velocity=0;stop();settle();render();}
        function resume(){if(destroyed)return;paused=false;render();schedule();}
        function reset(){clearDrag();paused=true;phase=.22;velocity=0;entrance=reveal=1;settle();stop();render();}
        function build(){
            active=-1;clearDrag();
            const total=geometry(width,height,config).count;
            cards=Array.from({length:total},(_,index)=>{
                const item=list.length?list[imageIndex(index,total,list.length)]:null,node=document.createElement('button');
                node.type='button';node.className='elliptical-card';node.dataset.index=String(index);
                node.setAttribute('aria-label',(item?.alt||'图片 '+(index+1))+'，暂停或继续旋转');
                const card={node,ratio:item?.ratio||ratios[index%ratios.length],hover:0,lift:1,filter:''};
                if(item){
                    const image=document.createElement('img');image.alt='';image.draggable=false;image.decoding='async';
                    // Without a given ratio, take the image's own proportions once it loads.
                    if(!item.ratio)on(image,'load',()=>{if(image.naturalWidth&&image.naturalHeight){card.ratio=image.naturalWidth/image.naturalHeight;render();}},{once:true});
                    image.src=item.src;node.append(image);
                }
                return card;
            });
            root.replaceChildren(...cards.map(card=>card.node));
        }
        function cardIndex(target){const card=target?.closest?.('.elliptical-card');return card&&root.contains(card)?Number(card.dataset.index):-1;}
        function update(next={},nextItems){
            if(destroyed)return;
            const previousAutoplay=config.autoplay;config=normalize({...config,...next});
            if(previousAutoplay!==config.autoplay)paused=!config.autoplay;
            if(nextItems)list=normalizeItems(nextItems);
            clearDrag();settle();
            size();if(cards.length!==geometry(width,height,config).count||nextItems)build();
            render();if(!running())velocity=0;stop();schedule();
        }
        on(root,'pointerover',event=>{if(event.pointerType!=='touch'&&!drag)select(cardIndex(event.target));});
        on(root,'pointerleave',event=>{if(event.pointerType!=='touch'&&!drag)select(-1);});
        // Pointer focus is handled by hover and taps; keyboard focus lifts the card.
        on(root,'focusin',event=>{if(event.target.matches?.(':focus-visible')??true)select(cardIndex(event.target));});
        on(root,'focusout',event=>{if(!root.contains(event.relatedTarget))select(-1);});
        on(root,'pointerdown',event=>{
            if(event.button!==0||drag)return;
            pointer=event.pointerType||'mouse';
            if(pointer==='touch'&&cardIndex(event.target)<0)select(-1);
            moved=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,time:performance.now(),horizontal:pointer!=='touch'};
        });
        on(root,'pointermove',event=>{
            if(!drag||drag.id!==event.pointerId)return;
            if(event.pointerType==='mouse'&&event.buttons===0){endDrag(event);return;}
            const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
            if(!drag.horizontal){if(Math.max(Math.abs(dx),Math.abs(dy))<=6)return;if(Math.abs(dy)>=Math.abs(dx)){clearDrag();schedule();return;}drag.horizontal=true;}
            if(!moved&&Math.abs(dx)>6){moved=true;root.setPointerCapture(event.pointerId);root.dataset.dragging='true';select(-1);}
            if(moved){
                const now=performance.now(),step=(event.clientX-drag.lastX)/(1.2*geometry(width,height,config).rx);
                phase+=step;velocity=clamp(step/Math.max(8,now-drag.time)*1000,-FLING_MAX,FLING_MAX);drag.time=now;render();
            }
            drag.lastX=event.clientX;
        });
        // A released drag keeps its speed and eases back to the cruise speed; a held pointer releases without a fling.
        function endDrag(event){
            if(drag?.id!==event.pointerId)return;
            if(moved&&(performance.now()-drag.time>80||media.matches))velocity=0;
            clearDrag();schedule();
        }
        function cancelDrag(event){if(drag?.id!==event.pointerId)return;moved=true;velocity=0;clearDrag();select(-1);schedule();}
        on(root,'pointerup',endDrag);on(window,'pointerup',endDrag);
        on(root,'pointercancel',cancelDrag);on(window,'pointercancel',cancelDrag);
        on(root,'lostpointercapture',()=>{if(drag&&moved){clearDrag();schedule();}});
        on(root,'click',event=>{
            if(moved&&event.detail!==0){moved=false;return;}
            const index=cardIndex(event.target);if(index<0)return;
            // Touch has no hover: the first tap lifts a card, a second tap releases it.
            if(pointer==='touch'&&event.detail!==0){select(active===index?-1:index);return;}
            if(paused)resume();else pause();
        });
        on(root,'keydown',event=>{
            if(!['ArrowLeft','ArrowRight','Home','Escape',' '].includes(event.key))return;
            if(event.key===' '&&event.target!==root)return;
            event.preventDefault();
            if(event.key==='Home'||event.key==='Escape')reset();
            else if(event.key===' '){if(paused)resume();else pause();}
            else{pause();phase+=event.key==='ArrowRight'?.2:-.2;render();}
        });
        function suspend(){clearDrag();suspended=true;velocity=0;stop();settle();render();}
        function wake(){suspended=false;render();schedule();}
        on(window,'blur',suspend);on(window,'pagehide',suspend);on(window,'focus',wake);on(window,'pageshow',wake);
        on(document,'visibilitychange',()=>{if(document.hidden)suspend();else wake();});
        on(media,'change',()=>{velocity=0;if(media.matches){entrance=reveal=1;cards.forEach((card,i)=>card.hover=i===active?1:0);}stop();render();schedule();});
        const resize=new ResizeObserver(measure);resize.observe(root);
        const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
            visible=Boolean(entries.at(-1)?.isIntersecting);if(!visible){clearDrag();velocity=0;stop();}render();schedule();
        }):null;intersection?.observe(root);
        const api={update,reset,pause,resume,getConfig:()=>({...config}),destroy(){
            if(destroyed)return;clearDrag();destroyed=true;stop();events.abort();resize.disconnect();intersection?.disconnect();root.replaceChildren();
            for(const [name,value] of [['tabindex',oldTab],['aria-label',oldLabel],['role',oldRole]])if(value===null)root.removeAttribute(name);else root.setAttribute(name,value);
            root.removeAttribute('data-phase');root.removeAttribute('data-playing');root.removeAttribute('data-dragging');instances.delete(root);
        }};
        size();build();render();schedule();instances.set(root,api);root.libraryComponent=api;return api;
    }
    window.LibraryEllipticalGallery={defaults,normalize,geometry,project,liftLimit,mount};
})();
