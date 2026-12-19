'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/moon-track.js'), 'utf8');
const rail = vm.runInNewContext(source + '\nmoonRail');
const {centers, stock, board, editable, bridge, trace, at, fit, spin} = rail;

for (const [i,p] of centers.entries()) assert.equal(at(p.x,p.z),i);
for (const type of stock) assert.equal(spin(spin(spin(spin(type)))),type);
assert.equal(fit(board(),10,3),5);
assert.equal(fit(board(),18,1),0);
assert.equal(fit(board(),14,0),0);
assert.equal(trace(board()).gap,10);

// Walk every route independently, using physical openings instead of the game's
// connection function. Only the crossing can be visited on two different axes.
const openings = [[0,2],[1,3],[0,1],[1,2],[2,3],[3,0]];
function enumerate(extra) {
  const tiles = board(), outcomes = [0,0,0,0], wins = [];
  const visited = new Set(), route = [];
  function search(i,from,straight,bend) {
    const key = i===bridge ? 20+from%2 : i;
    if (visited.has(key)) return;
    visited.add(key);
    route.push(i);
    const spare = editable(i);
    for (const type of spare ? [0,1,2,3,4,5] : [tiles[i]]) {
      const s = straight-Number(spare&&type<2), b = bend-Number(spare&&type>=2);
      if (s<0||b<0||type<0) continue;
      const ports = type===6 ? openings[from%2] : openings[type];
      if (!ports.includes(from)) continue;
      const d = ports.find(side=>side!==from);
      tiles[i] = type;
      if (i===9&&d===0) {
        const trip = trace(tiles);
        const lights = Number(route.includes(1))+2*Number(route.includes(19));
        assert.deepEqual(Array.from(trip.path,p=>p.i),route);
        assert.equal(trip.gate,true);
        assert.equal(trip.mask,lights);
        assert.equal(trip.win,lights===3);
        outcomes[lights]++;
        if (trip.win) wins.push({trip,s,b});
      } else {
        const n = i+[1,-5,-1,5][d];
        if (n>=0&&n<20&&Math.abs(i%5-n%5)<=1) search(n,(d+2)%4,s,b);
      }
      if (spare) tiles[i] = -1;
    }
    visited.delete(key);
    route.pop();
  }
  search(15,2,stock.filter(t=>t<2).length+extra,stock.filter(t=>t>=2).length);
  return {outcomes,wins};
}
const {wins,outcomes} = enumerate(0);
assert.deepEqual(outcomes,[4,3,3,2]);
for (const {trip,s,b} of wins) {
  assert.equal(s+b,0);
  assert.deepEqual(Array.from(trip.events,e=>e.index),[1,0]);
  const crossing = trip.path.filter(p=>p.i===bridge);
  assert.equal(crossing.length,2);
  assert.ok(crossing[0].point(2).y>3.55);
  assert.equal(crossing[1].point(2).y,0);
  let a = trip.sample(-3);
  for (let d=-2.98;d<trip.length+2;d+=0.02) {
    const p = trip.sample(d);
    assert.ok(Math.abs(Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)-0.02)<0.0003);
    assert.ok(Math.cos(a.angle-p.angle)>0.999);
    a = p;
  }
}
assert.ok(enumerate(1).wins.some(w=>w.trip.path.filter(p=>p.i===bridge).length===1));
console.log('Moon: 12 routes reach the gate. Both solutions require the overpass and the tunnel.');
