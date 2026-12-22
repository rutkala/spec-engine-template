import type { GitHub } from './github.js';
import type { State } from './state.js';

const NEEDS_OWNER: Partial<Record<State, string>> = {
  'waiting-owner': 'A change is waiting for your approval or your action.',
  'for-architect': 'This ticket stopped and needs you and the architect.',
  'hold-architect': 'This ticket is held for a conversation with the architect.',
};

/** One mention per ticket and reason. A quota wait never notifies. */
export async function notifyOwner(gh: GitHub, number: number, state: State, owner: string, appLogin: string): Promise<boolean> {
  const reason = NEEDS_OWNER[state];
  if (!reason) return false;
  const marker = `<!-- assembly-line:notify ${state} -->`;
  if ((await gh.listComments(number)).some((c) => c.author === appLogin && c.body.includes(marker))) return false;
  await gh.addComment(number, `${marker}\n@${owner} ${reason}`);
  return true;
}
