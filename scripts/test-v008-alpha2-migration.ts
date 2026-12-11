// Offline metadata/source checks, plus exact published-compiler checks when a
// verified binary path is supplied. No network or stateful project edits.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { extractCodeFences } from './lib/code-fences.ts'
import { commandAdvice, LATEST_RELEASE, RELEASES } from './lib/command-finder.ts'
import { isActiveDocumentationSource } from './lib/current-publication.ts'
import { checkSnippetPolicy } from './lib/snippet-policy.ts'

const tag = 'v0.0.8-alpha.2'
const commit = '65dd873ef80347ca31b29b2e0e7b3d798337a568'
const slug = 'guide/nominal-complexity-v008-alpha2'
const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const published = JSON.parse(read('data/compiler-v008-alpha2-release.json'))
const active = JSON.parse(read('data/compiler-latest-release.json'))
if (active.compilerRef === tag) {
  assert.deepEqual(active, published, 'Current snapshot diverges from its immutable version record')
  assert.equal(LATEST_RELEASE, tag)
  assert.equal(RELEASES.at(-1)?.source, commit)
}
assert.equal(published.compilerRef, tag)
assert.equal(published.compilerCommit, commit)
assert.deepEqual(commandAdvice(tag, 'exec-default').commands, ['scarp exec'])
assert.deepEqual(commandAdvice(tag, 'test-json-v2').commands, ['scarp test --json=v2 PROJECT_DIRECTORY'])
assert.equal(commandAdvice(tag, 'native-exe').supported, true)

const pages = ['', 'hi/'].map(locale => {
  const source = locale + slug + '.md'
  const doc = read('docs/' + source)
  const release = read('docs/' + locale + 'releases/' + tag + '.md')
  assert.ok(release.includes('](/' + locale + slug + ')'), release)
  assert.ok(doc.includes('scarp-current-source: ' + commit))
  assert.equal(isActiveDocumentationSource(source, tag), true)
  assert.equal(isActiveDocumentationSource(source, 'v0.0.8-alpha.1'), false)
  assert.equal(isActiveDocumentationSource(locale + 'releases/v0.0.7-alpha.5.md', tag), false)
  assert.deepEqual(checkSnippetPolicy(doc), [])
  assert.ok(doc.includes('65506') && doc.includes('65539') && doc.includes('[76, 104)'))
  return extractCodeFences(doc).map(({ language, code }) => ({ language, code }))
})
assert.deepEqual(pages[0], pages[1], 'English and Hindi nominal-boundary source/commands differ')
const blocks = pages[0]!
assert.deepEqual(blocks.map(x => x.language), ['scarp', 'sh', 'scarp', 'sh'])
assert.equal(blocks[1]!.code, 'scarp verify --diagnostic-format=json -- within.srp\nscarp exec within.srp')
assert.equal(blocks[3]!.code, 'scarp verify --diagnostic-format=json -- oversized.srp')
const workflow = 'tooling/current-cli-v008-alpha2'
const [workflowEn, workflowHi] = ['', 'hi/'].map(locale => {
  const source = locale + workflow + '.md'
  const doc = read('docs/' + source)
  assert.ok(doc.includes('scarp-current-source: ' + commit))
  assert.equal(isActiveDocumentationSource(source, tag), true)
  assert.equal(isActiveDocumentationSource(source, 'v0.0.8-alpha.1'), false)
  assert.deepEqual(checkSnippetPolicy(doc), [])
  return extractCodeFences(doc).map(({ language, code }) => ({ language, code }))
})
assert.deepEqual(workflowEn, workflowHi, 'Bilingual available project commands differ')
const workflowBlocks = workflowEn!
assert.deepEqual(workflowBlocks.map(x => x.language), ['sh','sh','scarp','sh'])
const commands = [
  'scarp init demo', 'scarp project info --json demo', 'scarp verify demo', 'scarp exec demo',
  'scarp inspect modules --json demo', 'scarp inspect symbols --json demo/src/main.srp',
  'scarp inspect references --json demo/src/main.srp', 'scarp inspect ast demo/src/main.srp',
  'scarp diagnose --json', 'scarp test --list demo', 'scarp test --require-tests demo',
  'scarp test --json demo', 'scarp test --json=v2 demo'
]
assert.deepEqual(workflowBlocks.filter(x=>x.language==='sh').flatMap(x=>x.code.split('\n')), commands)
for (const task of ['run-file','project-info','inspect-project','exec-default','test-json-v2'] as const) {
  assert.equal(commandAdvice(tag, task).reference, '/' + workflow)
}
assert.equal(commandAdvice('v0.0.7-alpha.5', 'project-info').reference, '/tooling/project-alpha8')
const typeExamples = ['', 'hi/'].map(locale =>
  extractCodeFences(read('docs/' + locale + 'guide/current-types.md'))
    .map(({ language, code }) => ({ language, code })))
assert.deepEqual(typeExamples[0], typeExamples[1], 'Bilingual type examples differ')
const samples = typeExamples[0]!
assert.deepEqual(samples.map(x=>x.language), Array.from({length:5},()=>['scarp','text']).flat())
const diagnosticMarker = '<!-- scarp-example: verify-check-exec -->'
const diagnosticExamples = ['', 'hi/'].map(locale => {
  const page = read('docs/' + locale + 'guide/current.md')
  const sections = page.split(diagnosticMarker)
  assert.equal(sections.length, 2)
  return extractCodeFences(sections[1]!.split(/^#{2,3} /m, 1)[0]!)
    .map(({ language, code }) => ({ language, code }))
})
assert.deepEqual(diagnosticExamples[0], diagnosticExamples[1], 'Bilingual diagnostics examples differ')
const diagnosticBlocks = diagnosticExamples[0]!
assert.deepEqual(diagnosticBlocks.map(x => x.language), ['scarp', 'sh', 'scarp', 'sh'])
const compilerArg = process.argv[2]
if (!compilerArg) {
  console.log('PASS: exact alpha.2 metadata, active/retired routes, bilingual source code and CLI table')
} else {
  const dir = mkdtempSync(join(tmpdir(), 'scarp-docs-alpha2-types-'))
  const cli = (...args: string[]) => {
    const result = spawnSync(resolve(compilerArg), args, {
      cwd: dir, encoding: 'utf8', timeout: 15_000, maxBuffer: 1 << 20
    })
    assert.ifError(result.error)
    assert.equal(result.signal, null)
    return result
  }
  const success = (result: ReturnType<typeof cli>, stdout = '') => {
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stderr, '')
    assert.equal(result.stdout, stdout)
  }
  const reports = (src: string, path: string, code: string, excerpt?: string, mode = 'verify') => {
    writeFileSync(join(dir, path), src)
    const result = cli(mode, '--diagnostic-format=json', '--', path)
    assert.equal(result.status, 1, result.stderr)
    assert.equal(result.stdout, '')
    const diagnostic = JSON.parse(result.stderr)
    assert.equal(diagnostic.code, code)
    assert.equal(diagnostic.schema_version, 1)
    assert.equal(diagnostic.span_encoding, 'utf-8-bytes')
    assert.equal(diagnostic.column_encoding, 'unicode-scalar')
    const [start, end] = diagnostic.primary.span as [number, number]
    if (excerpt !== undefined) assert.equal(Buffer.from(src).subarray(start, end).toString('utf8'), excerpt)
    return diagnostic
  }
  try {
    success(cli('version'), 'scarp ' + tag.slice(1) + '\n')
    writeFileSync(join(dir, 'within.srp'), blocks[0]!.code + '\n')
    success(cli('verify', '--diagnostic-format=json', '--', 'within.srp'))
    success(cli('exec', 'within.srp'), 'validated\n')
    const over = reports(blocks[2]!.code + '\n', 'oversized.srp', 'E0047', 'array<variant Payload, 1986>')
    assert.deepEqual(over.primary.span, [76, 104])
    assert.deepEqual(over.primary.start, { line: 3, column: 13 })
    assert.deepEqual(over.primary.end, { line: 3, column: 41 })
    assert.match(over.help, /fixed-array lengths/)
    reports('record Payload { full: array<integer, 31> }\n' +
      'funcra accept(input: array<record Payload, 1986>) -> integer { return 0; }\n', 'parameter.srp', 'E0047', 'input')
    reports('bind value: array<variant Missing, 1986> = 0;\n', 'unknown.srp', 'E0074', 'array<variant Missing, 1986>')
    const runtime = diagnosticBlocks[0]!.code + '\n'
    writeFileSync(join(dir, 'runtime.srp'), runtime)
    success(cli('verify', '--diagnostic-format=json', '--', 'runtime.srp'))
    reports(runtime, 'runtime.srp', 'E0008', undefined, 'check')
    reports(runtime, 'runtime.srp', 'E0008', undefined, 'exec')
    const utf8 = reports(diagnosticBlocks[2]!.code + '\n', 'unicode.srp', 'E0015', '"eight"')
    assert.deepEqual(utf8.primary.span, [58, 65])
    assert.deepEqual(utf8.primary.start, { line: 1, column: 47 })
    assert.deepEqual(utf8.primary.end, { line: 1, column: 54 })
    for (let i = 0; i < samples.length; i += 2) {
      const file = 'types-' + i / 2 + '.srp'
      writeFileSync(join(dir, file), samples[i]!.code + '\n')
      success(cli('verify', '--', file))
      success(cli('exec', '--', file), samples[i + 1]!.code + '\n')
    }
    const runPattern = (i: number) => cli(...commands[i]!.split(' ').slice(1))
    const parseSuccess = (r: ReturnType<typeof cli>) => {
      assert.equal(r.status, 0, r.stderr)
      assert.equal(r.stderr, '')
      return JSON.parse(r.stdout)
    }
    success(runPattern(0), 'Created Scarp project: demo\n')
    const info = parseSuccess(runPattern(1))
    assert.equal(info.schema_version, 1)
    assert.equal(info.format, 'v2')
    assert.equal(info.manifest, 'scarp.project')
    assert.equal(info.entry, 'src/main.srp')
    success(runPattern(2))
    success(runPattern(3), 'Hello from Scarp!\n')
    const modules = parseSuccess(runPattern(4))
    assert.equal(modules.schema_version, 1)
    assert.equal(modules.modules.length, 1)
    assert.match(modules.modules[0].path, /src[/\\]main\.srp$/)
    for (const [index, kind] of [[5, 'scarp.symbols'], [6, 'scarp.references']] as const) {
      const navigation = parseSuccess(runPattern(index))
      assert.equal(navigation.kind, kind)
      assert.equal(navigation.span_encoding, 'utf-8-bytes')
      assert.equal(navigation.column_encoding, 'unicode-scalar')
    }
    const ast = runPattern(7)
    assert.equal(ast.status, 0, ast.stderr)
    assert.equal(ast.stderr, '')
    assert.match(ast.stdout, /^Program \{/)
    const host = parseSuccess(runPattern(8))
    assert.equal(host.version, tag.slice(1))
    assert.equal(host.execution, 'interpreter')
    const empty = runPattern(10)
    assert.notEqual(empty.status, 0, 'Empty project must not pass with --require-tests')
    writeFileSync(join(dir, 'demo', 'tests', 'arithmetic.srp'), workflowBlocks[2]!.code + '\n')
    success(runPattern(9), 'tests/arithmetic.srp\n1 tests discovered\n')
    success(runPattern(10), 'PASS tests/arithmetic.srp\n1 passed, 0 failed\n')
    for (const [index, schema] of [[11, 1], [12, 2]] as const) {
      const tests = parseSuccess(runPattern(index))
      assert.equal(tests.schema_version, schema)
      assert.equal(tests.discovered, 1)
      assert.equal(tests.passed, 1)
      assert.deepEqual(tests.tests, [{ path: 'tests/arithmetic.srp', status: 'passed' }])
    }
    console.log('PASS: 34 exact alpha.2 CLI checks: nominal boundary and diagnostics (6), verify/check/exec and Unicode diagnostics (4), five type examples verify/exec (10), and real project workflow (14)')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
