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

const data = {
  kind: 'data',
  commands: { test: 'python -m ops.repo_check', scenario: 'python -m ops.scenarios', data: 'dbt build' },
  dataPaths: ['warehouse/entity/**'],
  releaseFiles: ['.github/workflows/**'],
  testPaths: ['.assembly/samples/**'],
  lineEnabledAt: '2027-01-01T00:00:00Z',
  auditedAreas: ['Sources'],
  data: {
    storeEnv: { STORAGE_ENDPOINT_URL: 'http://127.0.0.1:9000' },
    sourcePaths: ['ingestion/sources/<source>.yaml', 'ingestion/to_bronze/<source>/**'],
    deletingPaths: ['ops/retire*'],
    allowedWorkflows: [],
  },
};

test('S-DPL-002-1 a data config with a missing field is refused and the field is named', () => {
  assert.deepEqual(loadConfig(JSON.stringify(data)), data);
  for (const field of ['storeEnv', 'sourcePaths', 'deletingPaths', 'allowedWorkflows'] as const) {
    const { [field]: _, ...rest } = data.data;
    assert.throws(() => loadConfig(JSON.stringify({ ...data, data: rest })), new RegExp(`data\\.${field}`));
  }
  for (const command of ['test', 'scenario', 'data']) {
    const commands: Record<string, string> = { ...data.commands };
    delete commands[command];
    assert.throws(() => loadConfig(JSON.stringify({ ...data, commands })), new RegExp(`commands\\.${command}`));
  }
  const { data: _, ...noBlock } = data;
  assert.throws(() => loadConfig(JSON.stringify(noBlock)), /data must be an object/);
});

test('S-DPL-002-2 wrong values and unknown fields in a data config are refused', () => {
  const bad = (over: object) => () => loadConfig(JSON.stringify({ ...data, data: { ...data.data, ...over } }));
  assert.throws(bad({ sourcePaths: ['ingestion/common/**'] }), /<source>/);
  assert.throws(bad({ sourcePaths: [] }), /data\.sourcePaths/);
  assert.throws(bad({ storeEnv: {} }), /data\.storeEnv/);
  assert.throws(bad({ allowList: [] }), /unknown field: data\.allowList/);
  assert.throws(() => loadConfig(JSON.stringify({ ...data, kind: 'app' })), /kind/);
  assert.throws(() => loadConfig(JSON.stringify({ ...config, data: data.data })), /unknown field: data/);
});
