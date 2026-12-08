import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractCodeFences } from './lib/code-fences.ts'

const docs = fileURLToPath(new URL('../docs/', import.meta.url))
const marker = '<!-- scarp-example: short-circuit-guards -->'
const lessons = ['', 'hi/'].map(locale => {
  const page = readFileSync(join(docs, locale, 'guide/current.md'), 'utf8')
  const sections = page.split(marker)
  assert.equal(sections.length, 2, 'Expected one short-circuit lesson in ' + locale)
  const section = sections[1]!.split(/^## /m, 1)[0]!
  return extractCodeFences(section).map(({ language, code }) => ({ language, code }))
})
assert.deepEqual(lessons[0], lessons[1], 'Bilingual guard examples and stdout must match')
const blocks = lessons[0]!
assert.deepEqual(blocks.map(block => block.language), ['scarp', 'text', 'scarp', 'scarp'])

const arg = process.argv[2]
assert.ok(arg, 'Pass the exact published v0.0.7-alpha.5 or v0.0.8-alpha.1 compiler')
const compiler = resolve(arg)
const cwd = mkdtempSync(join(tmpdir(), 'scarp-docs-guards-'))
function run(args: string[]) {
  const result = spawnSync(compiler, args, { cwd, encoding: 'utf8', timeout: 15_000, maxBuffer: 1 << 20 })
  assert.ifError(result.error)
  assert.equal(result.signal, null)
  return result
}
function check(mode: 'verify' | 'exec', filename: string, expected: { stdout: string; code?: string }) {
  const result = run([mode, '--diagnostic-format=json', '--', filename])
  assert.equal(result.stdout, expected.stdout, filename + ': unexpected stdout')
  if (expected.code) {
    assert.notEqual(result.status, 0, filename + ': unexpected success')
    const diagnostic = JSON.parse(result.stderr)
    assert.equal(diagnostic.severity, 'error')
    assert.equal(diagnostic.code, expected.code, result.stderr)
  } else {
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stderr, '')
  }
}
try {
  const version = run(['version'])
  assert.equal(version.status, 0, version.stderr)
  assert.match(version.stdout, /^scarp (?:0\.0\.7-alpha\.5|0\.0\.8-alpha\.1)\n$/)
  for (const [filename, index] of [['guards.srp', 0], ['late-bound.srp', 2], ['bad-type.srp', 3]] as const) {
    writeFileSync(join(cwd, filename), blocks[index]!.code + '\n')
  }
  check('verify', 'guards.srp', { stdout: '' })
  check('exec', 'guards.srp', { stdout: blocks[1]!.code + '\n' })
  check('verify', 'late-bound.srp', { stdout: '' })
  check('exec', 'late-bound.srp', { stdout: '', code: 'E0033' })
  check('verify', 'bad-type.srp', { stdout: '', code: 'E0015' })
  console.log('PASS: bilingual guard examples and static/runtime boundaries (' + version.stdout.trim() + ')')
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
