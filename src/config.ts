export interface DataSettings {
  /** Environment that points the product code at the throwaway test store. Public values, never secrets. */
  storeEnv: Record<string, string>;
  /** Path patterns with `<source>` that tell which source a changed file belongs to. */
  sourcePaths: string[];
  /** Changes here delete or rewrite stored data, so they wait for the owner. */
  deletingPaths: string[];
  /** The only workflows a ticket with no code may start. */
  allowedWorkflows: string[];
}

export interface Config {
  /** Absent means a web app. */
  kind?: 'web' | 'data';
  commands: { test: string; preview?: string; e2e?: string; scenario?: string; data?: string; typecheck?: string; lint?: string; build?: string };
  data?: DataSettings;
  dataPaths: string[];
  releaseFiles: string[];
  testPaths: string[];
  lineEnabledAt: string;
  auditedAreas: string[];
}

export class ConfigError extends Error {}

const COMMANDS = {
  web: { required: ['test', 'preview', 'e2e'], optional: ['typecheck', 'lint', 'build'] },
  data: { required: ['test', 'scenario', 'data'], optional: ['typecheck', 'lint', 'build'] },
};
const DATA_LISTS = ['sourcePaths', 'deletingPaths', 'allowedWorkflows'] as const;
const LISTS = ['dataPaths', 'releaseFiles', 'testPaths', 'auditedAreas'] as const;

function object(value: unknown, name: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ConfigError(`${name} must be an object`);
  return value as Record<string, unknown>;
}

function strings(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || value.some((v) => typeof v !== 'string' || !v.trim())) throw new ConfigError(`${name} must be a list of strings`);
  return value as string[];
}

function dataSettings(value: unknown): void {
  const data = object(value, 'data');
  for (const key of Object.keys(data)) {
    if (key !== 'storeEnv' && !(DATA_LISTS as readonly string[]).includes(key)) throw new ConfigError(`unknown field: data.${key}`);
  }
  const env = Object.values(object(data['storeEnv'], 'data.storeEnv'));
  if (!env.length || env.some((v) => typeof v !== 'string' || !v.trim())) throw new ConfigError('data.storeEnv must name the test store in non-empty strings');
  for (const key of DATA_LISTS) strings(data[key], `data.${key}`);
  const sources = data['sourcePaths'] as string[];
  if (!sources.length || sources.some((p) => !p.includes('<source>'))) throw new ConfigError('data.sourcePaths needs at least one pattern, each with <source>');
}

/** Parses .assembly/config.json. Fails closed: anything unexpected refuses the repo. */
export function loadConfig(json: string): Config {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    throw new ConfigError(`config is not valid JSON: ${(e as Error).message}`);
  }
  const root = object(parsed, 'config');
  const kind = 'kind' in root ? root['kind'] : 'web';
  if (kind !== 'web' && kind !== 'data') throw new ConfigError('kind must be "web" or "data"');
  for (const key of Object.keys(root)) {
    if (key === 'data' && kind === 'data') continue;
    if (key !== 'kind' && key !== 'commands' && key !== 'lineEnabledAt' && !(LISTS as readonly string[]).includes(key)) throw new ConfigError(`unknown field: ${key}`);
  }
  const commands = object(root['commands'], 'commands');
  for (const [key, value] of Object.entries(commands)) {
    if (!COMMANDS[kind].required.includes(key) && !COMMANDS[kind].optional.includes(key)) throw new ConfigError(`unknown field: commands.${key}`);
    if (typeof value !== 'string' || !value.trim()) throw new ConfigError(`commands.${key} must be a non-empty string`);
  }
  for (const key of COMMANDS[kind].required) {
    if (!(key in commands)) throw new ConfigError(`the line does not run without commands.${key}`);
  }
  for (const key of LISTS) strings(root[key], key);
  if (kind === 'data') dataSettings(root['data']);
  if (typeof root['lineEnabledAt'] !== 'string' || Number.isNaN(Date.parse(root['lineEnabledAt']))) throw new ConfigError('lineEnabledAt must be a date');
  return root as unknown as Config;
}
