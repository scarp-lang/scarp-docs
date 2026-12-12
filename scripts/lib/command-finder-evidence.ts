import { FINDER_TEXT, RELEASES, TASKS } from './command-finder.ts'

export interface FinderSources {
  english: string
  hindi: string
  client: string
  builder: string
  markdown: string
  styles: string
  pages: readonly string[]
  readme: string
  learnEn: string
  learnHi: string
  compatEn: string
  compatHi: string
}

const publishedReleases = [
  ['v0.0.5-alpha.1', 'afe8b5380c9d6c4774162e51c6c9bc8b90901671'],
  ['v0.0.5-alpha.2', 'e4db8e191cd7ea623123cae7348450ca6c95b170'],
  ['v0.0.5-alpha.3', '7715c28df09c7703b39e14fddb963275b25df476'],
  ['v0.0.5-alpha.4', '79141329176f5dce51457e90a6652902f6432135'],
  ['v0.0.5-alpha.5', '2eeed0aa52ccb59523307841ad8ffbd83f8911a8'],
  ['v0.0.6-alpha.1', 'aa329a22cf2bf92d2c9814a26ff9c8b67a72e6e8'],
  ['v0.0.6-alpha.2', '398b8ff705154a02423fe458ce3a427401e81e31'],
  ['v0.0.6-alpha.3', 'ceff07d9014f466974e0c9e02fc5d23573f55777'],
  ['v0.0.6-alpha.4', 'f04be0758cbce405ddcdb229699b0ff83c09d207'],
  ['v0.0.6-alpha.5', '205e92f166f186c3905e5880d41c31717b697b8e'],
  ['v0.0.6-alpha.6', 'cdf6a3924ec2a36c7beca5a9aec4f01a0bce515e'],
  ['v0.0.6-alpha.7', 'b1c1fd232b418267d95520c69ee563ac99ecae30'],
  ['v0.0.6-alpha.8', '37253e7805c0ca594560700dd1deb3928458e60d'],
  ['v0.0.6-alpha.9', '0814997dc43982eb707a9a1aee72aab3a7ac8b41'],
  ['v0.0.6-alpha.10', '44fcd0f77ccb92648cdb1fc7632495c506c87cb3'],
  ['v0.0.6-alpha.11', '79b57395957f47e1270ee542a856c844b82386de'],
  ['v0.0.6-alpha.12', 'a1f9c2fc1c6bc8f3e04878d30d658bb38fab441d'],
  ['v0.0.6-alpha.13', 'e755fda37cdaeed29434e848cb5dd41f2f2e7eb2'],
  ['v0.0.6-alpha.14', '43627b74af5fccccc5e233e98207413983ebafc1'],
  ['v0.0.6-alpha.15', 'a21b7b6d942bd1ca9abbbbb522f92f9c8e21e281'],
  ['v0.0.6-alpha.16', '244f713b4fa48f02a98b8e3e3c11025363f35260'],
  ['v0.0.6-alpha.17', '7831a37939965f557ce746e1d86bf82d3d629f74'],
  ['v0.0.6-alpha.18', '84d8de05968a488773e7c5b6eda1376d8957553c'],
  ['v0.0.6-alpha.19', 'e534e73a81c9500e3aef9f3d51cafa0bc7bbcf75'],
  ['v0.0.6-alpha.20', 'b1a9347f93540fdf95b0ddecba4adc55a3b4bb98'],
  ['v0.0.7-alpha.1', '996bd5b83c8cb26e98637563729f67bdacc61cd4'],
  ['v0.0.7-alpha.2', '638dc4c227f34f1c660be66834bcc0cbdb22dec8'],
  ['v0.0.7-alpha.3', '44a3bb0a91e67570e46ce058a3f6211f8e5db0f5'],
  ['v0.0.7-alpha.4', 'e620bdcb512fbe909b08f1b4cc625865e4cdf339'],
  ['v0.0.7-alpha.5', 'e36ad4164244742bdfea65465783e274686dacda'],
  ['v0.0.8-alpha.1', '1fb543716cdac3ecf99d271a071c3129cfc6ab86'],
  ['v0.0.8-alpha.2', '65dd873ef80347ca31b29b2e0e7b3d798337a568']
]
const firstSupported = [
  ['run-file', 0],
  ['static-verify', 2],
  ['create-project', 3],
  ['inspect-project', 4],
  ['inspect-symbols', 5],
  ['diagnose-host', 2],
  ['inspect-ast', 2],
  ['init-project', 12], ['test-project', 12], ['project-info', 12], ['test-json-v2', 13], ['exec-default', 22], ['native-object', 26], ['native-exe', 29]
]
const noteKeys = [
  'legacy-run', 'exec', 'verify', 'project', 'modules', 'symbols', 'diagnose', 'ast',
  'init', 'test', 'info', 'testv2', 'exec-default', 'native-object', 'native-exe'
] as const

type FinderRelease = { tag: string; source: string }
type FinderTask = { id: string; first: number; en: string; hi: string; reference: string }
export type FinderLabels = typeof FINDER_TEXT

/**
 * Validates pinned compiler boundaries against the production Scarp-owned
 * TypeScript renderer, browser, Markdown parser and accessible styles.
 */
export function validateCommandFinder(
  sources: FinderSources,
  releases: ReadonlyArray<FinderRelease> = RELEASES,
  tasks: ReadonlyArray<FinderTask> = TASKS,
  labels: FinderLabels = FINDER_TEXT
): string[] {
  const errors: string[] = []
  const expect = (where: string, body: string, fragment: string): void => {
    if (!body.includes(fragment)) errors.push(where + ': missing ' + fragment)
  }

  if (JSON.stringify(releases.map(r => [r.tag,r.source])) !== JSON.stringify(publishedReleases)) {
    errors.push('Release list must match the exact published compiler tag commits in order')
  }
  if (JSON.stringify(tasks.map(t => [t.id,t.first])) !== JSON.stringify(firstSupported)) {
    errors.push('Task availability boundaries differ from the published tagged CLI')
  }

  for (const task of tasks) {
    if (!task.reference.startsWith('/') || task.reference.startsWith('/hi/') ||
        task.reference.includes('..')) {
      errors.push(task.id + ': missing safe release-specific reference route')
    }
    if (!task.en.trim() || !/[\u0900-\u097f]/u.test(task.hi)) {
      errors.push(task.id + ': missing task translation')
    }
  }

  const { english, hindi, client, builder, markdown, styles, pages, readme,
    learnEn, learnHi, compatEn, compatHi } = sources

  for (const [name,page,prefix] of [
    ['English',english,''],
    ['Hindi',hindi,'/hi']
  ] as const) {
    if (!page.startsWith('# ')) errors.push(name + ': command finder missing title')
    for (const expected of [
      '<ScarpCommandFinder />',
      '](' + prefix + '/guide/learning-path)',
      '](' + prefix + '/reference/compatibility)',
      '](' + prefix + '/guide/installation-alpha6)',
      '](' + prefix + '/tooling/cli-alpha1)',
      '](' + prefix + '/tooling/cli)',
      '](' + prefix + '/guide/quickstart-alpha4)',
      '](' + prefix + '/tooling/cli-alpha5)',
      '](' + prefix + '/tooling/cli-alpha6)',
      '](' + prefix + '/releases/v0.0.6-alpha.3)',
      'v0.0.6-alpha.3',
      'v0.0.6-alpha.2',
      'v0.0.5-alpha.3',
      'v0.0.5-alpha.4',
      'v0.0.5-alpha.5',
      'v0.0.6-alpha.1',
      'scarp --version',
      '](' + prefix + '/tooling/project-alpha8)',
      '](' + prefix + '/releases/v0.0.6-alpha.8)',
      '](' + prefix + '/tooling/test-json-v2-alpha9)',
      '](' + prefix + '/releases/v0.0.6-alpha.9)'
    ]) expect(name + ' page',page,expected)
  }
  for (const [locale,page,prefix] of [['English',english,''],['Hindi',hindi,'/hi']] as const) {
    expect(locale+' native task',page,']('+prefix+'/guide/native-object)')
    expect(locale+' native task',page,'scarp native-object')
  }
  // An up-to-date destination with a stale visible label misleads readers.
  const latestTag = releases.at(-1)?.tag
  for (const [locale, page, prefix, leading] of [
    ['English', english, '', 'latest published release is '],
    ['Hindi', hindi, '/hi', 'नवीनतम प्रकाशित release ']
  ] as const) {
    const expected = leading + '[' + latestTag + '](' + prefix + '/releases/' + latestTag + ')'
    if (!page.includes(expected)) errors.push(locale + ': latest compiler label and link drift')
  }
  expect('English page',english,'](/hi/tooling/command-finder)')
  expect('Hindi page',hindi,'](/tooling/command-finder)')
  if ((hindi.match(/[\u0900-\u097f]/gu)?.length ?? 0) < 170) {
    errors.push('Hindi guide lacks substantial localized explanation')
  }


  // Release navigation comes from the Scarp-owned full Markdown route inventory.
  for (const route of ['tooling/command-finder.md','hi/tooling/command-finder.md']) {
    if (!pages.includes(route)) errors.push('Owned navigation is missing ' + route)
  }

  for (const marker of [
    'function navigation(locale:', 'const inLocale=views.filter(',
    'byGroup.get(group)!.map(', 'attrs(v.route', 'function finderData():string',
    'RELEASES.flatMap(', 'TASKS.map(task=>commandAdvice(',
    'JSON.stringify({releases:RELEASES,tasks:TASKS,entries,text:FINDER_TEXT})',
    'replace(/</g,', 'replace(/&/g,',
    "body.includes('data-command-finder')?finderData():''",
    'id="scarp-command-data"', 'type="application/json"'
  ]) expect('Scarp site generator',builder,marker)

  for (const marker of [
    'ScarpCommandFinder:', 'data-command-finder aria-live="polite"',
    '(ScarpCommandFinder|PagesDeployments)'
  ]) expect('Safe Markdown widget parser',markdown,marker)

  for (const marker of [
    'function installFinder():void',
    "document.querySelector<HTMLElement>('[data-command-finder]')",
    "document.querySelector<HTMLScriptElement>('#scarp-command-data')",
    'JSON.parse(data.textContent)', 'const words=parsed.text[locale]',
    "releaseLabel.htmlFor='scarp-release'",
    "taskLabel.htmlFor='scarp-task'",
    "releaseSelect.value=parsed.releases.at(-1)?.tag??''",
    'entry.release===releaseSelect.value', 'entry.task===taskSelect.value',
    "result.setAttribute('aria-live','polite')",
    "result.setAttribute('aria-atomic','true')",
    'if(!item.supported)', 'item.firstRelease', 'words.missing',
    'item.commands.join(', 'pre.tabIndex=0',
    'navigator.clipboard?.writeText', 'words.copied', 'words.copyFailed',
    'reference.href=BASE+item.reference.replace(',
    "if(locale==='hi') reference.href=BASE+'hi/'+item.reference.replace(",
    "releaseSelect.addEventListener('change',render)",
    "taskSelect.addEventListener('change',render)",
    "result.appendChild(el('p',undefined,words.warning))"
  ]) expect('Owned Command Finder UI',client,marker)
  const finderStart=client.indexOf('function installFinder():void')
  const finderEnd=client.indexOf('function installDeployments():void',finderStart)
  if (finderStart===-1 || finderEnd===-1 ||
      /\bfetch\s*\(|XMLHttpRequest|\baxios\b/.test(client.slice(finderStart,finderEnd))) {
    errors.push('Offline Command Finder must not make network requests')
  }

  for (const marker of [
    '.command-finder', '.command-finder select', '.command-finder .status.unavailable',
    ':focus-visible', 'prefers-reduced-motion'
  ]) expect('Owned accessible stylesheet',styles,marker)

  for (const [name,page,fragment] of [
    ['README',readme,'docs/tooling/command-finder.md'],
    ['README',readme,'docs/hi/tooling/command-finder.md'],
    ['Learning path English',learnEn,'](/tooling/command-finder)'],
    ['Learning path Hindi',learnHi,'](/hi/tooling/command-finder)'],
    ['Compatibility English',compatEn,'](/tooling/command-finder)'],
    ['Compatibility Hindi',compatHi,'](/hi/tooling/command-finder)']
  ]) expect(name,page,fragment)

  for (const locale of ['en','hi'] as const) {
    const messages = labels[locale]
    for (const key of [
      'heading','intro','version','task','supported','unavailable','first',
      'command','copy','copied','copyFailed','reference','missing','warning'
    ] as const) {
      if (!messages[key].trim()) errors.push(locale + ': missing UI label ' + key)
    }
    for (const key of noteKeys) {
      if (!messages.notes[key].trim()) errors.push(locale + ': missing task note ' + key)
    }
  }
  if (!/[\u0900-\u097f]/u.test(labels.hi.unavailable) ||
      !/[\u0900-\u097f]/u.test(labels.hi.copyFailed) ||
      !/[\u0900-\u097f]/u.test(labels.hi.warning)) {
    errors.push('Hindi offline and unavailable states must be translated')
  }
  return errors
}
