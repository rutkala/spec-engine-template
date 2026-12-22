import { parseTicket, TicketError, type Ticket } from '../ticket/format.js';

export interface RepoFacts {
  fileExists(path: string): boolean;
  specIds: Set<string>;
  isReleased(issue: number): boolean;
}

export interface Readiness {
  ticket?: Ticket;
  /** problems one repair may fix */
  failures: string[];
  /** open blockers: not ready, and nothing to repair */
  blockedBy: number[];
  ready: boolean;
}

export function checkReady(body: string, facts: RepoFacts): Readiness {
  let ticket: Ticket;
  try {
    ticket = parseTicket(body);
  } catch (e) {
    if (!(e instanceof TicketError)) throw e;
    return { failures: [e.message], blockedBy: [], ready: false };
  }
  const failures: string[] = [];
  for (const f of ticket.change) if (!facts.fileExists(f)) failures.push(`file to change does not exist: ${f}`);
  for (const f of ticket.create) if (facts.fileExists(f)) failures.push(`new file already exists: ${f}`);
  if (!ticket.change.length && !ticket.create.length) failures.push('no files named');
  for (const f of [...ticket.change, ...ticket.create]) {
    if (f.startsWith('/') || f.split('/').includes('..')) failures.push(`path leaves the repo: ${f}`);
  }
  if (!ticket.requirements.length) failures.push('no requirement named');
  for (const r of ticket.requirements) if (!facts.specIds.has(r)) failures.push(`requirement is not in the spec: ${r}`);
  const blockedBy = ticket.blockedBy.filter((n) => !facts.isReleased(n));
  return { ticket, failures, blockedBy, ready: !failures.length && !blockedBy.length };
}
