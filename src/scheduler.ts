import { SEVERITIES, type Severity } from './ticket/format.js';
import type { State } from './state.js';

export interface Queued {
  number: number;
  state: State;
  severity: Severity;
  /** owner's priority label P1..P3; lower goes first */
  priority?: number;
  blockedBy: number[];
}

export interface Switches { paused: boolean; stopped: boolean }

const rank = (t: Queued) => [t.priority ?? Number.MAX_SAFE_INTEGER, SEVERITIES.indexOf(t.severity), t.number];

function compare(a: Queued, b: Queued): number {
  const x = rank(a);
  const y = rank(b);
  return x[0]! - y[0]! || x[1]! - y[1]! || x[2]! - y[2]!;
}

/** One ticket per repo. Returns the number to start, or undefined. */
export function pickNext(tickets: Queued[], switches: Switches): number | undefined {
  if (switches.paused || switches.stopped) return undefined;
  if (tickets.some((t) => t.state === 'working' || t.state === 'merged')) return undefined;
  const released = new Set(tickets.filter((t) => t.state === 'released').map((t) => t.number));
  return tickets
    .filter((t) => t.state === 'ready' && t.blockedBy.every((n) => released.has(n)))
    .sort(compare)[0]?.number;
}

export const priorityOf = (labels: string[]) => {
  const found = labels.map((l) => /^P([1-3])$/.exec(l)?.[1]).filter(Boolean);
  return found.length ? Math.min(...found.map(Number)) : undefined;
};
