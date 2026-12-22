import assert from 'node:assert/strict';
import test from 'node:test';
import { move, readCounters, renderCounters, stateOf } from '../src/state.js';

test('S-CORE-004-1 a ready ticket that starts is working', () => {
  assert.equal(stateOf(move(['line:ready', 'bug'], 'working')), 'working');
});

test('S-CORE-004-2 a released ticket cannot go back to working', () => {
  assert.throws(() => move(['line:released'], 'working'), /illegal move/);
});

test('S-CORE-004-3 counters written by another account are ignored', () => {
  const body = renderCounters({ requests: 9, fixTries: 1, rejections: 1 });
  assert.equal(readCounters([{ author: 'stranger', body }], 'line[bot]').requests, 0);
  assert.equal(readCounters([{ author: 'line[bot]', body }], 'line[bot]').requests, 9);
});
