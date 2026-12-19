'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8');
const rail = vm.runInNewContext(read('moon-track')+'\n'+read('star-track')+'\nstarRail');
const {board,stock,accepts,trace,fork,spin,fit,centers} = rail;
const tiles = board();
assert.equal(spin(fork),fork);
assert.equal(fit(tiles,11,fork),fork);
assert.equal(trace(tiles).gap,10);
assert.deepEqual(Array.from(tiles.keys()).filter(i=>accepts(i,fork)),[11,12,13]);
assert.equal(accepts(6,0),false);

// Enumerate each reachable route once, filling only the current gap. A
// discarded piece away from the route cannot change which car arrives first.
const outcomes = new Set(), wins = [];
function explore(straights,bends,y) {
  const t=trace(tiles);
  const gap=t.back?t.back.gap:t.gap;
  if(t.direct) outcomes.add('engine');
  if(t.bump&&!t.back) outcomes.add('bounce');
  if(t.back) {
    outcomes.add('return');
    for(let d=t.stop-3.5;d<=t.stop;d+=0.1) {
      const a=t.sample(d),b=t.reverse(d);
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-6);
      assert.ok(Math.cos(a.angle-b.angle)>0.9999);
    }
    if(t.win)wins.push(t);
  }
  if(!accepts(gap,0)||tiles[gap]!==-1)return;
  for(const type of [0,1,2,3,4,5,fork]){
    if(!accepts(gap,type))continue;
    const s=straights-(type<2),b=bends-(type>=2&&type!==fork),f=y-(type===fork);
    if(Math.min(s,b,f)<0)continue;
    tiles[gap]=type;
    explore(s,b,f);
    tiles[gap]=-1;
  }
}
explore(stock.filter(t=>t<2).length,stock.filter(t=>t>=2&&t<6).length,stock.filter(t=>t===fork).length);
assert.equal(outcomes.size,3);
assert.equal(wins.length,1);
const t=wins[0];
assert.equal(t.points.i,12);
assert.ok(t.stop>t.points.end+3.28);
const lamp=t.reverse(t.finish-2.72);
assert.ok(Math.abs(lamp.x-rail.craneX)<1e-6);
assert.equal(lamp.z,centers[0].z);
for(const [fn,from,to] of [[t.sample,-5,t.stop],[t.reverse,t.finish-2.72,t.stop]]) {
  let prev=fn(from);
  for(let d=from+0.03;d<=to;d+=0.03){
    const p=fn(d);
    assert.ok(Math.abs(Math.hypot(prev.x-p.x,prev.z-p.z)-0.03)<0.0001);
    assert.equal(p.y,0);
    assert.ok(Math.cos(p.angle-prev.angle)>0.999);
    prev=p;
  }
}
console.log('Star: one winning path, continuous reverse and lamp aligned with crane.');
