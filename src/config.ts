export interface Config {
  commands: { test: string; preview: string; e2e: string; typecheck?: string; lint?: string; build?: string };
  dataPaths: string[];
  releaseFiles: string[];
  testPaths: string[];
  lineEnabledAt: string;
  auditedAreas: string[];
}

export class ConfigError extends Error {}

const COMMANDS = ['test', 'preview', 'e2e', 'typecheck', 'lint', 'build'];
const REQUIRED = ['test', 'preview', 'e2e'];
const LISTS = ['dataPaths', 'releaseFiles', 'testPaths', 'auditedAreas'] as const;

function object(value: unknown, name: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ConfigError(`${name} must be an object`);
  return value as Record<string, unknown>;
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
  for (const key of Object.keys(root)) {
    if (key !== 'commands' && key !== 'lineEnabledAt' && !(LISTS as readonly string[]).includes(key)) throw new ConfigError(`unknown field: ${key}`);
  }
  const commands = object(root['commands'], 'commands');
  for (const [key, value] of Object.entries(commands)) {
    if (!COMMANDS.includes(key)) throw new ConfigError(`unknown field: commands.${key}`);
    if (typeof value !== 'string' || !value.trim()) throw new ConfigError(`commands.${key} must be a non-empty string`);
  }
  for (const key of REQUIRED) {
    if (!(key in commands)) throw new ConfigError(`the line does not run without commands.${key}`);
  }
  for (const key of LISTS) {
    const value = root[key];
    if (!Array.isArray(value) || value.some((v) => typeof v !== 'string')) throw new ConfigError(`${key} must be a list of strings`);
  }
  if (typeof root['lineEnabledAt'] !== 'string' || Number.isNaN(Date.parse(root['lineEnabledAt']))) throw new ConfigError('lineEnabledAt must be a date');
  return root as unknown as Config;
}
