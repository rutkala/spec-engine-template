import { parseTicket, TicketError, type Ticket } from '../ticket/format.js';

export interface RepoFacts {
  fileExists(path: string): boolean;
  specIds: Set<string>;
  isReleased(issue: number): boolean;
  /** true when `.assembly/samples/<source>/` holds a test sample */
  hasSample?(source: string): boolean;
}

export interface Readiness {
  ticket?: Ticket;
  /** problems one repair may fix */
  failures: string[];
  /** open blockers: not ready, and nothing to repair */
  blockedBy: number[];
  ready: boolean;
  /** touched sources with no test sample: the change cannot be proven, so the owner merges it (DFR-005) */
  noSample: string[];
}

/** The sources the files belong to: each pattern holds `<source>` once, and `*` / `**` as in the merge rules. */
function sourcesOf(files: string[], patterns: string[]): string[] {
  const regexes = patterns.map((pattern) => {
    const source = pattern
      .replace(/[.+^${}()|[\]\\?]/g, '\\$&')
      .replace(/\*\*\/|\*\*|\*/g, (m) => (m === '**/' ? '(?:.*/)?' : m === '**' ? '.*' : '[^/]*'))
      .replace('<source>', '([^/]+?)');
    return new RegExp(`^${source}$`);
  });
  const found = files.flatMap((f) => regexes.map((r) => r.exec(f)?.[1]).filter((s) => s !== undefined));
  return [...new Set(found)].sort();
}

export function checkReady(body: string, facts: RepoFacts, sourcePaths: string[] = []): Readiness {
  let ticket: Ticket;
  try {
    ticket = parseTicket(body);
  } catch (e) {
    if (!(e instanceof TicketError)) throw e;
    return { failures: [e.message], blockedBy: [], ready: false, noSample: [] };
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
  const noSample = sourcesOf([...ticket.change, ...ticket.create], sourcePaths).filter((s) => !facts.hasSample?.(s));
  return { ticket, failures, blockedBy, ready: !failures.length && !blockedBy.length, noSample };
}
