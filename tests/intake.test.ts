import assert from 'node:assert/strict';
import test from 'node:test';
import { intake } from '../src/intake.js';
import { config, fakeGitHub, issue } from './helpers.js';

const accounts = { owner: 'rutkala', agents: ['tester'] };
const run = async (over: Parameters<typeof issue>[0]) => {
  const { gh, issues } = fakeGitHub([issue(over)]);
  await intake(gh, 1, config, accounts);
  return issues[0]!.labels;
};

test('S-IN-001-1 an item by a listed agent goes to the inbox', async () => {
  assert.deepEqual(await run({ author: 'tester' }), ['line:inbox']);
});

test('S-IN-001-2 an old issue in an unaudited area is left alone', async () => {
  assert.deepEqual(await run({ createdAt: '2026-01-01T00:00:00Z', labels: ['module: Land'] }), ['module: Land']);
});

test('S-IN-001-3 an old issue in an audited area enters the inbox', async () => {
  assert.deepEqual(await run({ createdAt: '2026-01-01T00:00:00Z', labels: ['module: Building'] }), ['module: Building', 'line:inbox']);
});
