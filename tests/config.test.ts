import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../src/config.js';
import { config } from './helpers.js';

test('S-CORE-002-1 a complete config loads with all fields', () => {
  assert.deepEqual(loadConfig(JSON.stringify(config)), config);
});

test('S-CORE-002-2 a config without a test, preview or browser command is refused', () => {
  for (const missing of ['test', 'preview', 'e2e']) {
    const commands: Record<string, string> = { ...config.commands };
    delete commands[missing];
    assert.throws(() => loadConfig(JSON.stringify({ ...config, commands })), new RegExp(`commands.${missing}`));
  }
});

test('S-CORE-002-3 a misspelled field fails and is named', () => {
  assert.throws(() => loadConfig(JSON.stringify({ ...config, dataPath: [] })), /unknown field: dataPath/);
});
