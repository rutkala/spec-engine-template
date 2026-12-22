export const STATES = ['inbox', 'ready', 'working', 'merged', 'released', 'waiting-owner', 'waiting-quota', 'hold-architect', 'for-architect', 'ignored'] as const;
export type State = (typeof STATES)[number];

const MOVES: Record<State, readonly State[]> = {
  inbox: ['ready', 'hold-architect', 'ignored'],
  ready: ['working', 'hold-architect'],
  working: ['merged', 'ready', 'waiting-owner', 'waiting-quota', 'for-architect'],
  merged: ['released', 'ready', 'waiting-owner', 'for-architect'],
  released: [],
  'waiting-owner': ['working', 'ready', 'merged', 'for-architect'],
  'waiting-quota': ['working', 'inbox'],
  'hold-architect': ['inbox'],
  'for-architect': ['inbox'],
  ignored: ['inbox'],
};

export class StateError extends Error {}

export const stateLabel = (s: State) => (s === 'for-architect' ? s : `line:${s}`);

export function stateOf(labels: string[]): State | undefined {
  const states = STATES.filter((s) => labels.includes(stateLabel(s)));
  if (states.length > 1) throw new StateError(`more than one state: ${states.join(', ')}`);
  return states[0];
}

export function move(labels: string[], to: State): string[] {
  const from = stateOf(labels);
  if (from ? !MOVES[from].includes(to) : to !== 'inbox' && to !== 'ignored') throw new StateError(`illegal move: ${from ?? 'new'} to ${to}`);
  return [...labels.filter((l) => !from || l !== stateLabel(from)), stateLabel(to)];
}

export interface Counters {
  requests: number;
  fixTries: number;
  rejections: number;
  startedAt?: string;
  finishedAt?: string;
  outcome?: string;
}

export const emptyCounters = (): Counters => ({ requests: 0, fixTries: 0, rejections: 0 });

export interface Comment { author: string; body: string }

const MARKER = /<!-- assembly-line:counters (\{.*?\}) -->/;

/** Only a comment written by the line's own app counts. */
export function readCounters(comments: Comment[], appLogin: string): Counters {
  for (const c of comments) {
    const m = c.author === appLogin ? MARKER.exec(c.body) : null;
    if (m) return { ...emptyCounters(), ...(JSON.parse(m[1]!) as Partial<Counters>) };
  }
  return emptyCounters();
}

export const isCounterComment = (c: Comment, appLogin: string) => c.author === appLogin && MARKER.test(c.body);

export function renderCounters(c: Counters): string {
  const minutes = c.startedAt && c.finishedAt ? Math.round((Date.parse(c.finishedAt) - Date.parse(c.startedAt)) / 60000) : undefined;
  const lines = [
    `Requests: ${c.requests}`,
    `Fix tries: ${c.fixTries}`,
    `Rejections: ${c.rejections}`,
    `Duration: ${minutes === undefined ? 'not finished' : `${minutes} min`}`,
    `Outcome: ${c.outcome ?? 'in progress'}`,
  ];
  return `<!-- assembly-line:counters ${JSON.stringify(c).replace(/>/g, '\\u003e')} -->\n**Assembly line**\n\n${lines.join('\n')}`;
}
