window.SidebarDesign = {
    id:'audio', team:'Audio workspace', dark:true,
    prompt:'深色音频工作台，点击合成 25 秒本地音乐，音色、播放、暂停、拖动和倍速联动，结束停止。',
    create({root, find, all, action, listen, menu, close, icon, brand, avatar, logo, button, tool, badge, text, row, nav, heading, account, toggle, ring, header, body, footer}) {
        const voices=['Sienna','Marcus','Finn'], styles=['US · Conversational','UK · Narration','AU · Editorial'];
        const lengths=[3,20,24,13,9,17,13,4,6,3,4,4,11,16,9,12,23,21,4,20,25,14,8,18,15,5,7,5,4,4,10,15,10,10,23,21,5,19,26,16,8,19,17,6,7,7,4,3,8,13,10,9,21,21,6,18,26,17,7,19,18,7,8,8,5];
        let voice=0,engine=0,speed=1,position=11,start=0,ctx,node,buffer,frame=0,playing=false,disposed=false,request=0;
        const duration=25;
        function seconds(){return playing?Math.min(duration,position+(ctx.currentTime-start)*speed):position;}
        function paint(){
         const t=seconds();
         find('.elapsed').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
         find('input[type=range]').value=t;
         all('.wave i').forEach((bar,i)=>bar.classList.toggle('heard',i/lengths.length<t/duration));
         find('.credit small').textContent=voices[voice]+' · '+Number(speed.toFixed(2)).toLocaleString('en-US',{minimumFractionDigits:1})+'×';
         if (root.dataset.playing !== String(playing)) action('play').innerHTML=icon(playing?'pause-01':'play-03');
         action('play').setAttribute('aria-label',playing?'Pause music':'Play music');
         root.dataset.playing=String(playing);
        }
        function stop(){
         request++;
         position=seconds();playing=false;
         cancelAnimationFrame(frame);
         if(node){node.onended=null;node.stop();node.disconnect();node=null;}
         paint();
        }
        function synth(){
         const rate=22050,b=ctx.createBuffer(1,duration*rate,rate),samples=b.getChannelData(0);
         const notes=[60,64,67,71,67,64,62,69,65,69,72,76,72,69,67,64];
         for(let i=0;i<samples.length;i++){
            const t=i/rate,beat=Math.floor(t/.375),phase=t% .375,f=440*Math.pow(2,(notes[beat%16]-69)/12);
            const envelope=Math.min(1,phase/.012)*Math.exp(-phase*8)*Math.min(1,(duration-t)/.15);
            samples[i]=envelope*(.12*Math.sin(2*Math.PI*f*t)+(.018+voice*.014)*Math.sin(4*Math.PI*f*t))+
              .037*Math.sin(2*Math.PI*(beat%16<8?130.813:87.307)*t)*Math.min(1,t/.05,(duration-t)/.15);
         }return b;
        }
        async function play(){
         if(playing){stop();return;}
         const ticket=++request;
         try{
         ctx ||= new AudioContext();
         await ctx.resume();
         if(disposed||request!==ticket)return;
         buffer ||= synth();if(position>=duration)position=0;
         node=ctx.createBufferSource();node.buffer=buffer;node.playbackRate.value=speed;node.connect(ctx.destination);
         start=ctx.currentTime;playing=true;
         node.onended=()=>{node.disconnect();node=null;position=duration;playing=false;cancelAnimationFrame(frame);paint();};
         node.start(0,position);
         function tick(){paint();if(playing)frame=requestAnimationFrame(tick);}
         tick();
         }catch{playing=false;find('.credit small').textContent='Audio unavailable';}
        }
        function choose(i,preview){
         const resume=playing;stop();voice=i;buffer=null;position=0;
         all('[data-do=voice]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
         paint();if(preview||resume)play();
        }
        const html=header(logo(11,true),tool('layout-left','compact','Collapse sidebar'))+
        body(button('create',icon('plus-01')+'Create audio<kbd>Cmd N</kbd>','create')+
        nav([['waveform','Text to speech'],['microphone-01','Voice changer'],['globe-01','Dubbing',badge('Beta')],['layers-03','Projects','<small>14</small>']])+
        '<hr>'+heading('VOICE LIBRARY',tool('plus-01','library','Choose voice'))+
        voices.map((name,i)=>button('voice',avatar(i)+text(name,styles[i])+icon('play-03'),'sb-row','aria-pressed="'+(!i)+'"')).join('')+
        heading('ENGINES',tool('audio-settings-01','engines','Choose engine'))+
        row('engine',brand(),'ElevenLabs','<small>Default</small>')+row('engine',brand('google-cloud'),'Google Cloud','<small>Standby</small>'))+
        footer('<div class="sb-card player"><div class="sb-line">'+tool('play-03','play','Play music')+'<div class="credit">'+text('Opening credits','Sienna · 1.0×')+'</div>'+tool('dot-horizontal','speed','Playback speed')+'</div><label class="wave">'+lengths.map(n=>'<i style="height:'+n+'px"></i>').join('')+'<input type="range" min="0" max="25" step=".05" value="11" aria-label="Playback position"></label><div class="sb-line sb-mono"><span class="elapsed">00:11</span>00:25</div></div>'+
        button('credits',ring(38,'#bda480')+text('38k of 100k credits')+avatar('account'),'sb-account'));
        function setEngine(i){engine=i;all('[data-do=engine]').forEach((el,j)=>el.querySelector('small').textContent=i===j?'Default':'Standby');}
        return {html,init(){
         icon('pause-01');paint();
         listen(find('input[type=range]'),'input',e=>{const t=Number(e.target.value),resume=playing;stop();position=t;paint();if(resume&&t<duration)play();});
         listen(document,'visibilitychange',()=>{if(document.hidden)stop();});
         listen(window,'pagehide',stop);
        },actions:{play,pause:stop,voice(el){choose(all('[data-do=voice]').indexOf(el),true);},create(el){menu(el,voices,i=>choose(i,true),'Preview a voice');},library(el){menu(el,voices,i=>choose(i,false));},engines(el){menu(el,['ElevenLabs','Google Cloud'],setEngine,'Default engine');},engine(el){setEngine(all('[data-do=engine]').indexOf(el));},speed(el){menu(el,['0.75×','1.0×','1.25×','1.5×'],i=>{const resume=playing;stop();speed=[.75,1,1.25,1.5][i];paint();if(resume)play();},'Playback speed');},credits(el){menu(el,['38,000 used','62,000 available'],()=>{},'Monthly credits');}},destroy(){disposed=true;stop();ctx?.close().catch(()=>{});}};
    }
};
