import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { extractCodeFences } from './lib/code-fences.ts'
import { validateCompilerEvidence, type CompilerReleaseEvidence } from './lib/compiler-release-drift.ts'
import { isActiveDocumentationSource } from './lib/current-publication.ts'

const compilerPath = process.argv[2]
assert.ok(compilerPath, 'Usage: npm run test:v008-alpha2-small-floats -- /path/to/scarp')
const compiler = resolve(compilerPath)
const tag = 'v0.0.8-alpha.2'
const commit = '65dd873ef80347ca31b29b2e0e7b3d798337a568'
const manifest = JSON.parse(readFileSync(
  new URL('../data/compiler-v008-alpha2-release.json', import.meta.url), 'utf8'
)) as CompilerReleaseEvidence
assert.deepEqual(validateCompilerEvidence(manifest), [])
assert.equal(manifest.compilerCommit, commit)
assert.equal(manifest.compilerRef, tag)
assert.equal(manifest.releasedAt, '2026-12-10T11:40:09Z')
const download = 'https://github.com/scarp-lang/scarp/releases/download/' + tag + '/'
const pages = ['', 'hi/'].map(locale => {
  const source = locale + 'tutorials/small-floats-v008-alpha2.md'
  const release = locale + 'releases/' + tag + '.md'
  for (const route of [source, release]) {
    assert.equal(isActiveDocumentationSource(route, tag), true, route)
    assert.equal(isActiveDocumentationSource(route, 'v0.0.7-alpha.5'), false, route)
    assert.equal(isActiveDocumentationSource(route, 'v0.0.8-alpha.1'), false, route)
    assert.equal(isActiveDocumentationSource(route, 'v0.0.8-alpha.3'), false, route)
  }
  const releasePage = readFileSync(new URL('../docs/' + release, import.meta.url), 'utf8')
  assert.ok(releasePage.includes('](/' + source.slice(0, -3) + ')'), release)
  assert.ok(releasePage.includes('https://github.com/scarp-lang/scarp/commit/' + commit), release)
  assert.ok(releasePage.includes(manifest.releasedAt), release)
  assert.ok(releasePage.includes(download + 'SHA256SUMS'), release)
  for (const asset of manifest.assets.filter(name => name.endsWith('.zip') || name.endsWith('.tar.gz'))) {
    const rows = releasePage.split('\n').filter(row => row.includes(download + asset + ')'))
    assert.equal(rows.length, 1, release + ': ' + asset)
    assert.ok(rows[0]!.includes('`' + manifest.assetDigests[asset]!.slice(7) + '`'), release + ': ' + asset)
  }
  const page = new URL('../docs/' + source, import.meta.url)
  const markdown = readFileSync(page, 'utf8')
  assert.ok(markdown.includes('https://github.com/scarp-lang/scarp/releases/tag/' + tag), page.pathname)
  assert.ok(markdown.includes('https://github.com/scarp-lang/scarp/commit/' + commit), page.pathname)
  const sections = extractCodeFences(markdown).map(({ language, code }) => ({ language, code }))
  assert.deepEqual(sections.map(section => section.language), ['scarp', 'text'], page.pathname)
  return sections
})
assert.deepEqual(pages[0], pages[1], 'The English and Hindi lessons must have identical source and output')
const [source, expected] = pages[0]!
assert.equal(expected!.code + '\n', 'true\ntrue\ntrue\ntrue true\n')

const directory = mkdtempSync(join(tmpdir(), 'scarp-v008-alpha2-small-floats-'))
function run(args: string[]): string {
  const result = spawnSync(compiler, args, {
    cwd: directory, encoding: 'utf8', timeout: 15_000, maxBuffer: 256 * 1024
  })
  const label = args.join(' ')
  assert.equal(result.error, undefined, label + ': ' + String(result.error))
  assert.equal(result.status, 0, label + ': ' + result.stderr)
  assert.equal(result.stderr, '', label + ': stderr must be empty')
  return result.stdout
}
try {
  assert.equal(run(['version']), 'scarp ' + tag.slice(1) + '\n', 'Use the published v0.0.8-alpha.2 binary')
  const file = join(directory, 'small-floats.srp')
  writeFileSync(file, source!.code + '\n')
  assert.equal(run(['verify', file]), '', 'Static verification must not emit output')
  assert.equal(run(['exec', file]), expected!.code + '\n')
  console.log('PASS: release evidence, bilingual routes and examples agree; pinned compiler verify and exec passed.')
} finally {
  rmSync(directory, { recursive: true, force: true })
}
