import { RateLimited, type GitHub } from './github.js';
import { renderTicket, type Ticket } from './ticket/format.js';

export interface BacklogTicket {
  ticket_id: string;
  title: string;
  objective: string;
  requirements: string[];
  depends_on: string[];
  target_files: string[];
  acceptance_criteria_gherkin: { id: string; given: string; when: string; then: string }[];
}

const MARKER = /<!-- task-id: (\S+) -->/;
export const PER_RUN = 60;

export interface ImportResult {
  /** task id to issue number, for every task that exists after this run */
  map: Record<string, number>;
  created: string[];
  remaining: string[];
}

export function toTicket(b: BacklogTicket, fileExists: (path: string) => boolean, blockedBy: number[]): Ticket {
  return {
    goal: b.objective,
    requirements: b.requirements,
    change: b.target_files.filter(fileExists),
    create: b.target_files.filter((f) => !fileExists(f)),
    scenarios: b.acceptance_criteria_gherkin,
    severity: 'none',
    blockedBy,
  };
}

/** Expects tickets in dependency order. Safe to run again: existing task ids are skipped. */
export async function importBacklog(
  gh: GitHub,
  tickets: BacklogTicket[],
  fileExists: (path: string) => boolean,
  appLogin: string,
  wait: (seconds: number) => Promise<void> = (s) => new Promise((r) => setTimeout(r, s * 1000)),
): Promise<ImportResult> {
  const map: Record<string, number> = {};
  for (const issue of await gh.listIssues()) {
    const id = issue.author === appLogin ? MARKER.exec(issue.body)?.[1] : undefined;
    if (id) map[id] = issue.number;
  }
  const created: string[] = [];
  for (const b of tickets) {
    if (map[b.ticket_id] !== undefined) continue;
    if (created.length >= PER_RUN) break;
    const blockedBy = b.depends_on.map((d) => {
      const n = map[d];
      if (n === undefined) throw new Error(`${b.ticket_id} comes before its blocker ${d}`);
      return n;
    });
    const body = `<!-- task-id: ${b.ticket_id} -->\n${renderTicket(toTicket(b, fileExists, blockedBy))}`;
    for (let attempt = 1; ; attempt++) {
      try {
        map[b.ticket_id] = await gh.createIssue(`${b.ticket_id}: ${b.title}`, body, ['line:inbox']);
        break;
      } catch (e) {
        if (!(e instanceof RateLimited) || attempt === 3) throw e;
        await wait(e.retryAfterSeconds);
      }
    }
    created.push(b.ticket_id);
  }
  return { map, created, remaining: tickets.filter((t) => map[t.ticket_id] === undefined).map((t) => t.ticket_id) };
}
