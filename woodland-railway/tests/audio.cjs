'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

// Use a controllable audio clock so lock-screen races don't depend on a sound device.
class Control extends EventTarget{
  hidden=false;
  attrs=new Set();
  setAttribute(){}
  toggleAttribute(key,value){if(value)this.attrs.add(key);else this.attrs.delete(key);}
  hasAttribute(key){return this.attrs.has(key);}
  querySelectorAll(){return [];}
  fire(name){this.dispatchEvent(new Event(name));}
}
const document=new Control(),window=new Control(),button=new Control(),start=new Control();
const mixer=new Control(),canvas={dataset:{level:'snow'}};
mixer.hidden=start.hidden=true;
document.getElementById=id=>{assert.equal(id,'startSound');return start;};
let ctx,allowed=false,contexts=0;
const intervals=new Set(),timeouts=new Set();
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
window.AudioContext=class extends Control{
  constructor(){super();ctx=this;contexts++;this.currentTime=0;this.state='suspended';}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)};}
  createBufferSource(){return {connect:node=>node,start(){},stop(){}};}
  createBiquadFilter(){return {frequency:{},Q:{},connect(){}};}
  createGain(){return {gain:param(),connect(){},disconnect(){}};}
  createDynamicsCompressor(){return {threshold:{},ratio:{},knee:{},connect(){}};}
  suspend(){this.state='suspended';return Promise.resolve();}
  close(){this.state='closed';return Promise.resolve();}
  resume(){
    if(!allowed)return new Promise(()=>{});
    this.state='running';return Promise.resolve();
  }
};
const audio=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/audio.js'),'utf8')+
  '\ncreateRailwayAudio(canvas,button,mixer)',{
    canvas,button,mixer,document,window,railSamples:[],
    railwayScore:{themes:{snow:{bpm:110}},play(){}},
    setInterval:fn=>{intervals.add(fn);return fn;},clearInterval:fn=>intervals.delete(fn),
    setTimeout:fn=>{timeouts.add(fn);return fn;},clearTimeout:fn=>timeouts.delete(fn)
  });
function visibility(hidden){
  document.hidden=hidden;
  document.fire('visibilitychange');
}
async function retry(){
  assert.equal(timeouts.size,1);
  const [fn]=timeouts;timeouts.delete(fn);fn();
  await Promise.resolve();
}

async function test(){
  audio.setPhase('footprints');
  audio.restore();
  assert.ok(audio.waiting&&!start.hidden);
  allowed=true;
  assert.equal(audio.wake(),true,'First press must not skip the intro');
  await Promise.resolve();
  assert.ok(!audio.waiting&&start.hidden);
  assert.equal(intervals.size,1);
  assert.equal(audio.wake(),false);
  assert.equal(intervals.size,1);

  visibility(true);
  assert.equal(intervals.size,0);
  assert.equal(ctx.state,'suspended');
  visibility(false);
  window.fire('pageshow');window.fire('focus');
  await Promise.resolve();
  assert.equal(intervals.size,1,'Only one scheduler after overlapping events');
  allowed=false;
  ctx.state='interrupted';ctx.fire('statechange');
  assert.equal(intervals.size,0);
  allowed=true;
  await retry();
  assert.equal(intervals.size,1);

  window.fire('focus');
  await retry();await retry();
  assert.equal(contexts,2,'Rebuild only after the clock stays frozen');
  assert.equal(intervals.size,1);
  visibility(true);allowed=false;visibility(false);
  await retry();await retry();
  assert.equal(audio.waiting,false,'Do not block gameplay after a lock');
  allowed=true;
  assert.equal(audio.wake(),true,'Recovery press must not skip the scene');
  await Promise.resolve();
  assert.equal(intervals.size,1);
  button.fire('click');
  visibility(true);visibility(false);window.fire('focus');
  assert.equal(intervals.size,0,'Keep user mute across unlock');
  assert.equal(timeouts.size,0);
  console.log('Audio: startup, unlock, interruptions, clock recovery and mute OK.');
}
test().catch(error=>{console.error(error);process.exitCode=1;});
