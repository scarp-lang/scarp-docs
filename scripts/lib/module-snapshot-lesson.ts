import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { extractCodeFences } from './code-fences.ts'
import { isActiveDocumentationSource } from './current-publication.ts'

const lesson = 'guide/alpha5-module-snapshots.md'
const files = ['lib/positions.srp', 'lib/updates.srp', 'main.srp'] as const

export function verifyModuleSnapshotLesson(root: string, compiler?: string): void {
  const examples = ['', 'hi/'].map(locale => {
    const path = locale + lesson
    assert.ok(isActiveDocumentationSource(path, 'v0.0.7-alpha.5'))
    assert.ok(!isActiveDocumentationSource(path, 'v0.0.7-alpha.3'))
    const source = readFileSync(join(root, 'docs', path), 'utf8')
    assert.ok(source.includes('scarp-current-source: e36ad4164244742bdfea65465783e274686dacda'))
    let after = 0
    for (const file of files) {
      const position = source.indexOf('`' + file + '`', after)
      assert.ok(position >= after, 'Expected the three module filenames in example order')
      after = position + file.length + 2
    }
    return extractCodeFences(source).map(({ language, code }) => ({ language, code }))
  })
  assert.deepEqual(examples[0], examples[1], 'English and Hindi module examples must agree')
  const blocks = examples[0]!
  assert.deepEqual(blocks.map(x => x.language), ['scarp', 'scarp', 'scarp', 'sh', 'text'])
  assert.equal(blocks[3]!.code, 'scarp verify main.srp\nscarp exec main.srp')
  assert.equal(blocks[4]!.code, '8 99 100\n4 12 3')
  if (!compiler) return

  const work = mkdtempSync(join(tmpdir(), 'scarp-module-snapshots-'))
  const run = (...args: string[]) => {
    const result = spawnSync(resolve(compiler), args, {
      cwd: work, encoding: 'utf8', timeout: 15_000, maxBuffer: 1 << 20,
    })
    assert.ifError(result.error)
    assert.equal(result.signal, null)
    return result
  }
  const success = (result: ReturnType<typeof run>, expected: string) => {
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stderr, '')
    assert.equal(result.stdout, expected)
  }
  const failure = (result: ReturnType<typeof run>, code: string) => {
    assert.notEqual(result.status, 0)
    assert.equal(result.stdout, '', 'A rejected program must not emit stdout')
    const diagnostic = JSON.parse(result.stderr) as {
      code: string
      primary: { path: string }
      related: { location: { path: string } }[]
    }
    assert.equal(diagnostic.code, code)
    return diagnostic
  }
  try {
    mkdirSync(join(work, 'lib'))
    for (const [index, file] of files.entries()) {
      writeFileSync(join(work, file), blocks[index]!.code + '\n')
    }
    success(run('verify', '--', 'main.srp'), '')
    success(run('exec', '--', 'main.srp'), blocks[4]!.code + '\n')

    writeFileSync(join(work, 'private.srp'),
      'import "lib/updates.srp" as updates;\nprint("unused output");\nprint(updates.revision_slot());\n')
    const diagnostic = failure(run('exec', '--diagnostic-format=json', '--', 'private.srp'), 'E0041')
    assert.match(diagnostic.primary.path, /private\.srp$/)
    assert.ok(diagnostic.related.some(item => /updates\.srp$/.test(item.location.path)))
    failure(run('exec', '--diagnostic-format=json', '--max-array-bytes', '0', '--', 'main.srp'), 'E0064')

    // Find the allocation charge of a single snapshot without baking in an
    // architecture-specific byte count. Sharing does not recharge it; leaving
    // scope before creating a second array does not refund it.
    const budgetRun = (file: string, budget: number) =>
      run('exec', '--diagnostic-format=json', '--max-array-bytes', String(budget), '--', file)
    writeFileSync(join(work, 'single.srp'), 'bind value = [array: 4, 8, 12];\nprint(value[1]);\n')
    writeFileSync(join(work, 'alias.srp'),
      'bind value = [array: 4, 8, 12];\nbind alias = value;\nprint(alias[1]);\n')
    writeFileSync(join(work, 'sequential.srp'), [
      'if true { bind value = [array: 4, 8, 12]; print(value[1]); }',
      'if true { bind value = [array: 4, 8, 12]; print(value[1]); }',
    ].join('\n') + '\n')
    let lo = 0
    let hi = 4096
    failure(budgetRun('single.srp', lo), 'E0064')
    success(budgetRun('single.srp', hi), '8\n')
    while (hi - lo > 1) {
      const mid = lo + Math.floor((hi - lo) / 2)
      const result = budgetRun('single.srp', mid)
      if (result.status === 0) {
        success(result, '8\n')
        hi = mid
      } else {
        failure(result, 'E0064')
        lo = mid
      }
    }
    success(budgetRun('alias.srp', hi), '8\n')
    failure(budgetRun('sequential.srp', hi), 'E0064')
    success(budgetRun('sequential.srp', 2 * hi), '8\n8\n')
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}
