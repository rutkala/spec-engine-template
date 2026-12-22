export interface Accounts { owner: string; agents: string[] }

export function loadAccounts(json: string): Accounts {
  const a = JSON.parse(json) as Accounts;
  if (typeof a.owner !== 'string' || !a.owner || !Array.isArray(a.agents) || a.agents.some((x) => typeof x !== 'string')) {
    throw new Error('agents.json needs "owner" and a list "agents"');
  }
  return a;
}

export const isTrusted = (login: string, a: Accounts) =>
  [a.owner, ...a.agents].some((x) => x.toLowerCase() === login.toLowerCase());

export interface Item { author: string; title: string; body: string }

/** The only text a prompt may be built from. Returns undefined for a stranger's item. */
export function trustedText(item: Item, comments: { author: string; body: string }[], a: Accounts): string | undefined {
  if (!isTrusted(item.author, a)) return undefined;
  const kept = comments.filter((c) => isTrusted(c.author, a)).map((c) => c.body);
  return [item.title, item.body, ...kept].join('\n\n');
}
