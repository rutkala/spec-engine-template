import type { Config } from './config.js';
import type { GitHub, Issue } from './github.js';
import { move, stateOf, type State } from './state.js';
import { isTrusted, type Accounts } from './trust.js';

/** Where a new or existing item goes. `undefined` means leave it alone for now. */
export function intakeState(issue: Issue, config: Config, accounts: Accounts): State | undefined {
  if (stateOf(issue.labels)) return undefined;
  if (!isTrusted(issue.author, accounts)) return 'ignored';
  if (Date.parse(issue.createdAt) < Date.parse(config.lineEnabledAt)) {
    const area = issue.labels.find((l) => l.startsWith('module: '))?.slice('module: '.length);
    if (!area || !config.auditedAreas.includes(area)) return undefined;
  }
  return 'inbox';
}

export async function intake(gh: GitHub, number: number, config: Config, accounts: Accounts): Promise<State | undefined> {
  const issue = await gh.getIssue(number);
  const to = intakeState(issue, config, accounts);
  if (to) await gh.setLabels(number, move(issue.labels, to));
  return to;
}
