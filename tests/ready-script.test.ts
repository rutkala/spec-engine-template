import assert from 'node:assert/strict';
import test from 'node:test';
import { checkReady, type RepoFacts } from '../src/ready/script.js';
import { renderTicket, type Ticket } from '../src/ticket/format.js';

const facts: RepoFacts = { fileExists: (p) => p === 'src/a.ts', specIds: new Set(['FR-001']), isReleased: (n) => n !== 9 };
const body = (over: Partial<Ticket>) => renderTicket({
  goal: 'g', requirements: ['FR-001'], change: ['src/a.ts'], create: [], scenarios: [{ id: 'S', given: 'g', when: 'w', then: 't' }], severity: 'none', blockedBy: [], ...over,
});

test('S-RDY-001-1 a missing file to change fails and is named', () => {
  assert.deepEqual(checkReady(body({ change: ['src/gone.ts'] }), facts).failures, ['file to change does not exist: src/gone.ts']);
});

test('S-RDY-001-2 a declared new file passes', () => {
  assert.equal(checkReady(body({ create: ['src/new.ts'] }), facts).ready, true);
});

test('S-RDY-001-3 an open blocker means not ready and nothing to repair', () => {
  const r = checkReady(body({ blockedBy: [9] }), facts);
  assert.equal(r.ready, false);
  assert.deepEqual(r.failures, []);
  assert.deepEqual(r.blockedBy, [9]);
});

test('paths outside the repo are refused', () => {
  assert.equal(checkReady(body({ create: ['../x'] }), facts).ready, false);
});

const sourcePaths = ['src/sources/<source>.yaml', 'src/load/<source>/**'];
const sampled: RepoFacts = { ...facts, fileExists: () => false, hasSample: (s) => s === 'has_one' };
const check = (create: string[]) => checkReady(body({ change: [], create }), sampled, sourcePaths);

test('S-DPL-003-1 a ticket for a source with no sample is ready and marked for the owner to merge', () => {
  const r = check(['src/sources/no_sample.yaml', 'src/load/no_sample/load.py']);
  assert.equal(r.ready, true);
  assert.deepEqual(r.noSample, ['no_sample']);
});

test('every touched source needs its own sample', () => {
  assert.deepEqual(check(['src/load/has_one/a.py']).noSample, []);
  assert.deepEqual(check(['src/load/has_one/a.py', 'src/load/b/a.py', 'src/sources/a.yaml']).noSample, ['a', 'b']);
});

test('a file outside every source path names no source', () => {
  assert.deepEqual(check(['src/common/x.py']).noSample, []);
});
