import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseTicket, renderTicket, type Ticket } from '../src/ticket/format.js';

const ticket: Ticket = {
  goal: 'Show totals', requirements: ['FR-001'], change: ['src/a.ts'], create: [],
  scenarios: [{ id: 'S-1', given: 'a list', when: 'opened', then: 'a total shows' }], severity: 'annoyance', blockedBy: [3],
};

test('S-CORE-003-1 rendered text is unchanged by a parse and render', () => {
  const text = renderTicket(ticket);
  assert.equal(renderTicket(parseTicket(text)), text);
  assert.deepEqual(parseTicket(text), ticket);
  assert.doesNotThrow(() => parseTicket(readFileSync('templates/ticket.md', 'utf8')));
});

test('S-CORE-003-2 a body without scenarios names the section', () => {
  const text = renderTicket(ticket).replace(/## Scenarios\n.*\n/, '');
  assert.throws(() => parseTicket(text), /missing section: Scenarios/);
});
