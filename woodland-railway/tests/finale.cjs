'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const R=vm.runInNewContext(fs.readFileSync(require.resolve('../dist/finale-track.js'),'utf8')+'\nfinaleRail');
const grid=Array(9).fill(null),remaining={line:2,bend:4,cross:1};
let count=0,short=0;
function continuous(run){
  const step=0.02;
  for(let d=0;d<run.length;d+=step){
    const a=run.sample(d),b=run.sample(d+step);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-step)<1e-5,'rail joint at '+d);
    assert.ok(Math.cos(a.angle-b.angle)>0.999,'tangent at '+d);
  }
}
// Grow only the next unconnected cell. A tile outside the train's path cannot affect the result.
function search(){
  const run=R.trace(grid);
  if(run.loop){
    if(!run.win){short++;return;}
    count++;
    assert.equal(grid.filter(Boolean).length,7);
    assert.equal(run.steps.length,8);
    assert.equal(run.steps.filter(i=>grid[i].kind==='cross').length,2);
    assert.ok(R.start<R.red&&R.red<run.bell&&run.bell<run.length);
    continuous(run);
    return;
  }
  const i=run.gap;
  if(i<0||grid[i])return;
  for(const kind of Object.keys(remaining)){
    if(!remaining[kind])continue;
    remaining[kind]--;
    for(let rot=0;rot<({line:2,bend:4,cross:1})[kind];rot++){
      grid[i]={kind,rot};search();
    }
    remaining[kind]++;grid[i]=null;
  }
}
search();
assert.equal(count,3);
assert.ok(short>0);
// A closed railway elsewhere must never choose the starting point.
const box=Array(54).fill(null);
for(const [i,rot] of [[0,1],[1,2],[10,3],[9,0]])box[i]={kind:'bend',rot};
assert.equal(R.fromStation(box),null);
const stop=31;
for(const [rot,next] of [22,32,40,30].entries()){
  box[stop]={kind:'station',rot};
  box[next]={kind:'line',rot:rot%2};
  const run=R.fromStation(box),p=run.sample(run.start);
  assert.equal(run.station,stop);
  assert.deepEqual(Array.from(run.steps),[stop,next]);
  assert.equal(run.loop,false);
  assert.ok(Math.hypot(p.x,p.z-R.size/2)<1e-8);
  assert.ok(Math.cos(p.angle-(1-rot)*Math.PI/2)>0.999);
  box[next]=null;
}
box[stop]=null;
assert.equal(R.fromStation(box),null);

// The arrow also chooses which way around the loop to travel.
for(const [i,rot] of [[20,1],[22,2],[31,3],[29,0]])box[i]={kind:'bend',rot};
box[30]={kind:'line',rot:1};
for(const rot of [1,3]){
  box[21]={kind:'station',rot};
  const run=R.fromStation(box);
  assert.ok(run.loop);
  assert.equal(run.steps[1],rot===1?22:20);
  continuous(run);
}
box[22]={kind:'house'};
assert.equal(R.fromStation(box).loop,false);

// Enter a loop through a turnout. The feeder line must not repeat on later laps.
box.fill(null);
box[31]={kind:'station',rot:0};
box[22]={kind:'fork',rot:1};
for(const [i,rot] of [[21,0],[12,1],[14,2],[23,3]])box[i]={kind:'bend',rot};
box[13]={kind:'line',rot:1};
const feeder=R.fromStation(box);
assert.ok(feeder.loop&&feeder.loopStart>0);
continuous(feeder);
const lap=feeder.length-feeder.loopStart;
const a=feeder.sample(feeder.loopStart+0.4),b=feeder.sample(feeder.length+lap*7+0.4);
assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-8);
box[31]=null;
box[13]={kind:'station',rot:3};
box[22]={kind:'branch',rot:1};
assert.deepEqual(Array.from(R.fromStation(box).steps),[13,12,21,22]);
box[22].kind='fork';
assert.equal(R.fromStation(box).loop,true);
// The border and paint must stay centered through the shoulders and tip.
function checkArrow(stem,exit){
  const path=R.piece(0,0,stem,exit);
  for(const inset of [false,true]){
    const points=R.arrowOutline(path,inset),mid=(points.length-1)/2;
    const tip=path.at(path.length-(inset?0.17:0.08));
    assert.ok(Math.hypot(points[mid].x-tip.x,points[mid].z-tip.z)<1e-8);
    for(let i=0;i<mid;i++){
      const a=points[i],b=points[points.length-1-i];
      const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
      // Recover arc length from the displacement along the entry axis.
      const start=path.at(0),r=R.size/2;
      const forward=(x-start.x)*Math.cos(start.angle)-(z-start.z)*Math.sin(start.angle);
      const d=stem%2===exit%2?forward:r*Math.asin(forward/r);
      const p=path.at(d);
      assert.ok(Math.hypot(x-p.x,z-p.z)<1e-8,'arrow center');
      assert.ok(Math.abs((a.x-b.x)*Math.cos(p.angle)-(a.z-b.z)*Math.sin(p.angle))<1e-8,'arrow width');
    }
  }
}
// Facing-point switches use the first pair, which also drives the visible arrow.
// Both arms must merge into the stem when the train approaches from behind.
for(const [kind,side] of [['leftFork',3],['fork',1]]){
  const diverted=R.turnout(kind).toggle;
  assert.equal(R.turnout(diverted).toggle,kind);
  for(let rot=0;rot<4;rot++){
    const shift=dir=>(rot+dir)%4,stem=shift(2);
    const neighbor=dir=>22+[-9,1,9,-1][dir];
    for(const [state,exit] of [[kind,shift(0)],[diverted,shift(side)]]){
      box.fill(null);
      box[22]={kind:state,rot};
      box[neighbor(stem)]={kind:'station',rot};
      for(const arm of [shift(0),shift(side)])box[neighbor(arm)]={kind:'line',rot:arm%2};
      checkArrow(stem,exit);
      assert.equal(R.pairs(box[22])[0][1],exit);
      assert.deepEqual(Array.from(R.fromStation(box).steps),[neighbor(stem),22,neighbor(exit)]);
      for(const arm of [shift(0),shift(side)]){
        const merge=R.trace(box,[22,arm]);
        assert.deepEqual(Array.from(merge.steps),[22,neighbor(stem)]);
      }
    }
  }
}
// Replay the gift flight at 120 Hz. The station's headings cross the pi boundary.
const fly=vm.runInNewContext(fs.readFileSync(require.resolve('../dist/finale-train.js'),'utf8')+'\nflyChristmasTrain',{
  ease(t){const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u);}
});
const parked=[0,2.23,4,5.77].map((offset,i)=>{
  const d=R.start-offset,h=i?0.42:0.56,a=R.left.at(d-h),b=R.left.at(d+h);
  return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:Math.atan2(a.z-b.z,b.x-a.x)};
});
for(let frame=180;frame<=420;frame++){
  const cars=parked.map(({x,z,angle})=>({
    position:{x,y:0.271,z},rotation:{y:angle},scale:{setScalar(x){this.x=x;}}
  }));
  fly(cars,frame/120);
  cars.forEach(({position:p,rotation,scale},i)=>{
    if(i){
      const front=cars[i-1],dx=front.position.x-p.x,dz=front.position.z-p.z;
      assert.ok(Math.hypot(dx,dz)/scale.x>(i===1?1.75:1.6),'collapsed coupling at '+frame);
      assert.ok(Math.cos(front.rotation.y-rotation.y)>0.6,'opposing cars at '+frame);
    }
    if(frame===420){
      const target=parked[i];
      assert.ok(Math.hypot(p.x-target.x,p.y-0.271,p.z-target.z)<1e-8);
      assert.ok(Math.cos(rotation.y-target.angle)>0.999999);
      assert.equal(scale.x,1);
    }
  });
}
console.log('Finale: three solutions, stations, mirrored switches, continuous laps and train landing OK.');
