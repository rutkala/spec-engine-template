import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { RateLimited } from '../src/github.js';
import { importBacklog, type BacklogTicket } from '../src/import.js';
import { fakeGitHub } from './helpers.js';

const many = (n: number): BacklogTicket[] =>
  Array.from({ length: n }, (_, i) => ({
    ticket_id: `T-${i}`, title: 't', objective: 'o', requirements: ['FR-001'], depends_on: i ? [`T-${i - 1}`] : [],
    target_files: ['a.ts'], acceptance_criteria_gherkin: [{ id: 'S', given: 'g', when: 'w', then: 't' }],
  }));

test('S-IN-004-1 a second import creates nothing', async () => {
  const { gh, issues } = fakeGitHub();
  await importBacklog(gh, many(3), () => true, 'line[bot]');
  const again = await importBacklog(gh, many(3), () => true, 'line[bot]');
  assert.equal(again.created.length, 0);
  assert.equal(issues.length, 3);
});

test('S-IN-004-2 more than 60 new tickets continue in a later run', async () => {
  const { gh } = fakeGitHub();
  const first = await importBacklog(gh, many(70), () => true, 'line[bot]');
  assert.equal(first.created.length, 60);
  assert.equal(first.remaining.length, 10);
  const second = await importBacklog(gh, many(70), () => true, 'line[bot]');
  assert.equal(second.created.length, 10);
  assert.equal(second.remaining.length, 0);
});

test('import waits the time GitHub asks for', async () => {
  const { gh } = fakeGitHub();
  const create = gh.createIssue;
  let first = true;
  gh.createIssue = async (...args) => {
    if (first) { first = false; throw new RateLimited(7); }
    return create(...args);
  };
  const waited: number[] = [];
  await importBacklog(gh, many(1), () => true, 'line[bot]', async (s) => void waited.push(s));
  assert.deepEqual(waited, [7]);
});

test("the line's own backlog is in dependency order and imports", async () => {
  const { tickets } = JSON.parse(readFileSync('.spec-engine/changes/assembly-line/03_BACKLOG.json', 'utf8')) as { tickets: BacklogTicket[] };
  const { gh } = fakeGitHub();
  const result = await importBacklog(gh, tickets, () => false, 'line[bot]');
  assert.equal(result.created.length, Math.min(tickets.length, 60));
});
