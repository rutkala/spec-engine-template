/** TRY-001: puts the returned files into a copy of the product and runs the scenario checks. Holds no key. */
import { cpSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const folder = process.argv[2];
const work = mkdtempSync(join(tmpdir(), 'product-'));
cpSync(join(import.meta.dirname, 'product'), work, { recursive: true });
const result = folder && existsSync(join(folder, 'result.json')) ? JSON.parse(readFileSync(join(folder, 'result.json'), 'utf8')) : {};
const files = folder ? join(folder, 'files') : '';
if (files && existsSync(files)) cpSync(files, work, { recursive: true });
const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'checks/**/*.test.mjs'], { cwd: work, encoding: 'utf8', timeout: 60_000 });
const lines = run.stdout.split('\n').filter((l) => /^(not )?ok /.test(l));
console.log(`## ${result.coder ?? 'unchanged product'} ${result.model ?? ''}\n`);
console.log(`- Outcome: ${result.outcome ?? 'none'}\n- Requests: ${result.requests ?? 0}, minutes: ${result.minutes ?? 0}\n- Usage: \`${JSON.stringify(result.usage ?? {})}\`\n`);
console.log(lines.map((l) => `- ${l}`).join('\n'));
process.exit(run.status ?? 1);
