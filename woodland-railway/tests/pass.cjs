'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const rail=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/pass-track.js'),'utf8')+'\npassRail');
const {start,reach,point,route,park,dock,edge,initial}=rail;
const above=point(start(true),true,false),below=point(start(false),false,false);
assert.ok(Math.hypot(above.x-below.x,above.z-below.z)<1e-9);

// Check both directions, including the joins of the two tangent bends.
for(const upper of [false,true])for(const freight of [false,true]){
  let prev=point(-21,upper,freight);
  for(let s=-20.99;s<21;s+=0.01){
    const p=point(s,upper,freight);
    assert.ok(Math.abs(Math.hypot(p.x-prev.x,p.z-prev.z)-0.01)<1e-6);
    assert.ok(Math.cos(p.angle-prev.angle)>0.9999);
    assert.ok((p.x-prev.x)*Math.cos(p.angle)-(p.z-prev.z)*Math.sin(p.angle)>0.0099);
    prev=p;
  }
}
assert.ok(park+1.4<dock&&park-rail.engineGap-0.79>-dock);
const offsets=[0,-rail.engineGap,...rail.flatOffsets];
const tooLong=route({stage:0,levers:[false,true],tiles:[1,-1]},true);
assert.equal(tooLong.result,'long');
const inbound=s=>point(s,true,true);
assert.equal(inbound(tooLong.to).x,park);
let last=rail.chassis(inbound,tooLong.to,0.72);
for(let i=1;i<offsets.length;i++){
  last=rail.follow(inbound,last,i===1?0.49:0.853,offsets[i-1]-offsets[i],i===1?0.96:0.64);
}
const rearDistance=reach(true)+last.d-0.853;
assert.ok(rearDistance>0&&rearDistance<rail.tongue,'Tail must visibly block the switch');

// The tips must meet both outlets exactly. The heel stays fixed and
// the selected running rails use the same gauge as the actual wheels.
for(const side of [-1,1])for(const offset of [-0.45,0.45]){
  const heel=rail.blade(side,0,offset,0);
  for(const setting of [0,0.25,0.5,0.75,1]){
    const h=rail.blade(side,0,offset,setting);
    assert.ok(Math.hypot(h.x-heel.x,h.z-heel.z)<1e-8);
  }
  for(const upper of [false,true]){
    for(let i=0;i<=24;i++){
      const u=i*rail.tongue/24;
      const blade=rail.blade(side,u,offset,Number(upper));
      const wheel=point(side*(reach(upper)-u),upper,false);
      assert.ok(Math.abs(blade.x-wheel.x-offset*Math.sin(wheel.angle))<1e-8);
      assert.ok(Math.abs(blade.z-wheel.z-offset*Math.cos(wheel.angle))<1e-8);
    }
  }
}

// Try both the short train and the three-wagon consist through each bend.
for(const freight of [false,true]){
  const sample=s=>point(s,true,freight);
  const previous=[];
  for(let d=start(true);d<=reach(true)+8;d+=0.02){
    let car=rail.chassis(sample,d,0.72);
    for(let i=0;i<(freight?3:1);i++){
      const spacing=offsets[i]-offsets[i+1],rear=i?0.64:0.96;
      const next=rail.follow(sample,car,i?0.853:0.49,spacing,rear);
      const a=rail.hitch(car,-rear),b=rail.hitch(next,0.63);
      assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-(spacing-rear-0.63))<0.00011);
      if(previous[i]!==undefined)assert.ok(next.d-previous[i]>0.017&&next.d-previous[i]<0.023);
      previous[i]=next.d;
      car=next;
    }
  }
}

// Exhaust reachable board states. The two rails are interchangeable.
const key=s=>[s.stage,...s.levers,...s.tiles.slice().sort()].join(',');
const seen=new Set(),queue=[[initial(),0]],outcomes=new Set();
let minimum=Infinity;
while(queue.length){
  const [s,n]=queue.shift();
  if(seen.has(key(s)))continue;
  seen.add(key(s));
  for(let i=0;i<2;i++){
    const levers=s.levers.slice();levers[i]=!levers[i];
    queue.push([{...s,levers},n+1]);
    for(let dest=-1;dest<4;dest++){
      if(dest===s.tiles[i]||dest>=0&&s.tiles.includes(dest))continue;
      const tiles=s.tiles.slice();tiles[i]=dest;queue.push([{...s,tiles},n+1]);
    }
  }
  for(const long of s.stage===2?[false]:[true,false]){
    const trip=route(s,long);
    assert.ok(trip.to>trip.from);
    const {result}=trip;outcomes.add(result);
    if(result==='gap')assert.ok(!s.tiles.includes(trip.slot));
    if(!['park','pass','home'].includes(result))continue;
    assert.equal(result,['park','pass','home'][s.stage]);
    assert.equal(long,s.stage===1);
    if(long){
      assert.deepEqual(Array.from(s.tiles).sort(),[2,3]);
      assert.ok(s.levers.every(v=>!v));
    }else{
      assert.ok(s.tiles.includes(s.stage===0?0:1));
      assert.ok(s.levers[s.stage===0?0:1]);
    }
    if(s.stage===2){
      const stop=point(trip.to,trip.upper,long);
      assert.ok(Math.abs(stop.x-rail.plaza.x)<1e-9,'Stop at the visible Christmas tree');
      assert.equal(stop.z,rail.line);
      minimum=Math.min(n+1,minimum);
    }
    else queue.push([{...s,stage:s.stage+1},n+1]);
  }
}
assert.equal(seen.size,3*4*11);
assert.equal(minimum,10);
assert.deepEqual([...outcomes].sort(),['gap','home','long','meet','park','pass','switch']);
console.log('Pass: '+seen.size+' states, '+minimum+' moves minimum, no bypass and all four setbacks reachable.');
