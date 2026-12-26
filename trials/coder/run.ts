/**
 * TRY-001: sends one small ticket to one coder and keeps what comes back. Trial code, thrown away after the result.
 * It never runs the code it receives; check.ts does that in a job without the key.
 * Usage: node trials/coder/run.ts <antigravity|script> <model> <output folder>
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const BASE = process.env['GEMINI_BASE'] ?? 'https://generativelanguage.googleapis.com/v1beta';
const KEY = process.env['GEMINI_API_KEY'] ?? '';
const HERE = import.meta.dirname;
const TOKEN_CAP = 300_000;
const MINUTES = 12;
const POLL_MS = Number(process.env['POLL_MS'] ?? 10_000);

const [coder, model, out] = process.argv.slice(2);
if (!KEY || !model || !out || (coder !== 'antigravity' && coder !== 'script')) {
  console.error('usage: GEMINI_API_KEY=... node run.ts <antigravity|script> <model> <output folder>');
  process.exit(1);
}

if (model === 'measure') {
  await import('./measure.ts');
  process.exit(0);
}

const read = (path: string) => readFileSync(join(HERE, path), 'utf8');
const ticket = read('ticket.md');
const section = (name: string) =>
  (new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=\\n## |$(?![\\s\\S]))`, 'm').exec(ticket)?.[1] ?? '')
    .split('\n').map((l) => l.replace(/^- /, '').trim()).filter((l) => l && l !== 'none');
const allowed = [...section('Files to change'), ...section('New files')];
const given = [...section('Files to change'), ...section('Read'), 'checks/T-1/basket.test.mjs'];

interface Answer { files: { path: string; content: string }[]; cannotDo: string }
interface Interaction { id: string; status: string; environment_id?: string; usage?: Record<string, unknown>; steps?: unknown[] }

const counts = { requests: 0, polls: 0 };
class CallError extends Error {
  status: number;
  constructor(status: number, text: string) { super(`HTTP ${status}: ${text.slice(0, 600)}`); this.status = status; }
}

async function call(path: string, body?: unknown): Promise<Response> {
  const res = await fetch(`${BASE}/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY, 'Api-Revision': '2026-05-20' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!res.ok) throw new CallError(res.status, await res.text());
  return res;
}

const instructions = [read('context.md'), '# Ticket', ticket].join('\n\n');

/** Every text in the last model output; the page documents this only as `output_text` of the SDK. */
function texts(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(texts);
  if (typeof value !== 'object' || value === null) return [];
  const v = value as Record<string, unknown>;
  return typeof v['text'] === 'string' ? [v['text']] : Object.values(v).flatMap(texts);
}

async function script(): Promise<{ answer: Answer; raw: Interaction }> {
  const input = `${instructions}\n\n# Files\n${given.map((p) => `--- ${p}\n${read(`product/${p}`)}`).join('\n')}\n
Return the whole content of every file you change or create. Allowed paths: ${allowed.join(', ')}. If the ticket cannot be done, return no files and say why in cannotDo; otherwise cannotDo is empty.`;
  const file = { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] };
  const schema = { type: 'object', properties: { files: { type: 'array', items: file }, cannotDo: { type: 'string' } }, required: ['files', 'cannotDo'] };
  counts.requests++;
  const raw = (await (await call('interactions', { model, input, response_format: { type: 'text', mime_type: 'application/json', schema } })).json()) as Interaction;
  const steps = (raw.steps ?? []) as { type?: string }[];
  const last = steps.filter((s) => s.type === 'model_output').at(-1);
  return { answer: JSON.parse(texts(last).join('')) as Answer, raw };
}

async function antigravity(): Promise<{ answer: Answer; raw: Interaction; settings: unknown }> {
  const settings = {
    agent: 'antigravity-preview-09-2026',
    // Naming gemini-3.8-flash leaves the run in_progress for ever (probe of 26 Dec 2026), so `default` names no model.
    agent_config: { type: 'antigravity', ...(model === 'default' ? {} : { model }), max_total_tokens: TOKEN_CAP },
    tools: [{ type: 'code_execution' }],
    background: true,
  };
  const sources = given.map((p) => ({ type: 'inline', target: `/workspace/product/${p}`, content: read(`product/${p}`) }));
  counts.requests++;
  let raw = (await (await call('interactions', {
    ...settings,
    input: `${instructions}\n\nThe product is in /workspace/product. Change or create only: ${allowed.join(', ')}. Run the checks there with: node --test "checks/**/*.test.mjs". Do not change the checks. If the ticket cannot be done, write the reason to /workspace/product/CANNOT_DO.txt.`,
    environment: { type: 'remote', network: 'disabled', sources },
  })).json()) as Interaction;
  const end = Date.now() + MINUTES * 60_000;
  while (raw.status === 'in_progress') {
    if (Date.now() > end) {
      const cancelled = await call(`interactions/${raw.id}/cancel`, {}).then((r) => r.text(), (e: Error) => e.message);
      writeFileSync(join(out!, 'raw.json'), JSON.stringify({ last: raw, cancelled }, null, 2));
      throw new Error(`cancelled after ${MINUTES} minutes`);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
    counts.polls++;
    raw = (await (await call(`interactions/${raw.id}`)).json()) as Interaction;
    const steps = (raw.steps ?? []) as { type?: string }[];
    console.log(`${Math.round((Date.now() - started) / 1000)}s ${raw.status} steps=${steps.length} last=${steps.at(-1)?.type ?? '-'} tokens=${String(raw.usage?.['total_tokens'] ?? '-')}`);
  }
  writeFileSync(join(out!, 'raw.json'), JSON.stringify(raw, null, 2));
  if (raw.status !== 'completed') throw new Error(`the run ended as ${raw.status}: ${JSON.stringify(raw).slice(0, 600)}`);
  const fetchFile = async (path: string) => {
    try {
      return await (await call(`environments/${raw.environment_id}/files/workspace/product/${path}?alt=media`)).text();
    } catch (e) {
      if (e instanceof CallError && e.status === 404) return undefined;
      throw e;
    }
  };
  const files: Answer['files'] = [];
  for (const path of allowed) {
    const content = await fetchFile(path);
    if (content !== undefined) files.push({ path, content });
  }
  return { answer: { files, cannotDo: (await fetchFile('CANNOT_DO.txt')) ?? '' }, raw, settings };
}

const started = Date.now();
const result: Record<string, unknown> = { coder, model, startedAt: new Date(started).toISOString() };
mkdirSync(out, { recursive: true });
try {
  const done = coder === 'script' ? await script() : await antigravity();
  writeFileSync(join(out, 'raw.json'), JSON.stringify(done.raw, null, 2));
  result['usage'] = done.raw.usage;
  if ('settings' in done) result['settings'] = { ...(done.settings as object), network: 'disabled', minutes: MINUTES };
  const { files, cannotDo } = done.answer;
  const outside = files.map((f) => f.path).filter((p) => !allowed.includes(p));
  if (cannotDo) result['outcome'] = `cannot be done: ${cannotDo}`;
  else if (outside.length) result['outcome'] = `failed: files outside the ticket: ${outside.join(', ')}`;
  else if (!files.length) result['outcome'] = 'failed: no files came back';
  else {
    for (const f of files) {
      const path = join(out, 'files', f.path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, f.content);
    }
    result['outcome'] = 'files returned';
    result['files'] = files.map((f) => f.path);
  }
} catch (e) {
  result['outcome'] = `failed: ${(e as Error).message}`;
  result['quota'] = e instanceof CallError && e.status === 429;
}
Object.assign(result, counts, { minutes: Math.round((Date.now() - started) / 6000) / 10 });
writeFileSync(join(out, 'result.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
