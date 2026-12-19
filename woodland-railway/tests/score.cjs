'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load the same two browser scripts as index.html without starting WebGL.
const read = name => fs.readFileSync(path.join(__dirname, '../dist', name), 'utf8');
const {railwayScore, railSamples} = vm.runInNewContext(
  [read('assets/instruments.js'), read('score.js'), '({railwayScore, railSamples})'].join('\n')
);
const instruments = new Set();
for (const [name, root, data] of railSamples) {
  assert.ok(Number.isFinite(root) && Buffer.from(data, 'base64').length > 0, name);
  instruments.add(name);
}

function render(level, flags = {}, pass = 0) {
  const theme = railwayScore.themes[level];
  const steps = theme.melody.length * 8;
  const events = [];
  for (let i = 0; i < steps; i++) {
    railwayScore.play(level, pass * steps + i, flags, (name, key, length, strength, delay) => {
      assert.ok(instruments.has(name), name);
      assert.ok([key, length, strength, delay].every(Number.isFinite), level);
      assert.ok(length > 0 && strength > 0 && delay >= 0);
      events.push([i, name, key]);
    });
  }
  return events;
}

for (const level of ['pond', 'forest', 'valley', 'snow', 'yard', 'moon', 'star', 'pass', 'finale']) {
  const {bpm, melody, harmony} = railwayScore.themes[level];
  assert.equal(melody.length, harmony.length);
  for (const bar of melody) assert.match(bar, /^[1-9abc.\-]{8}$/);
  const seconds = melody.length * 240 / bpm;
  assert.ok(seconds >= 60 && seconds <= 90, level);
  const first = render(level);
  assert.notDeepEqual(render(level, {}, 1), first);
  assert.ok(render(level, {idle:true}).length < first.length);
  console.log(level, seconds.toFixed(1) + 's');
}

const count = (events, instrument) => events.filter(([, name]) => name === instrument).length;
const forest = render('forest');
assert.ok(count(render('forest', {friend:true}), 'pizz') > count(forest, 'pizz'));
for (const wood of [false, true]) {
  for (const gear of [false, true]) {
    const events = render('valley', {wood, gear});
    assert.equal(count(events, 'wood') > 0, wood);
    assert.equal(count(events, 'pizz') > 0, gear);
    assert.equal(count(events, 'piano') > 0, wood && gear);
  }
}
const musicBox=render('finale',{musicBox:true});
assert.ok(musicBox.length>0&&musicBox.every(([,instrument])=>['bell','piano'].includes(instrument)));
