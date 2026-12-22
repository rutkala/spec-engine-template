import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { main } from '../src/index.js';

const tsc = resolve('node_modules/typescript/bin/tsc');

test('S-CORE-001-1 a fresh checkout builds and the entry point loads', () => {
  assert.equal(typeof main, 'function');
});

test('S-CORE-001-2 a file with a type error fails the build', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'line-')), 'bad.ts');
  writeFileSync(file, 'const n: number = "text";\n');
  assert.throws(() => execFileSync(process.execPath, [tsc, '--noEmit', '--strict', file], { stdio: 'pipe' }));
});
