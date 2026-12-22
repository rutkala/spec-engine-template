import assert from 'node:assert/strict';
import test from 'node:test';
import { classify, type FileChange } from '../src/merge/classify.js';
import { config } from './helpers.js';

const one = (path: string, status: FileChange['status'] = 'modified', oldPath?: string) => classify([{ path, status, oldPath }], config).sensitive;

test('S-MRG-001-1 editing an existing test is sensitive', () => assert.equal(one('tests/a.test.ts'), true));
test('S-MRG-001-2 deleting a test is sensitive', () => assert.equal(one('src/a.spec.ts', 'deleted'), true));
test('S-MRG-001-3 adding only a new test is not', () => assert.equal(one('tests/new.test.ts', 'added'), false));
test('S-MRG-001-4 a declared data path is sensitive', () => assert.equal(one('src/schema/v2.ts', 'added'), true));
test('S-MRG-001-5 renaming a test is sensitive', () => assert.equal(one('src/moved.ts', 'renamed', 'tests/a.test.ts'), true));

test('rules, workflows, secrets and release settings are sensitive', () => {
  for (const p of ['.github/workflows/x.yml', '.assembly/config.json', 'AGENTS.md', '.env.local', 'web/wrangler.jsonc', 'deploy/x', 'playwright.config.ts']) {
    assert.equal(one(p, 'added'), true, p);
  }
  assert.equal(one('src/app.ts'), false);
});

test('package.json is sensitive for scripts, not for a new dependency', () => {
  const changes: FileChange[] = [{ path: 'package.json', status: 'modified' }];
  const before = '{"scripts":{"test":"node --test"}}';
  const dep = '{"scripts":{"test":"node --test"},"dependencies":{"a":"1"}}';
  assert.equal(classify(changes, config, { 'package.json': { before, after: dep } }).sensitive, false);
  assert.equal(classify(changes, config, { 'package.json': { before, after: '{"scripts":{"test":"true"}}' } }).sensitive, true);
  assert.equal(classify(changes, config).sensitive, true);
});
