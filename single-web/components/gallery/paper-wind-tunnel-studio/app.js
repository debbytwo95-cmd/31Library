(() => {
  const $=id=>document.getElementById(id),root=$('paper-tunnel'),stage=$('preview-panel');
  const cover=document.documentElement.hasAttribute('data-cover');
  // Eight photos from the shared assets/images library, cycled across the sheets (card i uses photo i mod 8).
  const photos=['yellow-lily-sky','white-flower-motion-blur','orange-petals-macro','face-orange-petals-blur',
    'pink-petals-motion-blur','doves-orange-silhouette','peach-flower-blur','red-flower-motion-blur']
    .map(name=>new URL('../../../../assets/images/'+name+'.jpg',location.href).href);
  const effect=mountPaperWindTunnel(root,cover?{autoplay:false}:{},photos),initial=effect.getConfig();
  const controls=[...document.querySelectorAll('.tunnel-controls input')],cleanup=[];
  const themeColor=()=>stage.dataset.theme==='dark'?'#18181c':'#ffffff';
  let delivery;
  function listen(target,type,handler){target.addEventListener(type,handler);cleanup.push(()=>target.removeEventListener(type,handler));}
  function format(value){return String(Math.round(value*10)/10);}
  function sync(){
    const config=effect.getConfig();
    controls.forEach(input=>{
      if(input.type==='checkbox')input.checked=config[input.id];else input.value=config[input.id];
      if(input.type==='range'){
        input.style.setProperty('--progress',(config[input.id]-Number(input.min))/(Number(input.max)-Number(input.min))*100+'%');
        const output=$(input.id+'-value');output.value=format(config[input.id])+' '+output.dataset.unit;
      }
    });
    $('state').textContent=root.dataset.renderer!=='WebGL'?'WebGL2 不可用':root.dataset.trail==='true'?'WebGL2':'WebGL2 · 无指针气流';delivery?.refresh();
  }
  controls.forEach(input=>listen(input,'input',()=>{
    effect.update({[input.id]:input.type==='range'?Number(input.value):input.type==='checkbox'?input.checked:input.value});sync();
  }));
  listen($('reset'),'click',()=>{effect.update({...initial,background:themeColor()});effect.reset();sync();});
  document.querySelectorAll('[data-stage-theme]').forEach(button=>listen(button,'click',()=>{
    stage.dataset.theme=button.dataset.stageTheme;
    document.querySelectorAll('[data-stage-theme]').forEach(other=>{other.classList.toggle('selected',other===button);other.setAttribute('aria-pressed',String(other===button));});
    effect.update({background:themeColor()});sync();
  }));
  async function embed(url,type){
    const bytes=new Uint8Array(await LibraryDelivery.read(url,true));let binary='';
    for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    return 'data:'+type+';base64,'+btoa(binary);
  }
  function prompt(){
    const config=effect.getConfig();
    return '实现 Paper Wind Tunnel · 纸片风洞：使用 Vue3 + Vite 工作台和独立的 WebGL2（GLSL ES 3.00）运行时，复刻 Unicorn Studio 场景「IN FOCUS (Remix)」https://www.unicorn.studio/edit/Jqjy4l5giucW6nTLi0IE 的背景动效，不含原场景中央的 IN FOCUS 文字层。'
      +'由下至上：1) 纯色背景 #ffffff（深色主题 #18181c）。'
      +'2) Paper Wind Tunnel：三个通道。Cursor Trail 为 128×80 RGBA16F 乒乓纹理，xy 为气流速度、zw 为累计推力；每 1/60 秒一步：按自身速度平流（src=uv-v/aspect*.0167），十字五点扩散（中心 .6、四邻各 .1，偏移 1.5 纹素），速度乘 mix(.94,.99,trailDecay)、推力乘 mix(.97,.997,trailDecay)；指针本步移动线段 ab 以 exp(-d²/r²)（r=mix(.08,.6,trailRadius)，宽高比校正）注入 clamp(ab*60,8)*.04 的速度，推力 += 速度*.0167，速度上限 4、推力上限 1.5；指针坐标为 0–1、y 向上。'
      +'Paper Cards 用 gl_VertexID 生成 cardCount 张纸，每张 10×10 网格、两三角形，深度测试、双面、预乘混合 ONE/ONE_MINUS_SRC_ALPHA 画到透明缓冲：time=uTime*.01（uTime 每帧 += speed，按 60 帧／秒），travel=time*mix(.08,.8,flySpeed)+(i+hash(i)*.6)/count，t=fract(travel)，每轮按 seed 重排角度和半径；angle=(fract(i*.618034)+(hash-.5)*scatter*.3)*TAU+swirl*t*1.5π，ringRadius=mix(1,5,radius)，纵深 depth=farZ*(nearZ/farZ)^t（nearZ=max(ring*.7,.4)，farZ=nearZ*mix(3,20,depth)），x 乘 mix(1,aspect,.6)，FOCAL 1.7 透视、near .05 far 120；纸片尺寸 mix(.4,2.4,cardSize)，宽高按 sqrt(照片宽高比) 保持面积；风场为三维值噪声 turbulence（频率 mix(.7,.08,windScale)，流速 vec3(.37,-.23,.61)*time*mix(0,1.5,gustSpeed)），漂移 *windStrength*2.5，翻转 pitch/yaw=噪声*tumble*1.2π，roll=sin(2angle)*fan*-.8+噪声*tumble*.6π；按圆柱弧长卷曲（曲率 噪声*bend*5/尺寸），边缘抖动 flutter*尺寸*.3；气流按纸片屏幕位置采样，乘 trackMouse*exp(-((t-mouseDepth)*2.8)²)，推力 *pushStrength*4 平移纸片，速度倾斜并加大卷曲。'
      +'片元：textureGrad 取照片（翻面时为纸背色 *mix(1,照片,.12)），光源 normalize(-.35,.55,.75)，shade=mix(1,.45+.6*wrap,shading)，高光 pow(…,16)*.12*shading；开头 10% 淡入（smoothstep(0,.1,t)），结尾 .86–.97 用交错梯度噪声抖动丢弃淡出；边缘按像素足迹抗锯齿。Composite 将预乘纸片叠在背景上。'
            +'3) Chromatic abb.：Radial，Blue/Green（r 取中心加权平均，g 取左、b 取右），Blend 开（8 次采样、交错梯度噪声抖动），Spread '+config.aberration+'%（偏移=amount*dir*.03*mDist），Mix radius '+config.aberrationRadius+'% 反转：mDist=max(0,.5-max(0,1-dist*4*(1-mixRadius)))，dist 为宽高比校正后到中心的距离。'
      +'4) 2D SDF Shape 的 Viewport 形状：sd=sdBox(uv-.5,.5)-.0025，st=(uv-.5)*aspect/1.2，折射偏移=st/sd（|sd| 至少 .0025）*(refraction-.5)*色散系数（r mix(.01,.008,dispersion)、g .01、b mix(.01,.012,dispersion)），在 ±.2、±.4 个 fwidth(sd) 处共采样 5 次平均，refraction='+config.refraction+'%、dispersion='+config.dispersion+'%。'
      +'当前参数 '+JSON.stringify(config)+'；speed 为原图层 Speed 百分比，其余百分比与原面板一一对应，cardCount 为 8–24 张。八张照片使用仓库 assets/images 的 yellow-lily-sky、white-flower-motion-blur、orange-petals-macro、face-orange-petals-blur、pink-petals-motion-blur、doves-orange-silhouette、peach-flower-blur、red-flower-motion-blur，按 i mod 8 分配，上传时 flipY 并生成 mipmap。'
      +'用户要求持续飞行：详情与交付 autoplay=true，提供「持续飞行」开关，关闭后只在指针停留或按住时运动，移出回到首帧；索引封面 autoplay=false，只在真实鼠标移入时运动，移出回到首帧。不加入自动演示、虚拟光标或模拟输入。reset 清空时间与气流并暂停，replay 从首帧播放。支持触屏按住拖动（保留纵向滚动）、取消、失焦、页面隐藏与离开视口时暂停，减少动态效果时停止飞行和气流、只显示静止画面。'
      +'mountPaperWindTunnel(root,config,images) 提供 update、getConfig、reset、replay、play、pause、destroy；多实例互不影响，销毁时释放 RAF、事件、观察器、帧缓冲、纹理与程序；需要 WebGL2，指针气流需要 EXT_color_buffer_float，不支持时省略气流。独立代码只包含 .library-paper-tunnel 容器、隔离 CSS 与初始化，内嵌八张照片，不依赖网络。';
  }
  if(cover)listen(root,'click',()=>parent.postMessage({type:'library:cover-open'},location.origin));
  else delivery=mountLabWorkbench({
    id:'paper-wind-tunnel',title:'Paper Wind Tunnel · 纸片风洞',clear:effect.reset,
    async bundle(){
      const snapshot=effect.getConfig();
      const [css,embedded]=await Promise.all([
        LibraryDelivery.read(new URL('component.css',location.href).href),Promise.all(photos.map(src=>embed(src,'image/jpeg')))
      ]);
      const serialize=value=>JSON.stringify(value).replaceAll('<','\\u003c');
      return {html:'<div class="library-paper-tunnel" role="group" aria-label="纸片风洞：照片纸片从远处飞向镜头，指针扫过时推动纸片"></div>',css,background:snapshot.background,prompt:prompt(),
        js:'/* Photos: 31Library assets/images; rights retained by original creators. */\n(() => {\nconst mountPaperWindTunnel = '+mountPaperWindTunnel.toString()+';\nconst images = '+serialize(embedded)+';\ndocument.querySelectorAll(".library-paper-tunnel").forEach(root => mountPaperWindTunnel(root,'+serialize(snapshot)+',images));\n})();'};
    },
    prompt
  });
  if(!cover)listen($('preview-tab'),'click',()=>effect.play());
  if(!cover)listen($('replay-animation'),'click',()=>{if($('preview-panel').hidden)$('preview-tab').click();effect.replay();sync();});
  const destroy=effect.destroy;effect.destroy=()=>{cleanup.splice(0).forEach(remove=>remove());destroy();};sync();
})();
