export const SEVERITIES = ['data-loss', 'wrong-numbers', 'blocked-task', 'annoyance', 'cosmetic', 'none'] as const;
export type Severity = (typeof SEVERITIES)[number];

export interface Scenario { id: string; given: string; when: string; then: string }

export interface Ticket {
  goal: string;
  requirements: string[];
  change: string[];
  create: string[];
  scenarios: Scenario[];
  severity: Severity;
  blockedBy: number[];
}

export class TicketError extends Error {}

const SECTIONS = ['Goal', 'Requirements', 'Files to change', 'New files', 'Scenarios', 'Severity', 'Blocked by'] as const;

const list = (items: string[]) => (items.length ? items.map((i) => `- ${i}`).join('\n') : '- none');
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

export function renderTicket(t: Ticket): string {
  const body: Record<(typeof SECTIONS)[number], string> = {
    Goal: oneLine(t.goal),
    Requirements: list(t.requirements),
    'Files to change': list(t.change),
    'New files': list(t.create),
    Scenarios: list(t.scenarios.map((s) => `${s.id} | Given ${oneLine(s.given)} | When ${oneLine(s.when)} | Then ${oneLine(s.then)}`)),
    Severity: t.severity,
    'Blocked by': list(t.blockedBy.map((n) => `#${n}`)),
  };
  return SECTIONS.map((name) => `## ${name}\n${body[name]}\n`).join('\n');
}

export function parseTicket(text: string): Ticket {
  const found = new Map<string, string[]>();
  let current: string[] | undefined;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    const heading = /^## (.+?)\s*$/.exec(line);
    if (heading) {
      const name = heading[1]!;
      if (found.has(name)) throw new TicketError(`section appears twice: ${name}`);
      current = [];
      found.set(name, current);
    } else if (line.trim()) {
      current?.push(line.trim());
    }
  }
  const section = (name: (typeof SECTIONS)[number]) => {
    const lines = found.get(name);
    if (!lines?.length) throw new TicketError(`missing section: ${name}`);
    return lines;
  };
  const items = (name: (typeof SECTIONS)[number]) =>
    section(name).map((l) => l.replace(/^- /, '')).filter((l) => l !== 'none');

  const scenarios = items('Scenarios').map((line) => {
    const m = /^(\S+) \| Given (.+?) \| When (.+?) \| Then (.+)$/.exec(line);
    if (!m) throw new TicketError(`bad scenario: ${line}`);
    return { id: m[1]!, given: m[2]!, when: m[3]!, then: m[4]! };
  });
  if (!scenarios.length) throw new TicketError('missing section: Scenarios');
  const severity = section('Severity')[0] as Severity;
  if (!SEVERITIES.includes(severity)) throw new TicketError(`unknown severity: ${severity}`);
  const blockedBy = items('Blocked by').map((ref) => {
    const m = /^#(\d+)$/.exec(ref);
    if (!m) throw new TicketError(`bad blocker: ${ref}`);
    return Number(m[1]);
  });
  return {
    goal: section('Goal').join(' '),
    requirements: items('Requirements'),
    change: items('Files to change'),
    create: items('New files'),
    scenarios,
    severity,
    blockedBy,
  };
}
