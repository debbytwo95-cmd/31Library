const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const dir=path.resolve('single-web/components/gallery/depth-field-studio');
const esbuild=require(path.join(dir,'node_modules/esbuild'));
function load(entry){const result=esbuild.buildSync({entryPoints:[path.join(dir,entry)],bundle:true,write:false,format:'cjs',platform:'node'});const module={exports:{}};vm.runInNewContext(result.outputFiles[0].text,{module,exports:module.exports,console});return module.exports;}
const model=load('components/depth-model.ts'),renderer=load('components/depth-renderer.ts');
const tracks=model.createTracks(36,12,96), viewport={width:1200,height:800}, layout={depth:96,imageSize:3.8,origin:'center'};
test('empty entrance introduces planes separately and cached geometry remains independent',()=>{
  const initial=tracks.map(t=>model.sampleTrack(t,{travel:0,rotation:0},viewport,{...layout,emptyStart:true}));
  assert.ok(initial.every(p=>p.opacity===0&&p.size===0));
  const arrivals=tracks.map(t=>103-t.delay).sort((a,b)=>a-b),gaps=arrivals.slice(1).map((a,i)=>a-arrivals[i]);
  assert.ok(Math.max(...gaps)/Math.min(...gaps)<2,'balanced arrival intervals');
  let first=model.sampleTrack(tracks[0],{travel:103-tracks[0].delay+1,rotation:0},viewport,{...layout,emptyStart:true});
  assert.ok(first.opacity>0&&first.opacity<0.1);
  const copy=model.createTracks(36,12,96);copy[0].x=999;assert.notEqual(model.createTracks(36,12,96)[0].x,999);
});
test('screen rotation preserves radius for wide and tall viewports with strong depth growth',()=>{
  for(const viewport of [{width:1200,height:600},{width:400,height:800}]){
    for(const track of tracks.slice(0,6)){
      const a=model.sampleTrack(track,{travel:35,rotation:0},viewport,layout),b=model.sampleTrack(track,{travel:35,rotation:117},viewport,layout);
      const radius=p=>Math.hypot(p.left+p.size/2-viewport.width/2,p.top+p.size/2-viewport.height/2);
      assert.ok(Math.abs(radius(a)-radius(b))<1e-7);
      const at=phase=>model.sampleTrack(track,{travel:103*phase-track.delay+103,rotation:0},viewport,layout);
      assert.ok(at(.9).size>at(.15).size*20);
      assert.ok(at(.95).opacity>=.999,'foreground remains opaque before exit');
    }
  }
});
test('scroll impulse rises smoothly and integrates consistently across frame rates',()=>{
  const step=model.smoothScrollTravel(1,0,1/60);assert.ok(step.velocity>0&&step.velocity<1);assert.ok(step.travel>0&&step.travel<1/60);
  const integrate=hz=>{let impulse=1,velocity=0,travel=0;for(let i=0;i<hz*3;i++){const s=model.smoothScrollTravel(impulse,velocity,1/hz);impulse=s.remaining;velocity=s.velocity;travel+=s.travel;}return {travel,velocity};};
  const a=integrate(60),b=integrate(144);assert.ok(Math.abs(a.travel-b.travel)<1e-10);assert.ok(a.velocity<.001);
});
test('DOM renderer preserves intrinsic boxes and only writes transforms and opacity in frames',()=>{
  const writes=[];const image={naturalWidth:600,naturalHeight:900,style:new Proxy({setProperty(k,v){writes.push(k);this[k]=v;}},{set(target,k,v){writes.push(k);target[k]=v;return true;}})};
  renderer.prepareDepthImage(image);assert.equal(image.style['--depth-image-width'],'100px');assert.equal(image.style['--depth-image-height'],'150px');
  writes.length=0;for(let travel=0;travel<150;travel+=2)renderer.renderDepthFrame([image],[tracks[0]],{travel,rotation:travel},viewport,layout);
  assert.ok(writes.includes('transform'));assert.ok(writes.every(key=>key==='transform'||key==='opacity'));
  assert.equal(image.style['--depth-image-width'],'100px');
});
