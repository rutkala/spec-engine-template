import type { GitHub } from './github.js';
import { isCounterComment, readCounters, renderCounters, type Counters } from './state.js';

/** Updates the one permanent comment that holds a ticket's cost and outcome. */
export async function updateSummary(gh: GitHub, number: number, appLogin: string, change: (c: Counters) => Counters): Promise<Counters> {
  const comments = await gh.listComments(number);
  const next = change(readCounters(comments, appLogin));
  const existing = comments.find((c) => isCounterComment(c, appLogin));
  if (existing) await gh.updateComment(existing.id, renderCounters(next));
  else await gh.addComment(number, renderCounters(next));
  return next;
}
