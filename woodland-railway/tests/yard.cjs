'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '../dist/yard-track.js'), 'utf8');
const {gates, depot, initial, bounds, clear, hint} = vm.runInNewContext(script + '\nyardPuzzle');

// Check every intermediate cell in a drag, including the fixed shed.
function legal(board, state) {
  const occupied = new Set(board === depot ? [0, 1, 2] : []);
  for (const [i, car] of board.cars.entries()) {
    if (state[i] < 0 || state[i] + car.length > board.size) return false;
    for (let p = state[i]; p < state[i] + car.length; p++) {
      const tile = car.horizontal ? car.lane * board.size + p : p * board.size + car.lane;
      if (occupied.has(tile)) return false;
      occupied.add(tile);
    }
  }
  return true;
}

function shortest(board) {
  const queue = [{state: initial(board), depth: 0}];
  const seen = new Set([queue[0].state.join('')]);
  for (const {state, depth} of queue) {
    for (const [i, car] of board.cars.entries()) {
      const {min, max} = bounds(board, state, i);
      for (const step of [-1, 1]) {
        const next = state.slice();
        while (true) {
          next[i] += step;
          if (!legal(board, next)) break;
          const key = next.join('');
          if (seen.has(key)) continue;
          queue.push({state: next.slice(), depth: depth + 1});
          seen.add(key);
        }
        assert.equal(next[i] - step, step > 0 ? max : min, car.cargo);
      }
    }
    if (clear(board, state)) return depth;
  }
}

function followHints(board, state) {
  const visited = new Set();
  while (!clear(board, state)) {
    const key = state.join('');
    assert.ok(!visited.has(key), 'Hint cycle');
    visited.add(key);
    const {i, to} = hint(board, state);
    const {min, max} = bounds(board, state, i);
    assert.ok(to >= min && to <= max);
    state[i] = to;
    assert.ok(legal(board, state));
  }
  return visited.size;
}

for (const [board, moves] of [[gates, 2], [depot, 9]]) {
  assert.equal(shortest(board), moves);
  assert.equal(followHints(board, initial(board)), moves);
}
// A child drives forward before opening the exit, occupying the hay wagon's path.
const detour = initial(depot);
detour[0] = 2;
assert.ok(legal(depot, detour));
assert.ok(followHints(depot, detour) > 9);
console.log('Yard: two tutorial moves, nine dispatch moves, detour solved.');
