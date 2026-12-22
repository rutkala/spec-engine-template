import type { Switches } from '../scheduler.js';

/** Repo variables set by the pause, resume and stop buttons. */
export const switchesFrom = (env: Record<string, string | undefined>): Switches => ({
  paused: env['LINE_PAUSED'] === 'true',
  stopped: env['LINE_STOPPED'] === 'true',
});
