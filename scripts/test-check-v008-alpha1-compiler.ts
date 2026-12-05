import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { basename, isAbsolute } from 'node:path';
import test from 'node:test';
import { checkCompiler, negativeCases, type CompilerExecutor } from './check-v008-alpha1-compiler.ts';

type CompilerResult = ReturnType<CompilerExecutor>;
const ok = (stdout: string) => ({ status: 0, stdout, stderr: '', signal: null });
const bad = (stderr: string) => ({ status: 1, stdout: '', stderr, signal: null });
function simulated(transform: (result: ReturnType<typeof ok> | ReturnType<typeof bad>, args: string[]) => CompilerResult = result => result) {
  const calls: { binary: string; args: string[]; options: Parameters<CompilerExecutor>[2] }[] = [];
  const execute: CompilerExecutor = (binary, args, options) => {
    calls.push({ binary, args, options });
    assert.ok(isAbsolute(binary));
    assert.equal(options.shell, false);
    assert.equal(options.timeout, 60000);
    assert.equal(options.input, '');
    const [cmd, path] = args;
    let result;
    if (cmd === 'version') result = ok('scarp 0.0.8-alpha.1\n');
    else if (cmd === 'exec') result = ok('collection lookup: PASS\n');
    else if (basename(path) === 'collection_lookup.srp') result = ok('Verified\n');
    else {
      const fixture = negativeCases.find(([name]) => basename(path) === name + '.srp');
      assert.ok(fixture, 'Unknown negative fixture');
      assert.equal(readFileSync(path, 'utf8'), fixture[1] + '\n');
      result = bad(`error[${fixture[2]}]: test diagnostic\n`);
    }
    return transform(result, args);
  };
  return { calls, execute };
}

test('runner checks version, positive verify/exec, six negative cases and removes temporary workspace', () => {
  const { calls, execute } = simulated();
  assert.deepEqual(checkCompiler('test-scarp', execute), { version: 'scarp 0.0.8-alpha.1', positiveFixtures: 1, rejectedFixtures: 6, subprocesses: 9 });
  assert.equal(calls.length, 9);
  assert.ok(calls.every(call => call.options.cwd === calls[0].options.cwd));
  assert.ok(!existsSync(calls[0].options.cwd));
});
test('wrong version stops before any fixture runs', () => {
  const { calls, execute } = simulated(() => ok('scarp 0.0.7-alpha.5\n'));
  assert.throws(() => checkCompiler('test-scarp', execute), /Wrong compiler version/);
  assert.equal(calls.length, 1);
  assert.ok(!existsSync(calls[0].options.cwd));
});
test('missing executable, timeout and signal are not mistaken for expected diagnostics', () => {
  for (const result of [{ error: new Error('ENOENT') }, { error: new Error('ETIMEDOUT') }, { status: null, signal: 'SIGTERM' as const }]) {
    const { execute } = simulated(() => result);
    assert.throws(() => checkCompiler('test-scarp', execute), /Compiler process failed|without exit status/);
  }
});
test('positive static validation must not execute source', () => {
  const { execute } = simulated((r, args) => args[0] === 'verify' ? ok('collection lookup: PASS\n') : r);
  assert.throws(() => checkCompiler('test-scarp', execute), /Static verification executed/);
});
test('unexpected output or stderr rejects a positive execution', () => {
  for (const result of [ok('incorrect\n'), { ...ok('collection lookup: PASS\n'), stderr: 'unexpected\n' }, bad('runtime error')]) {
    const { execute } = simulated((r, args) => args[0] === 'exec' ? result : r);
    assert.throws(() => checkCompiler('test-scarp', execute));
  }
});
test('negative fixtures reject acceptance, wrong diagnostic, and unexpected stdout', () => {
  for (const result of [ok(''), bad('error[E9999]'), { ...bad('error[E0015]'), stdout: 'unexpected' }]) {
    const { calls, execute } = simulated((r, args) => args[0] === 'verify' && basename(args[1]) === 'array-index-type.srp' ? result : r);
    assert.throws(() => checkCompiler('test-scarp', execute));
    assert.ok(!existsSync(calls[0].options.cwd));
  }
});
test('normalizes CRLF without discarding extra whitespace', () => {
  const { execute } = simulated(r => ({ ...r, stdout: r.stdout.replaceAll('\n', '\r\n'), stderr: r.stderr.replaceAll('\n', '\r\n') }));
  assert.equal(checkCompiler('test-scarp', execute).subprocesses, 9);
});
test('requires explicit nonempty path', () => {
  for (const value of ['', ' ', undefined]) assert.throws(() => checkCompiler(value), /Explicit compiler executable path/);
});
