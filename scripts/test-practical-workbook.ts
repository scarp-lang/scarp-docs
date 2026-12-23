import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { extractCodeFences } from './lib/code-fences.ts'
import { isActiveDocumentationSource } from './lib/current-publication.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tag = 'v0.0.8-alpha.6'
const readySnapshot = 'v0.0.7-alpha.5'
const compiler = process.argv[2]
assert.ok(compiler && isAbsolute(compiler), 'Pass an explicit, checksum-verified Scarp executable path')
function execute(args: string[], cwd: string) {
  const run = spawnSync(compiler!, args, {
    cwd, encoding: 'utf8', timeout: 10_000, maxBuffer: 128 * 1024, shell: false
  })
  if (run.error) throw run.error
  assert.equal(run.status, 0, [args.join(' '), run.stderr].join('\n'))
  assert.equal(run.stderr, '', args.join(' '))
  return run.stdout.replace(/\r\n/g, '\n')
}
const en = join(root, 'docs', 'tutorials')
const hi = join(root, 'docs', 'hi', 'tutorials')
const names = readdirSync(en).filter(name => /^workbook-[a-z-]+\.md$/.test(name)).sort()
assert.equal(names.length, 15, 'Expected exact workbook chapter inventory')
assert.deepEqual(readdirSync(hi).filter(name=>/^workbook-[a-z-]+\.md$/.test(name)).sort(), names)
const declared = new Set<string>()
const tmp = mkdtempSync(join(tmpdir(), 'scarp-docs-workbook-'))
try {
  assert.equal(execute(['version'], tmp).trim(), 'scarp ' + tag.slice(1))
  for (const name of ['practical-workbook.md', ...names]) {
    const route = 'tutorials/' + name
    assert.equal(isActiveDocumentationSource(route, readySnapshot), true, route)
    assert.equal(isActiveDocumentationSource('hi/' + route, readySnapshot), true, route)
    assert.equal(isActiveDocumentationSource(route, 'v0.0.7-alpha.4'), false, route)
  }
  for (const name of names) {
    const english = readFileSync(join(en, name), 'utf8')
    const hindi = readFileSync(join(hi, name), 'utf8')
    for (const localized of [english,hindi]) assert.ok(localized.includes('<!-- scarp-cli-release: ' + tag + ' -->'),name)
    const fences = extractCodeFences(english).map(({language,code})=>({language,code}))
    assert.deepEqual(extractCodeFences(hindi).map(({language,code})=>({language,code})), fences, name)
    assert.equal(fences.length, 15, name)
    for (let i=0; i<fences.length; i+=3) {
      const [code,commands,out] = fences.slice(i,i+3)
      assert.deepEqual([code.language,commands.language,out.language], ['scarp','sh','text'], name)
      const m = /^scarp verify (workbook-[a-z0-9-]+\.srp)\nscarp exec \1$/.exec(commands.code.trim())
      assert.ok(m, name + ': expected the same safe basename in verify and exec')
      assert.equal(declared.has(m[1]),false,'Duplicate workbook filename '+m[1])
      declared.add(m[1])
      writeFileSync(join(tmp,m[1]),code.code.trimEnd()+'\n',{encoding:'utf8',flag:'wx'})
      execute(['verify',m[1]],tmp)
      assert.equal(execute(['exec',m[1]],tmp),out.code.trimEnd()+'\n',m[1])
    }
  }
  assert.equal(declared.size,75)
  assert.equal(isActiveDocumentationSource('tutorials/workbook-unreviewed.md',readySnapshot),false)
  console.log('PASS: 75 exact Scarp examples, bilingual fence parity and 32 explicit workbook routes')
} finally {
  // Remove only files this exact mkdtemp directory can contain, never descendants.
  for (const name of readdirSync(tmp)) {
    assert.match(name,/^workbook-[a-z0-9-]+\.srp$/)
    rmSync(join(tmp,name))
  }
  rmdirSync(tmp)
}
