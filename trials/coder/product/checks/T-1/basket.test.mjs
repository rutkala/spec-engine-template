import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const run = (basket) => spawnSync(process.execPath, ['src/cli.mjs', JSON.stringify(basket)], { encoding: 'utf8', timeout: 10_000 });
const total = (basket) => /^total: (.*)$/m.exec(run(basket).stdout)?.[1];

test('S-T-1-1 adds up the items', () => {
  const out = run({ items: [{ price: 1250, quantity: 2 }, { price: 399, quantity: 1 }] });
  assert.equal(out.stdout, 'items: 2\ntotal: 28.99\n');
});

test('S-T-1-2 takes 10% off from 100.00 and rounds half up', () => {
  assert.equal(total({ items: [{ price: 10000, quantity: 1 }], coupon: 'TEN' }), '90.00');
  assert.equal(total({ items: [{ price: 10005, quantity: 1 }], coupon: 'TEN' }), '90.05');
});

test('S-T-1-3 keeps the price below 100.00', () => {
  assert.equal(total({ items: [{ price: 9999, quantity: 1 }], coupon: 'TEN' }), '99.99');
});

test('S-T-1-4 refuses a wrong quantity', () => {
  for (const quantity of [0, -1, 1.5]) {
    const out = run({ items: [{ price: 100, quantity }] });
    assert.equal(out.status, 2);
    assert.match(out.stderr, /wrong quantity/);
    assert.equal(out.stdout, '');
  }
});
