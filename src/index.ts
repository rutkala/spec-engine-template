import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { loadConfig } from './config.js';
import { switchesFrom } from './control/pause.js';
import { restGitHub } from './github.js';
import { importBacklog, type BacklogTicket } from './import.js';
import { intake } from './intake.js';
import { notifyOwner } from './notify.js';
import { toQueue } from './queue.js';
import { pickNext } from './scheduler.js';
import { move } from './state.js';
import { loadAccounts } from './trust.js';

function need(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`missing environment variable ${name}`);
  return value;
}

function output(line: string) {
  console.log(line);
  const file = process.env['GITHUB_OUTPUT'];
  if (file) appendFileSync(file, `${line}\n`);
}

export async function main([command, arg]: string[]) {
  const gh = restGitHub(need('GITHUB_REPOSITORY'), need('APP_TOKEN'));
  const app = need('APP_LOGIN');
  const accounts = loadAccounts(readFileSync(need('LINE_ACCOUNTS'), 'utf8'));
  const config = loadConfig(readFileSync('.assembly/config.json', 'utf8'));

  if (command === 'intake') {
    const to = await intake(gh, Number(arg), config, accounts);
    output(`state=${to ?? 'unchanged'}`);
    if (to) await notifyOwner(gh, Number(arg), to, accounts.owner, app);
  } else if (command === 'tick') {
    const issues = await gh.listIssues();
    const next = pickNext(toQueue(issues, accounts, app), switchesFrom(process.env));
    const issue = issues.find((i) => i.number === next);
    if (issue) await gh.setLabels(issue.number, move(issue.labels, 'working'));
    output(`ticket=${next ?? ''}`);
  } else if (command === 'import' && arg) {
    const backlog = JSON.parse(readFileSync(arg, 'utf8')) as { tickets: BacklogTicket[] };
    const result = await importBacklog(gh, backlog.tickets, existsSync, app);
    output(`created=${result.created.length}`);
    output(`remaining=${result.remaining.length}`);
  } else {
    throw new Error('usage: intake <issue> | tick | import <backlog.json>');
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main(process.argv.slice(2));
