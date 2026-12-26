/** TRY-001: finds which setting keeps the Antigravity agent from starting. One tiny task, one setting changed at a time. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env['GEMINI_BASE'] ?? 'https://generativelanguage.googleapis.com/v1beta';
const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': process.env['GEMINI_API_KEY'] ?? '', 'Api-Revision': '2026-05-20' };
const out = process.argv[4]!;
const MINUTES = 8;
const cap = { type: 'antigravity', max_total_tokens: 100_000 };
const task = { agent: 'antigravity-preview-09-2026', background: true, input: 'Use Node.js to compute 17 * 23 and answer with the number only.' };
const cases: Record<string, object> = {
  'documented default': { ...task, environment: 'remote' },
  'cap only': { ...task, environment: 'remote', agent_config: cap },
  'network disabled': { ...task, environment: { type: 'remote', network: 'disabled' }, agent_config: cap },
  'code tool only': { ...task, environment: 'remote', agent_config: cap, tools: [{ type: 'code_execution' }] },
  'model named': { ...task, environment: 'remote', agent_config: { ...cap, model: 'gemini-3.8-flash' } },
  'flash lite': { ...task, environment: 'remote', agent_config: { ...cap, model: 'gemini-3.5-flash-lite' } },
};
const send = async (path: string, body?: object) => {
  const res = await fetch(`${BASE}/${path}`, { method: body ? 'POST' : 'GET', headers, ...(body ? { body: JSON.stringify(body) } : {}) });
  const text = await res.text();
  return res.ok ? (JSON.parse(text) as Record<string, any>) : { status: `HTTP ${res.status}`, error: text.slice(0, 500) };
};
const started = Date.now();
const seconds = () => Math.round((Date.now() - started) / 1000);
const all: Record<string, unknown> = {};
await Promise.all(Object.entries(cases).map(async ([name, body], i) => {
  await new Promise((r) => setTimeout(r, i * 5000));
  const from = seconds();
  let run: Record<string, any> = await send('interactions', body);
  while (run['status'] === 'in_progress' && Date.now() - started < MINUTES * 60_000) {
    await new Promise((r) => setTimeout(r, 15_000));
    const next: Record<string, any> = await send(`interactions/${run['id']}`);
    run = { id: run['id'], ...next };
  }
  if (run['status'] === 'in_progress') await send(`interactions/${run['id']}/cancel`, {});
  all[name] = run;
  console.log(`${name}: ${run['status']} after ${seconds() - from}s, steps=${run['steps']?.length ?? 0}, tokens=${run['usage']?.total_tokens ?? '-'} ${run['error'] ? JSON.stringify(run['error']).slice(0, 400) : ''}`);
}));
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'raw.json'), JSON.stringify(all, null, 2));
writeFileSync(join(out, 'result.json'), JSON.stringify({ coder: 'probe', outcome: 'see the log' }));
