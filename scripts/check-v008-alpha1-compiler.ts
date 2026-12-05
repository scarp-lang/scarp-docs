import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncOptionsWithStringEncoding } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
type NegativeCase = readonly [name: string, source: string, diagnostic: string];
export const negativeCases = Object.freeze(([
  ['array-index-type', 'print(array_get([array: 1], true));', 'E0015'],
  ['list-index-type', 'print(list_get([list: 1], "0"));', 'E0015'],
  ['map-key-type', 'print(map_get([map: 1: true], "1"));', 'E0015'],
  ['array-arity', 'print(array_get([array: 1]));', 'E0024'],
  ['list-arity', 'print(list_get([list: 1], 0, 2));', 'E0024'],
  ['map-arity', 'print(map_get([map: 1: 2]));', 'E0024'],
] satisfies NegativeCase[]).map(entry => Object.freeze(entry)));

interface CompilerProcessResult {
  status?: number | null;
  stdout?: string;
  stderr?: string;
  signal?: NodeJS.Signals | null;
  error?: Error;
}
export type CompilerExecutor = (binary: string, args: string[], options: SpawnSyncOptionsWithStringEncoding & { cwd: string }) => CompilerProcessResult;

const normalize = (text: string) => text.replace(/\r\n/g, '\n');
function checkedRun(binary: string, args: string[], cwd: string, execute: CompilerExecutor) {
  const result = execute(binary, args, {
    cwd, encoding: 'utf8', timeout: 60000, maxBuffer: 2 * 1024 * 1024,
    windowsHide: true, shell: false, input: '',
  });
  assert.ok(!result.error, `Compiler process failed: ${result.error}`);
  assert.ok(typeof result.status === 'number' && Number.isInteger(result.status) && !result.signal, 'Compiler terminated without exit status');
  assert.ok(typeof result.stdout === 'string');
  assert.ok(typeof result.stderr === 'string');
  return { status: result.status, stdout: normalize(result.stdout), stderr: normalize(result.stderr) };
}
function success(result: ReturnType<typeof checkedRun>, label: string) {
  assert.equal(result.status, 0, `${label}: ${result.stderr}`);
  assert.equal(result.stderr, '', `${label}: unexpected stderr`);
}

/** Run a caller-supplied, already verified release executable. No shell or PATH fallback. */
export function checkCompiler(binary: unknown, execute: CompilerExecutor = spawnSync) {
  assert.ok(typeof binary === 'string' && binary.trim(), 'Explicit compiler executable path required');
  const compiler = resolve(binary);
  const working = mkdtempSync(join(tmpdir(), 'scarp-v008-'));
  const run = (args: string[]) => checkedRun(compiler, args, working, execute);
  try {
    const version = run(['version']);
    success(version, 'version');
    assert.equal(version.stdout, 'scarp 0.0.8-alpha.1\n', 'Wrong compiler version');
    const source = join(root, 'conformance/v008-alpha1/collection_lookup.srp');
    const expected = normalize(readFileSync(join(root, 'conformance/v008-alpha1/collection_lookup.stdout'), 'utf8'));
    const verify = run(['verify', source]);
    success(verify, 'verify positive fixture');
    assert.ok(!verify.stdout.includes(expected.trimEnd()), 'Static verification executed the fixture');
    const output = run(['exec', source]);
    success(output, 'execute positive fixture');
    assert.equal(output.stdout, expected, 'Unexpected positive fixture output');
    for (const [name, text, code] of negativeCases) {
      const path = join(working, name + '.srp');
      writeFileSync(path, text + '\n', { flag: 'wx' });
      const rejected = run(['verify', path]);
      assert.notEqual(rejected.status, 0, `${name}: invalid source accepted`);
      assert.match(rejected.stderr, new RegExp(`\\b${code}\\b`), `${name}: wrong diagnostic`);
      assert.equal(rejected.stdout, '', `${name}: unexpected stdout`);
    }
    return { version: version.stdout.trim(), positiveFixtures: 1, rejectedFixtures: negativeCases.length, subprocesses: 3 + negativeCases.length };
  } finally {
    rmSync(working, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    assert.equal(process.argv.length, 3, 'Usage: node --import tsx scripts/check-v008-alpha1-compiler.ts /path/to/scarp');
    const result = checkCompiler(process.argv[2]);
    console.log(JSON.stringify(result, null, 2));
    console.log('PASS: released compiler collection lookup conformance');
  } catch (error) {
    console.error(`FAIL: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
