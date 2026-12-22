import type { Issue } from './github.js';
import { priorityOf, type Queued } from './scheduler.js';
import { stateOf } from './state.js';
import { parseTicket, TicketError } from './ticket/format.js';
import { isTrusted, type Accounts } from './trust.js';

/** Turns issues into queue entries. An unreadable ticket still counts if it is in work. */
export function toQueue(issues: Issue[], accounts: Accounts, appLogin: string): Queued[] {
  return issues.flatMap((issue) => {
    const state = stateOf(issue.labels);
    const trusted = issue.author === appLogin || isTrusted(issue.author, accounts);
    if (!state || !trusted) return [];
    let severity: Queued['severity'] = 'none';
    let blockedBy: number[] = [];
    try {
      ({ severity, blockedBy } = parseTicket(issue.body));
    } catch (e) {
      if (!(e instanceof TicketError)) throw e;
      if (state === 'ready') return [];
    }
    return [{ number: issue.number, state, severity, blockedBy, priority: priorityOf(issue.labels) }];
  });
}
