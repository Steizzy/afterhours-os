import test from 'node:test';
import assert from 'node:assert/strict';
import { dbToGain, DEFAULT_MUSIC_DB, makeLoopSamples } from '../src/lib/audio.js';
test('music defaults to -30 dB with an enforced quiet maximum', () => {
  assert.ok(Math.abs(dbToGain(DEFAULT_MUSIC_DB) - .0316227766) < 1e-8);
  assert.equal(dbToGain(0), dbToGain(-18));
  assert.equal(dbToGain(-100), dbToGain(-48));
});
test('loop crossfade ends on the source sample directly before its beginning', () => {
  const original = Float32Array.from({length:100}, (_, i) => Math.sin(i * .08));
  const [loop] = makeLoopSamples([original], 10, 2);
  assert.equal(loop.length,80);
  assert.equal(loop[0],original[20]);
  assert.equal(loop[loop.length-1],original[19]);
  assert.equal(loop[59],original[79]);
  assert.equal(loop[60],original[80]);
});
test('crossfade preserves stereo channels and avoids a gain bump for correlated samples', () => {
  const left = new Float32Array(200).fill(.6);
  const right = new Float32Array(200).fill(-.4);
  const output = makeLoopSamples([left,right],20,2);
  assert.equal(output.length,2);
  assert.ok(output[0].every(v=>Math.abs(v-.6)<1e-6));
  assert.ok(output[1].every(v=>Math.abs(v+.4)<1e-6));
});
