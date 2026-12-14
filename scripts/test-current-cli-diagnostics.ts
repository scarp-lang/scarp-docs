import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractCodeFences } from './lib/code-fences.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
function bilingualExample(name: string) {
  const marker = `<!-- scarp-example: ${name} -->`
  const examples = ['', 'hi/'].map(locale => {
    const page = readFileSync(join(root, 'docs', locale, 'guide/current.md'), 'utf8')
    const blocks = page.split(marker)
    assert.equal(blocks.length, 2, `Expected one ${name} lesson in ${locale}`)
    const section = blocks[1]!.split(/^#{2,3} /m, 1)[0]!
    return extractCodeFences(section).map(({ language, code }) => ({ language, code }))
  })
  assert.deepEqual(examples[0], examples[1], `Bilingual ${name} examples must match byte for byte`)
  return examples[0]!
}
const blocks = bilingualExample('verify-check-exec')
assert.deepEqual(blocks.map(block => block.language), ['scarp', 'sh', 'scarp', 'sh'])
const contracts = bilingualExample('runtime-contracts')
assert.deepEqual(contracts.map(block => block.language), ['scarp', 'text'])

const arg = process.argv[2]
assert.ok(arg, 'Pass the path to the pinned alpha.5 compiler')
const compiler = resolve(arg)
const cwd = mkdtempSync(join(tmpdir(), 'scarp-docs-cli-'))
const cli = (args: string[], input = '') => {
  const result = spawnSync(compiler, args, { cwd, input, encoding: 'utf8', timeout: 15_000, maxBuffer: 1 << 20 })
  assert.ifError(result.error)
  assert.equal(result.signal, null)
  return result
}
const diagnose = (command: string, path: string, input?: string) =>
  cli([command, '--diagnostic-format=json', '--', path], input)
const success = (result: ReturnType<typeof cli>, stdout = '') => {
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stderr, '')
  assert.equal(result.stdout, stdout)
}
interface Diagnostic {
  schema_version: number
  severity: string
  message: string
  code: string
  span_encoding: string
  column_encoding: string
  position_base: number
  primary: {
    path: string
    span: [number, number]
    start: { line: number, column: number }
    end: { line: number, column: number }
  }
  related: Array<{ message: string; location: Diagnostic['primary'] }>
}
function failure(result: ReturnType<typeof cli>, code: string): Diagnostic {
  assert.notEqual(result.status, 0)
  assert.equal(result.stdout, '', 'A rejected program must not emit partial stdout')
  const diagnostic = JSON.parse(result.stderr) as Diagnostic
  assert.equal(diagnostic.code, code)
  assert.equal(diagnostic.severity, 'error')
  assert.equal(diagnostic.schema_version, 1)
  assert.equal(diagnostic.span_encoding, 'utf-8-bytes')
  assert.equal(diagnostic.column_encoding, 'unicode-scalar')
  assert.equal(diagnostic.position_base, 1)
  return diagnostic
}

try {
  success(cli(['version']), 'scarp 0.0.7-alpha.5\n')
  writeFileSync(join(cwd, 'runtime.srp'), blocks[0]!.code + '\n')
  success(diagnose('verify', 'runtime.srp'))
  failure(diagnose('check', 'runtime.srp'), 'E0008')
  failure(diagnose('exec', 'runtime.srp'), 'E0008')

  const types = blocks[2]!.code + '\n'
  writeFileSync(join(cwd, 'types.srp'), types)
  const diagnostic = failure(diagnose('verify', 'types.srp'), 'E0015')
  const [start, end] = diagnostic.primary.span
  assert.deepEqual(diagnostic.primary.span, [58, 65])
  assert.equal(Buffer.from(types).subarray(start, end).toString('utf8'), '"eight"')
  assert.deepEqual(diagnostic.primary.start, { line: 1, column: 47 })
  assert.deepEqual(diagnostic.primary.end, { line: 1, column: 54 })
  assert.equal([...types].slice(46, 53).join(''), '"eight"')

  writeFileSync(join(cwd, 'ok.srp'), 'print(42);\n')
  success(diagnose('verify', 'ok.srp'))
  success(diagnose('check', 'ok.srp'))
  success(diagnose('exec', 'ok.srp'), '42\n')
  writeFileSync(join(cwd, 'input.srp'), 'bind line: string = read_line();\nprint(line);\n')
  success(diagnose('verify', 'input.srp'))
  failure(diagnose('check', 'input.srp', 'Scarp\n'), 'E0054')
  success(diagnose('exec', 'input.srp', 'Scarp\n'), 'Scarp\n')
  const program = contracts[0]!.code + '\n'
  const path = 'reservation.srp'
  writeFileSync(join(cwd, path), program)
  success(diagnose('verify', path))
  success(diagnose('check', path))
  success(diagnose('exec', path), contracts[1]!.code + '\n')
  const onlyDeclaration = program.split(/^print\(/m, 1)[0]!
  for (const [call, code, phase, fragment] of [
    ['reserve(start: 10, count: -1, end: 9)', 'E0026', 'needs contract failed', 'needs count >= 0;'],
    ['reserve(start: 10, count: 4, end: 13)', 'E0026', 'ensures contract failed', 'ensures result <= end;'],
    ['reserve(start: (-9223372036854775807 - 1), count: -1)', 'E0007', 'integer arithmetic overflow', '+'],
  ] as const) {
    const source = onlyDeclaration + 'print("queued");\n' + `print(${call});\n`
    writeFileSync(join(cwd, path), source)
    success(diagnose('verify', path))
    for (const command of ['check', 'exec']) {
      const report = failure(diagnose(command, path), code)
      assert.ok(report.related[0]?.message.startsWith('called funcra reserve'))
      const excerpt = (span: [number, number]) => Buffer.from(source).subarray(...span).toString('utf8')
      assert.equal(excerpt(report.primary.span), fragment)
      assert.equal(excerpt(report.related[0]!.location.span), call)
      assert.ok(report.message.startsWith(phase), report.message)
    }
  }
  console.log('PASS: bilingual static/runtime CLI examples, atomic contract failures, and exact JSON spans')
} finally {
  rmSync(cwd, { force: true, recursive: true })
}
