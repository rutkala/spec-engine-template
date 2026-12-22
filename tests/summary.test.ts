import assert from 'node:assert/strict';
import test from 'node:test';
import { updateSummary } from '../src/summary.js';
import { fakeGitHub, issue } from './helpers.js';

test('S-OBS-003-1 a released ticket keeps requests, fix tries, rejections, duration and outcome', async () => {
  const { gh, comments } = fakeGitHub([issue()]);
  await updateSummary(gh, 1, 'line[bot]', (c) => ({ ...c, requests: 4, startedAt: '2027-01-01T10:00:00Z' }));
  await updateSummary(gh, 1, 'line[bot]', (c) => ({ ...c, finishedAt: '2027-01-01T10:30:00Z', outcome: 'released' }));
  assert.equal(comments.length, 1);
  for (const part of ['Requests: 4', 'Fix tries: 0', 'Rejections: 0', 'Duration: 30 min', 'Outcome: released']) assert.ok(comments[0]!.body.includes(part), part);
});
