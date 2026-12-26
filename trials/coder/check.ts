/** TRY-001: puts returned files into a copy of the product and runs the scenario checks. Holds no key. */
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

interface Result { name?: string; coder?: string; model?: string; outcome?: string; error?: string; requests?: number; minutes?: number; usage?: unknown; tokens?: number; seconds?: number }

function check(folder: string): { result: Result; lines: string[]; passed: boolean } {
  const work = mkdtempSync(join(tmpdir(), 'product-'));
  cpSync(join(import.meta.dirname, 'product'), work, { recursive: true });
  const result = existsSync(join(folder, 'result.json')) ? (JSON.parse(readFileSync(join(folder, 'result.json'), 'utf8')) as Result) : {};
  if (existsSync(join(folder, 'files'))) cpSync(join(folder, 'files'), work, { recursive: true });
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'checks/**/*.test.mjs'], { cwd: work, encoding: 'utf8', timeout: 60_000 });
  return { result, lines: run.stdout.split('\n').filter((l) => /^(not )?ok /.test(l)), passed: run.status === 0 };
}

const folder = process.argv[2] ?? 'none';
const many = join(folder, 'measure');
if (existsSync(many)) {
  console.log('| Case | Passed | Failed checks | Tokens | Seconds | Error |\n| :--- | :--- | :--- | ---: | ---: | :--- |');
  for (const name of readdirSync(many).sort()) {
    const { result, lines, passed } = check(join(many, name));
    const failed = lines.filter((l) => l.startsWith('not')).map((l) => /S-T-1-\d/.exec(l)?.[0]).join(', ');
    console.log(`| ${result.name} | ${passed ? 'yes' : 'no'} | ${failed} | ${result.tokens ?? ''} | ${result.seconds ?? ''} | ${result.error ?? ''} |`);
  }
} else {
  const { result, lines, passed } = check(folder);
  console.log(`## ${result.coder ?? 'unchanged product'} ${result.model ?? ''}\n`);
  console.log(`- Outcome: ${result.outcome ?? 'none'}\n- Requests: ${result.requests ?? 0}, minutes: ${result.minutes ?? 0}\n- Usage: \`${JSON.stringify(result.usage ?? {})}\`\n`);
  console.log(lines.map((l) => `- ${l}`).join('\n'));
  process.exit(passed ? 0 : 1);
}
