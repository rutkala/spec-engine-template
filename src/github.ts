export interface Issue {
  number: number;
  title: string;
  body: string;
  author: string;
  labels: string[];
  createdAt: string;
}

/** The only GitHub calls the line needs so far. */
export interface GitHub {
  getIssue(number: number): Promise<Issue>;
  listIssues(): Promise<Issue[]>;
  createIssue(title: string, body: string, labels: string[]): Promise<number>;
  setLabels(number: number, labels: string[]): Promise<void>;
  listComments(number: number): Promise<{ id: number; author: string; body: string }[]>;
  addComment(number: number, body: string): Promise<void>;
  updateComment(id: number, body: string): Promise<void>;
}

export class RateLimited extends Error {
  constructor(public retryAfterSeconds: number) {
    super(`rate limited, retry after ${retryAfterSeconds}s`);
  }
}

interface RawIssue { number: number; title: string; body: string | null; user: { login: string }; labels: { name: string }[]; created_at: string; pull_request?: unknown }

const toIssue = (r: RawIssue): Issue => ({ number: r.number, title: r.title, body: r.body ?? '', author: r.user.login, labels: r.labels.map((l) => l.name), createdAt: r.created_at });

export function restGitHub(repo: string, token: string, fetchFn: typeof fetch = fetch): GitHub {
  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetchFn(`https://api.github.com/repos/${repo}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'assembly-line' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const retry = Number(res.headers.get('retry-after') ?? 0);
    if (res.status === 429 || (res.status === 403 && (retry || res.headers.get('x-ratelimit-remaining') === '0'))) throw new RateLimited(retry || 60);
    if (!res.ok) throw new Error(`GitHub ${method} ${path}: ${res.status} ${await res.text()}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }
  async function pages<T>(path: string): Promise<T[]> {
    const all: T[] = [];
    for (let page = 1; ; page++) {
      const batch = await call<T[]>('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
      all.push(...batch);
      if (batch.length < 100) return all;
    }
  }
  return {
    getIssue: async (n) => toIssue(await call<RawIssue>('GET', `/issues/${n}`)),
    listIssues: async () => (await pages<RawIssue>('/issues?state=all')).filter((r) => !r.pull_request).map(toIssue),
    createIssue: async (title, body, labels) => (await call<{ number: number }>('POST', '/issues', { title, body, labels })).number,
    setLabels: async (n, labels) => void (await call('PUT', `/issues/${n}/labels`, { labels })),
    listComments: async (n) => (await pages<{ id: number; body: string; user: { login: string } }>(`/issues/${n}/comments`)).map((c) => ({ id: c.id, author: c.user.login, body: c.body })),
    addComment: async (n, body) => void (await call('POST', `/issues/${n}/comments`, { body })),
    updateComment: async (id, body) => void (await call('PATCH', `/issues/comments/${id}`, { body })),
  };
}
