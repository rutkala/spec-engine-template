import assert from 'node:assert/strict';
import test from 'node:test';
import { notifyOwner } from '../src/notify.js';
import { fakeGitHub, issue } from './helpers.js';

test('S-OBS-001-1 processing a waiting ticket twice notifies once', async () => {
  const { gh, comments } = fakeGitHub([issue()]);
  await notifyOwner(gh, 1, 'waiting-owner', 'rutkala', 'line[bot]');
  await notifyOwner(gh, 1, 'waiting-owner', 'rutkala', 'line[bot]');
  assert.equal(comments.length, 1);
  assert.match(comments[0]!.body, /@rutkala/);
});

test('S-OBS-001-2 a quota wait does not notify', async () => {
  const { gh, comments } = fakeGitHub([issue()]);
  assert.equal(await notifyOwner(gh, 1, 'waiting-quota', 'rutkala', 'line[bot]'), false);
  assert.equal(comments.length, 0);
});
