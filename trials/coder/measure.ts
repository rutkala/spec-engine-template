/** TRY-001: how many tokens the one-request script needs for an unclear ticket, a clear one, and a repair. Never runs the code it receives. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const BASE = process.env['GEMINI_BASE'] ?? 'https://generativelanguage.googleapis.com/v1beta';
const HERE = import.meta.dirname;
const GAP = Number(process.env['GAP_MS'] ?? 6000);
const read = (path: string) => readFileSync(join(HERE, path), 'utf8');
const allowed = ['src/cli.mjs', 'src/basket.mjs'];
const block = (path: string, text: string) => `--- ${path}\n${text}`;
const given = ['src/cli.mjs', 'src/money.mjs', 'checks/T-1/basket.test.mjs'].map((p) => block(p, read(`product/${p}`))).join('\n');
const end = `\nReturn the whole content of every file you change or create. Allowed paths: ${allowed.join(', ')}. If the ticket cannot be done, return no files and say why in cannotDo; otherwise cannotDo is empty.`;
const first = (ticket: string) => `${read('context.md')}\n\n# Ticket\n\n${read(ticket)}\n\n# Files\n${given}\n${end}`;
const repair = `${first('ticket.md')}\n\n# Your last answer\n${allowed.map((p) => block(p, read(`repair/${p}`))).join('\n')}\n\n# It failed these checks\n${read('repair/failure.txt')}\nCorrect it.`;
const LITE = 'gemini-3.5-flash-lite';
const FLASH = 'gemini-3.8-flash';
const cases: [string, string, string, number][] = [
  ['lite, unclear ticket', LITE, first('ticket.md'), 6],
  ['lite, clear ticket', LITE, first('ticket-clear.md'), 6],
  ['lite, repair', LITE, repair, 6],
  ['flash, unclear ticket', FLASH, first('ticket.md'), 2],
  ['flash, clear ticket', FLASH, first('ticket-clear.md'), 2],
];
const file = { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] };
const schema = { type: 'object', properties: { files: { type: 'array', items: file }, cannotDo: { type: 'string' } }, required: ['files', 'cannotDo'] };

async function attempt(model: string, input: string, folder: string, name: string): Promise<void> {
  const from = Date.now();
  const result: Record<string, unknown> = { name, model };
  mkdirSync(folder, { recursive: true });
  try {
    const res = await fetch(`${BASE}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env['GEMINI_API_KEY'] ?? '', 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({ model, input, response_format: { type: 'text', mime_type: 'application/json', schema } }),
      signal: AbortSignal.timeout(280_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const raw = (await res.json()) as { usage?: Record<string, number>; steps?: { type?: string; content?: { text?: string }[] }[] };
    result['tokens'] = raw.usage?.['total_tokens'];
    result['input'] = raw.usage?.['total_input_tokens'];
    result['thought'] = raw.usage?.['total_thought_tokens'];
    const text = (raw.steps ?? []).filter((s) => s.type === 'model_output').at(-1)?.content?.map((c) => c.text ?? '').join('') ?? '';
    const answer = JSON.parse(text) as { files: { path: string; content: string }[]; cannotDo: string };
    if (answer.cannotDo) result['error'] = `cannot be done: ${answer.cannotDo}`;
    for (const f of answer.files) {
      if (!allowed.includes(f.path)) throw new Error(`file outside the ticket: ${f.path}`);
      const path = join(folder, 'files', f.path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, f.content);
    }
  } catch (e) {
    result['error'] = (e as Error).message;
  }
  result['seconds'] = Math.round((Date.now() - from) / 1000);
  writeFileSync(join(folder, 'result.json'), JSON.stringify(result));
  console.log(JSON.stringify(result));
}

const out = process.argv[4]!;
const waiting: Promise<void>[] = [];
let n = 0;
for (const [name, model, input, times] of cases) {
  for (let i = 0; i < times; i++) {
    waiting.push(attempt(model, input, join(out, 'measure', String(++n).padStart(2, '0')), name));
    await new Promise((r) => setTimeout(r, GAP));
  }
}
await Promise.all(waiting);
