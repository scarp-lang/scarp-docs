import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { documentationPages } from './lib/docs-pages.ts'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  commandAdvice, FINDER_TEXT, LATEST_RELEASE, RELEASES, TASKS,
  type CommandTask, type ReleaseTag
} from './lib/command-finder.ts'
import { validateCommandFinder, type FinderLabels, type FinderSources } from './lib/command-finder-evidence.ts'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8')
const sources: FinderSources = {
  english: read('docs/tooling/command-finder.md'),
  hindi: read('docs/hi/tooling/command-finder.md'),
  client: read('scripts/scarp-site/client.ts'),
  builder: read('scripts/scarp-site/build.ts'),
  markdown: read('scripts/scarp-site/markdown.ts'),
  styles: read('scripts/scarp-site/site.css'),
  pages: documentationPages(join(root,'docs')),
  readme: read('README.md'),
  learnEn: read('docs/guide/learning-path.md'),
  learnHi: read('docs/hi/guide/learning-path.md'),
  compatEn: read('docs/reference/compatibility.md'),
  compatHi: read('docs/hi/reference/compatibility.md')
}
assert.deepEqual(validateCommandFinder(sources), [])
assert.equal(LATEST_RELEASE, RELEASES.at(-1)?.tag)
assert.equal(commandAdvice('v0.0.6-alpha.6', 'run-file').commands[0], 'scarp exec FILE.srp')
assert.equal(RELEASES.at(-1)?.source, '65dd873ef80347ca31b29b2e0e7b3d798337a568')
assert.equal(RELEASES.find(entry => entry.tag === 'v0.0.6-alpha.17')?.source, '7831a37939965f557ce746e1d86bf82d3d629f74')
assert.equal(RELEASES.find(entry => entry.tag === 'v0.0.6-alpha.15')?.source,
  'a21b7b6d942bd1ca9abbbbb522f92f9c8e21e281')
const expected = new Map<CommandTask,number>([
  ['run-file',0], ['static-verify',2], ['create-project',3],
  ['inspect-project',4], ['inspect-symbols',5], ['diagnose-host',2], ['inspect-ast',2],
  ['init-project',12], ['test-project',12], ['project-info',12], ['test-json-v2',13], ['exec-default',22], ['native-object',26], ['native-exe',29]
])
let combinations = 0
let unavailable = 0
for (const [index,release] of RELEASES.entries()) {
  for (const task of TASKS) {
    const selected = commandAdvice(release.tag,task.id)
    combinations++
    const firstIndex = expected.get(task.id)
    assert.notEqual(firstIndex,undefined,'unknown command task')
    assert.equal(selected.task,task.id)
    assert.equal(selected.release,release.tag)
    assert.equal(selected.firstRelease,RELEASES[firstIndex!]!.tag)
    assert.equal(selected.supported,index >= firstIndex!)
    assert.ok(selected.reference.startsWith('/'))
    assert.ok(!selected.reference.includes('/hi/'),'locale must be added by view')
    if (!selected.supported) {
      unavailable++
      assert.deepEqual(selected.commands,[],'unavailable command must never be suggested')
      continue
    }
    assert.ok(selected.commands.length>0)
    for(const command of selected.commands) {
      assert.ok(command.startsWith('scarp '),'only a Scarp CLI command can be copied')
      assert.ok(!/\b(?:compile|build|publish|polish)\b/.test(command),
        'never recommend unpublished native compiler commands')
    }
  }
}
assert.equal(combinations,RELEASES.length * TASKS.length)
assert.equal(unavailable,144,'release-sensitive unsupported capabilities must stay explicit')
assert.deepEqual(commandAdvice('v0.0.5-alpha.1','run-file').commands,['scarp run FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.5-alpha.2','run-file').commands,['scarp run FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.5-alpha.3','run-file').commands,['scarp exec FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.5-alpha.3','static-verify').commands,['scarp verify FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.5-alpha.4','create-project').commands,
  ['scarp create demo','scarp verify demo','scarp launch demo'])
assert.deepEqual(commandAdvice('v0.0.5-alpha.5','inspect-project').commands,
  ['scarp inspect modules --json PROJECT_DIRECTORY'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.1','inspect-symbols').commands,
  ['scarp inspect symbols --json FILE.srp','scarp inspect references --json FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.1','diagnose-host').commands,
  ['scarp diagnose --json'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.1','inspect-ast').commands,
  ['scarp inspect ast FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.2','inspect-symbols').commands,
  ['scarp inspect symbols --json FILE.srp','scarp inspect references --json FILE.srp'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.8','init-project').commands,
  ['scarp init demo','scarp verify demo','scarp run demo'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.8','test-project').commands,
  ['scarp test --list PROJECT_DIRECTORY','scarp test --require-tests PROJECT_DIRECTORY',
   'scarp test --json PROJECT_DIRECTORY'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.8','project-info').commands,
  ['scarp project info --json PROJECT_DIRECTORY'])
assert.deepEqual(commandAdvice('v0.0.6-alpha.9','test-json-v2').commands,
  ['scarp test --json=v2 PROJECT_DIRECTORY'])
assert.equal(commandAdvice('v0.0.6-alpha.8','test-json-v2').supported,false)
assert.equal(commandAdvice('v0.0.6-alpha.17','exec-default').supported,false)
assert.deepEqual(commandAdvice('v0.0.6-alpha.17','exec-default').commands,[])
assert.deepEqual(commandAdvice('v0.0.6-alpha.18','exec-default').commands,['scarp exec'])
for(const task of ['init-project','test-project','project-info'] as const) {
  assert.equal(commandAdvice('v0.0.6-alpha.7',task).supported,false)
  assert.deepEqual(commandAdvice('v0.0.6-alpha.7',task).commands,[])
}
// Use a deliberately invalid token, not a plausible future published tag.
assert.throws(()=>commandAdvice('not-a-published-release' as ReleaseTag,'run-file'),TypeError)
assert.deepEqual(commandAdvice(LATEST_RELEASE,'run-file').commands,['scarp exec FILE.srp'])
assert.deepEqual(commandAdvice(LATEST_RELEASE,'exec-default').commands,['scarp exec'])
assert.throws(()=>commandAdvice(LATEST_RELEASE,'native-compile' as CommandTask),TypeError)
for (const release of RELEASES.slice(0,26)) {
  const advice=commandAdvice(release.tag,'native-object')
  assert.equal(advice.supported,false)
  assert.deepEqual(advice.commands,[])
}
assert.equal(commandAdvice('v0.0.7-alpha.2','native-object').supported,true)
assert.deepEqual(commandAdvice('v0.0.7-alpha.4','native-exe').commands,[])
assert.deepEqual(commandAdvice(LATEST_RELEASE,'native-exe').commands,['scarp native-exe linux-x86_64 1000 4096 main.srp -o scarp-exit'])
assert.deepEqual(commandAdvice(LATEST_RELEASE,'native-object').commands,['scarp native-object --json x86_64-none bounded-entry ENTRY 1000 512 FILE.srp -o OUTPUT.o'])
assert.equal(commandAdvice(LATEST_RELEASE,'native-object').reference,'/guide/native-object')
assert.equal(commandAdvice(LATEST_RELEASE,'native-object').note,'native-object')

type MutableTextSource = Exclude<keyof FinderSources,'pages'>
const mutations: Array<[MutableTextSource,string,string]> = [
  ['english','latest published release is [v0.0.8-alpha.2](/releases/v0.0.8-alpha.2)',
    'latest published release is [v0.0.6-alpha.8](/releases/v0.0.6-alpha.9)'],
  ['hindi','नवीनतम प्रकाशित release [v0.0.8-alpha.2](/hi/releases/v0.0.8-alpha.2)',
    'नवीनतम प्रकाशित release [v0.0.6-alpha.9](/hi/releases/v0.0.6-alpha.8)'],
  ['english','<ScarpCommandFinder />','<OutdatedSelector />'],
  ['hindi','<ScarpCommandFinder />','<OutdatedSelector />'],
  ['english','scarp --version','scarp diagnose'],
  ['hindi','v0.0.5-alpha.5','v0.0.5-beta.5'],

  ['client',"result.setAttribute('aria-live','polite')","result.setAttribute('aria-live','off')"],
  ['client','navigator.clipboard?.writeText','navigator.clipboard?.unavailable'],
  ['client','if(!item.supported)','if(false)'],
  ['client','pre.tabIndex=0','pre.tabIndex=-1'],
  ['client',"releaseSelect.value=parsed.releases.at(-1)?.tag??''","releaseSelect.value=parsed.releases.at(0)?.tag??''"],
  ['client','reference.href=BASE+item.reference.replace(','reference.href=item.reference.replace('],
  ['client',"if(locale==='hi') reference.href=BASE+'hi/'+item.reference.replace(","if(locale==='en') reference.href=BASE+'hi/'+item.reference.replace("],
  ['client',"taskSelect.addEventListener('change',render)","taskSelect.addEventListener('keydown',render)"],
  ['builder','TASKS.map(task=>commandAdvice(','TASKS.map(task=>differentAdvice('],
  ['builder','replace(/</g,','replace(/>/g,'],
  ['builder','id="scarp-command-data"','id="deprecated-command-data"'],
  ['markdown','data-command-finder aria-live="polite"','data-command-finder aria-live="off"'],
  ['styles','.command-finder .status.unavailable','.command-finder .status.missing'],
  ['readme','docs/tooling/command-finder.md','docs/tooling/missing.md'],
  ['learnEn','](/tooling/command-finder)','](/tooling/missing)'],
  ['learnHi','](/hi/tooling/command-finder)','](/hi/tooling/missing)'],
  ['compatEn','](/tooling/command-finder)','](/tooling/missing)'],
  ['compatHi','](/hi/tooling/command-finder)','](/hi/tooling/missing)']
]
assert.ok(validateCommandFinder({...sources,
  pages:sources.pages.filter(path=>path!=='hi/tooling/command-finder.md')}).length>0,
  'Missing Hindi route must fail the owned renderer validation')
const beforeDeployment='function installDeployments():void'
const networkedFinder=sources.client.replace(beforeDeployment,
  "fetch('https://example.invalid')\n"+beforeDeployment)
assert.ok(validateCommandFinder({...sources,client:networkedFinder}).length>0,
  'Network calls inserted into the offline Command Finder must be rejected')
const networkedDeployment=sources.client.replace(beforeDeployment+' {',
  beforeDeployment+" {\nfetch('https://example.invalid')")
assert.deepEqual(validateCommandFinder({...sources,client:networkedDeployment}),[],
  'Unrelated deployment network access must not be mistaken for Command Finder access')

for (const [key,needle,replacement] of mutations) {
  const changed=sources[key].replaceAll(needle,replacement)
  assert.notEqual(changed,sources[key],'mutation target missing: '+key+' '+needle)
  assert.ok(validateCommandFinder({...sources,[key]:changed}).length>0,
    'documentation drift escaped detector for '+key)
}

const released = JSON.parse(JSON.stringify(RELEASES)) as Array<{
  tag:string;source:string;label:string
}>
released[6]!.source='0'.repeat(40)
assert.ok(validateCommandFinder(sources,released).length>0,'wrong alpha.6 commit must fail')
const tasks = JSON.parse(JSON.stringify(TASKS)) as Array<{
  id:string;first:number;en:string;hi:string;reference:string
}>
tasks[4]!.first=4
assert.ok(validateCommandFinder(sources,RELEASES,tasks).length>0,
  'prematurely published symbol navigation must be rejected')
const languages = JSON.parse(JSON.stringify(FINDER_TEXT)) as {
  en: Record<string,unknown>; hi:Record<string,unknown>
}
languages.hi.unavailable='Not available'
assert.ok(validateCommandFinder(sources,RELEASES,TASKS,languages as unknown as FinderLabels).length>0,
  'English-only Hindi unavailable state must fail')
assert.ok(validateCommandFinder({...sources,hindi:sources.hindi.replace(/[\u0900-\u097f]/gu,'')}).length>0,
  'untranslated Hindi guide must not pass')

console.log('PASS: '+combinations+' release/task combinations, '+unavailable+
  ' unavailable states, exact commands, input validation and '+(mutations.length+4)+' negative regressions')
