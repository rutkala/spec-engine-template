import assert from 'node:assert/strict';
import test from 'node:test';
import { pickNext, type Queued } from '../src/scheduler.js';

const on = { paused: false, stopped: false };
const q = (number: number, over: Partial<Queued> = {}): Queued => ({ number, state: 'ready', severity: 'cosmetic', blockedBy: [], ...over });

test('S-RUN-001-1 data loss is taken before cosmetic', () => {
  assert.equal(pickNext([q(1), q(2, { severity: 'data-loss' })], on), 2);
});

test("S-RUN-001-2 the owner's priority comes first", () => {
  assert.equal(pickNext([q(1, { severity: 'data-loss' }), q(2, { priority: 1 })], on), 2);
});

test('S-RUN-001-3 nothing starts while a ticket is in work', () => {
  assert.equal(pickNext([q(1, { state: 'working' }), q(2)], on), undefined);
  assert.equal(pickNext([q(1, { state: 'merged' }), q(2)], on), undefined);
});

test('S-RUN-001-4 a ticket behind a stuck one is skipped', () => {
  assert.equal(pickNext([q(1, { state: 'for-architect' }), q(2, { blockedBy: [1] }), q(3)], on), 3);
});

test('S-RUN-001-5 an independent ticket is taken while one waits for the owner', () => {
  assert.equal(pickNext([q(1, { state: 'waiting-owner' }), q(2)], on), 2);
});
