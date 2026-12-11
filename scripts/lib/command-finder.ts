/**
 * Framework-neutral, published Scarp compiler CLI command finder. This table records availability,
 * not a cross-release compatibility guarantee. Never infer a feature from main.
 *
 * Release boundaries come from the tagged upstream src/main.rs and docs:
 * alpha.1/2: run/check/tokens; alpha.3: Scarp-first CLI + static verify;
 * alpha.4: create/launch/project verify; alpha.5: inspect project modules;
 * alpha.6: inspect symbols and references; alpha.8: declarative projects, tests and assertions; alpha.9: JSON-v2 test failure reports.
 */
export const RELEASES = [
  { tag: 'v0.0.5-alpha.1', label: 'v0.0.5-alpha.1', source: 'afe8b5380c9d6c4774162e51c6c9bc8b90901671' },
  { tag: 'v0.0.5-alpha.2', label: 'v0.0.5-alpha.2', source: 'e4db8e191cd7ea623123cae7348450ca6c95b170' },
  { tag: 'v0.0.5-alpha.3', label: 'v0.0.5-alpha.3', source: '7715c28df09c7703b39e14fddb963275b25df476' },
  { tag: 'v0.0.5-alpha.4', label: 'v0.0.5-alpha.4', source: '79141329176f5dce51457e90a6652902f6432135' },
  { tag: 'v0.0.5-alpha.5', label: 'v0.0.5-alpha.5', source: '2eeed0aa52ccb59523307841ad8ffbd83f8911a8' },
  { tag: 'v0.0.6-alpha.1', label: 'v0.0.6-alpha.1', source: 'aa329a22cf2bf92d2c9814a26ff9c8b67a72e6e8' },
  { tag: 'v0.0.6-alpha.2', label: 'v0.0.6-alpha.2', source: '398b8ff705154a02423fe458ce3a427401e81e31' },
  { tag: 'v0.0.6-alpha.3', label: 'v0.0.6-alpha.3', source: 'ceff07d9014f466974e0c9e02fc5d23573f55777' },
  { tag: 'v0.0.6-alpha.4', label: 'v0.0.6-alpha.4', source: 'f04be0758cbce405ddcdb229699b0ff83c09d207' },
  { tag: 'v0.0.6-alpha.5', label: 'v0.0.6-alpha.5', source: '205e92f166f186c3905e5880d41c31717b697b8e' },
  { tag: 'v0.0.6-alpha.6', label: 'v0.0.6-alpha.6', source: 'cdf6a3924ec2a36c7beca5a9aec4f01a0bce515e' },
  { tag: 'v0.0.6-alpha.7', label: 'v0.0.6-alpha.7', source: 'b1c1fd232b418267d95520c69ee563ac99ecae30' },
  { tag: 'v0.0.6-alpha.8', label: 'v0.0.6-alpha.8', source: '37253e7805c0ca594560700dd1deb3928458e60d' },
  { tag: 'v0.0.6-alpha.9', label: 'v0.0.6-alpha.9', source: '0814997dc43982eb707a9a1aee72aab3a7ac8b41' },
  { tag: 'v0.0.6-alpha.10', label: 'v0.0.6-alpha.10', source: '44fcd0f77ccb92648cdb1fc7632495c506c87cb3' },
  { tag: 'v0.0.6-alpha.11', label: 'v0.0.6-alpha.11', source: '79b57395957f47e1270ee542a856c844b82386de' },
  { tag: 'v0.0.6-alpha.12', label: 'v0.0.6-alpha.12', source: 'a1f9c2fc1c6bc8f3e04878d30d658bb38fab441d' },
  { tag: 'v0.0.6-alpha.13', label: 'v0.0.6-alpha.13', source: 'e755fda37cdaeed29434e848cb5dd41f2f2e7eb2' },
  { tag: 'v0.0.6-alpha.14', label: 'v0.0.6-alpha.14', source: '43627b74af5fccccc5e233e98207413983ebafc1' },
  { tag: 'v0.0.6-alpha.15', label: 'v0.0.6-alpha.15', source: 'a21b7b6d942bd1ca9abbbbb522f92f9c8e21e281' },
  { tag: 'v0.0.6-alpha.16', label: 'v0.0.6-alpha.16', source: '244f713b4fa48f02a98b8e3e3c11025363f35260' },
  { tag: 'v0.0.6-alpha.17', label: 'v0.0.6-alpha.17', source: '7831a37939965f557ce746e1d86bf82d3d629f74' },
  { tag: 'v0.0.6-alpha.18', label: 'v0.0.6-alpha.18', source: '84d8de05968a488773e7c5b6eda1376d8957553c' },
  { tag: 'v0.0.6-alpha.19', label: 'v0.0.6-alpha.19', source: 'e534e73a81c9500e3aef9f3d51cafa0bc7bbcf75' },
  { tag: 'v0.0.6-alpha.20', label: 'v0.0.6-alpha.20', source: 'b1a9347f93540fdf95b0ddecba4adc55a3b4bb98' },
  { tag: 'v0.0.7-alpha.1', label: 'v0.0.7-alpha.1', source: '996bd5b83c8cb26e98637563729f67bdacc61cd4' },
  { tag: 'v0.0.7-alpha.2', label: 'v0.0.7-alpha.2', source: '638dc4c227f34f1c660be66834bcc0cbdb22dec8' },
  { tag: 'v0.0.7-alpha.3', label: 'v0.0.7-alpha.3', source: '44a3bb0a91e67570e46ce058a3f6211f8e5db0f5' },
  { tag: 'v0.0.7-alpha.4', label: 'v0.0.7-alpha.4', source: 'e620bdcb512fbe909b08f1b4cc625865e4cdf339' },
  { tag: 'v0.0.7-alpha.5', label: 'v0.0.7-alpha.5', source: 'e36ad4164244742bdfea65465783e274686dacda' },
  { tag: 'v0.0.8-alpha.1', label: 'v0.0.8-alpha.1', source: '1fb543716cdac3ecf99d271a071c3129cfc6ab86' },
  { tag: 'v0.0.8-alpha.2', label: 'v0.0.8-alpha.2 (latest)', source: '65dd873ef80347ca31b29b2e0e7b3d798337a568' }
] as const

export type ReleaseTag = (typeof RELEASES)[number]['tag']
export const LATEST_RELEASE: ReleaseTag = 'v0.0.8-alpha.2'

export const TASKS = [
  { id: 'run-file', en: 'Run a source file', hi: 'Source file चलाएँ', first: 0, reference: '/tooling/cli-alpha1' },
  { id: 'static-verify', en: 'Statically verify a file', hi: 'बिना चलाए static जाँच', first: 2, reference: '/tooling/cli' },
  { id: 'create-project', en: 'Create and launch a project', hi: 'Project बनाएँ और चलाएँ', first: 3, reference: '/guide/quickstart-alpha4' },
  { id: 'inspect-project', en: 'Inspect a project module graph', hi: 'Project modules जाँचें', first: 4, reference: '/tooling/cli-alpha5' },
  { id: 'inspect-symbols', en: 'Inspect definitions and references', hi: 'Symbols और references खोजें', first: 5, reference: '/tooling/cli-alpha6' },
  { id: 'diagnose-host', en: 'Diagnose the installed compiler', hi: 'Compiler और host जाँचें', first: 2, reference: '/tooling/cli' },
  { id: 'inspect-ast', en: 'View a parsed syntax tree', hi: 'Syntax tree देखें', first: 2, reference: '/tooling/cli' },
  { id: 'init-project', en: 'Initialize a declarative project', hi: 'नया declarative project बनाएँ', first: 12, reference: '/tooling/project-alpha8' },
  { id: 'test-project', en: 'Run or list project tests', hi: 'Project tests चलाएँ या सूची देखें', first: 12, reference: '/tooling/project-alpha8' },
  { id: 'project-info', en: 'Inspect project metadata', hi: 'Project metadata देखें', first: 12, reference: '/tooling/project-alpha8' },
  { id: 'test-json-v2', en: 'Get structured test failures', hi: 'संरचित test errors देखें', first: 13, reference: '/tooling/test-json-v2-alpha9' },
  { id: 'exec-default', en: 'Run the current project or default entrypoint', hi: 'वर्तमान project या default file चलाएँ', first: 22, reference: '/guide/exec-and-lifetime-alpha18' },
  { id: 'native-object', en: 'Emit a native ELF64 object', hi: 'Native ELF64 object बनाएँ', first: 26, reference: '/guide/native-object' },
  { id: 'native-exe', en: 'Build a bounded Linux executable', hi: 'सीमित Linux executable बनाएँ', first: 29, reference: '/guide/tensors-and-native-alpha5' }
] as const

export type CommandTask = (typeof TASKS)[number]['id']
export type NoteKey = 'legacy-run' | 'exec' | 'verify' | 'project' | 'modules' | 'symbols' | 'diagnose' | 'ast' | 'init' | 'test' | 'info' | 'testv2' | 'exec-default' | 'native-object' | 'native-exe'

export interface CommandAdvice {
  release: ReleaseTag
  task: CommandTask
  supported: boolean
  firstRelease: ReleaseTag
  commands: readonly string[]
  reference: string
  note: NoteKey
}

/**
 * No external API, browser access, file I/O or mutation: same selection always
 * returns the same release-scoped guidance. The site does not inspect the
 * visitor's installed executable and cannot auto-detect its version.
 */
export function commandAdvice(release: ReleaseTag, task: CommandTask): CommandAdvice {
  const versionIndex = RELEASES.findIndex(item => item.tag === release)
  const topic = TASKS.find(item => item.id === task)
  if (versionIndex < 0 || !topic) throw new TypeError('Unknown published compiler version or command task')
  const supported = versionIndex >= topic.first
  const firstRelease = RELEASES[topic.first]!.tag
  const result: CommandAdvice = {
    release, task, supported, firstRelease,
    commands: [], reference: topic.reference, note: 'exec'
  }
  if (!supported) return result
  // This tag has a verified current workflow. Older choices keep their own
  // historical boundaries even as the picker gains newer releases.
  const referenceFor = (historical: string): string =>
    release === 'v0.0.8-alpha.2' ? '/tooling/current-cli-v008-alpha2' : historical
  if (task !== 'native-exe' && task !== 'native-object') result.reference = referenceFor(result.reference)
  switch (task) {
    case 'run-file':
      return { ...result, commands: [versionIndex <= 1 ? 'scarp run FILE.srp' : 'scarp exec FILE.srp'],
        reference: referenceFor(versionIndex <= 1 ? '/tooling/cli-alpha1' :
          versionIndex === 2 ? '/tooling/cli' :
          versionIndex === 3 ? '/tooling/cli-alpha4' :
          versionIndex === 4 ? '/tooling/cli-alpha5' : '/tooling/cli-alpha6'),
        note: versionIndex <= 1 ? 'legacy-run' : 'exec' }
    case 'exec-default':
      return { ...result, commands: ['scarp exec'],
        reference: referenceFor('/guide/exec-and-lifetime-alpha18'), note: 'exec-default' }
    case 'native-exe':
      return { ...result, commands: ['scarp native-exe linux-x86_64 1000 4096 main.srp -o scarp-exit'], note: 'native-exe' }
    case 'native-object':
      return { ...result, commands: ['scarp native-object --json x86_64-none bounded-entry ENTRY 1000 512 FILE.srp -o OUTPUT.o'],
        note: 'native-object' }
    case 'static-verify':
      return { ...result, commands: ['scarp verify FILE.srp'], note: 'verify' }
    case 'create-project':
      return { ...result,
        commands: ['scarp create demo', 'scarp verify demo', 'scarp launch demo'],
        note: 'project' }
    case 'inspect-project':
      return { ...result, commands: ['scarp inspect modules --json PROJECT_DIRECTORY'],
        note: 'modules' }
    case 'inspect-symbols':
      return { ...result, commands: [
        'scarp inspect symbols --json FILE.srp',
        'scarp inspect references --json FILE.srp'
      ], note: 'symbols' }
    case 'diagnose-host':
      return { ...result, commands: ['scarp diagnose --json'],
        reference: referenceFor(versionIndex >= 5 ? '/tooling/diagnose-alpha6' : '/tooling/cli'),
        note: 'diagnose' }
    case 'inspect-ast':
      return { ...result, commands: ['scarp inspect ast FILE.srp'],
        reference: referenceFor(versionIndex >= 5 ? '/tooling/inspect-ast-alpha6' : '/tooling/cli'),
        note: 'ast' }
    case 'init-project':
      return { ...result, commands: [
        'scarp init demo', 'scarp verify demo', 'scarp run demo'
      ], note: 'init' }
    case 'test-project':
      return { ...result, commands: [
        'scarp test --list PROJECT_DIRECTORY',
        'scarp test --require-tests PROJECT_DIRECTORY',
        'scarp test --json PROJECT_DIRECTORY'
      ], note: 'test' }
    case 'project-info':
      return { ...result, commands: ['scarp project info --json PROJECT_DIRECTORY'],
        note: 'info' }
    case 'test-json-v2':
      return { ...result, commands: ['scarp test --json=v2 PROJECT_DIRECTORY'],
        note: 'testv2' }
  }
}

export const FINDER_TEXT = {
  en: {
    heading: 'Find a command for your compiler version',
    intro: 'Choose the release you actually installed and the task you want to perform.',
    version: 'Installed compiler release',
    task: 'Task',
    supported: 'Available in this published release',
    unavailable: 'Not available in this published release',
    first: 'First published:',
    command: 'Verified command pattern',
    copy: 'Copy commands',
    copied: 'Copied',
    copyFailed: 'Copy failed. Select the command text manually.',
    reference: 'Read the release-specific documentation',
    missing: 'Select a newer published compiler release for this task. Do not try to run these commands in the older binary.',
    warning: 'The site cannot detect your installed compiler. Check scarp version; historical tutorials do not imply full compatibility across releases.',
    notes: {
      'legacy-run': 'Before alpha.3, use run. The historical check command can evaluate runtime paths; it is not static verify.',
      exec: 'Exec runs through the Scarp interpreter, not a native compiled executable.',
      'exec-default': 'Alpha.18 selects the current project manifest, otherwise src/main.srp then main.srp. A malformed manifest never falls back; exec runs in the interpreter.',
      'native-exe': 'Alpha.5 emits a bounded pure scalar Linux x86-64 executable. I/O, tensors, heap data and recursion are unsupported; use a new output path.',
      'native-object': 'Since alpha.2 this command emits an experimental ELF64 object, not an executable. ENTRY selects a pure integer function; use a new OUTPUT.o and check the reported stack budget.',
      verify: 'Verify checks source and imports without executing ordinary runtime statements.',
      project: 'Create writes a new directory and refuses to overwrite an existing one. Launch runs its entrypoint through the interpreter.',
      modules: 'Project inspection needs an explicit directory containing Scarp.project and does not run program statements.',
      symbols: 'Definitions and reference IDs belong to a single inspection snapshot; no LSP or rename command is shipped.',
      diagnose: 'The report is offline and reflects the actual running executable, not native compilation support.',
      ast: 'AST output is human-readable parser debug text, not stable JSON or a substitute for type verification.',
      init: 'Init requires a nonexistent directory and creates a declarative scarp.project. Run executes application code.',
      test: 'Test executes trusted project sources. --list only discovers tests; --require-tests rejects empty suites.',
      info: 'Project info reads validated metadata without executing application code or installing dependencies.',
      testv2: 'JSON v2 structures failed test diagnostics; tests execute source unless --list is specified. The older --json still uses schema 1.'
    }
  },
  hi: {
    heading: 'Compiler version के अनुसार सही command खोजें',
    intro: 'अपने इंस्टॉल किए हुए प्रकाशित compiler का version और काम चुनें।',
    version: 'इंस्टॉल किया हुआ compiler release',
    task: 'आप क्या करना चाहते हैं?',
    supported: 'इस प्रकाशित version में उपलब्ध',
    unavailable: 'इस प्रकाशित version में उपलब्ध नहीं',
    first: 'पहली बार प्रकाशित:',
    command: 'सत्यापित command का रूप',
    copy: 'Commands कॉपी करें',
    copied: 'कॉपी हो गया',
    copyFailed: 'कॉपी नहीं हो पाया। Command text चुनकर स्वयं कॉपी करें।',
    reference: 'इसी सुविधा की प्रकाशित documentation पढ़ें',
    missing: 'इस काम के लिए नया प्रकाशित compiler चुनें। पुराने binary में ये commands चलाने का दावा नहीं है।',
    warning: 'Website आपके इंस्टॉल किए compiler को पहचान नहीं सकती। scarp version जाँचें; पुराने उदाहरणों की हर release में compatibility की गारंटी नहीं है।',
    notes: {
      'legacy-run': 'Alpha.3 से पहले run प्रयोग करें। पुराना check runtime के कुछ भाग चलाता है; यह static verify नहीं है।',
      exec: 'Exec, Scarp interpreter से चलता है; native executable compilation नहीं करता।',
      'exec-default': 'Alpha.18 में मौजूदा project manifest, फिर src/main.srp और उसके बाद main.srp चुना जाता है। गलत manifest पर fallback नहीं होता; यह interpreter command है।',
      'native-exe': 'Alpha.5 से केवल bounded pure scalar Linux x86-64 executable बनता है। I/O, tensors, heap data और recursion समर्थित नहीं; नया output path दें।',
      'native-object': 'Alpha.2 से यह command experimental ELF64 object बनाता है, executable नहीं। ENTRY pure integer function चुनता है; नया OUTPUT.o और reported stack budget जाँचें।',
      verify: 'Verify सामान्य program statements चलाए बिना source और imports की static जाँच करता है।',
      project: 'Create नया directory बनाता है; पुराने folder को overwrite नहीं करता। Launch interpreter से entrypoint चलाता है।',
      modules: 'Project inspection में स्पष्ट Scarp.project directory चाहिए। यह program statements नहीं चलाता।',
      symbols: 'Symbols और references की IDs केवल एक snapshot के लिए हैं; LSP या rename command शामिल नहीं है।',
      diagnose: 'Offline report असली चल रहे executable का विवरण देती है; native compilation का दावा नहीं है।',
      ast: 'AST output parser का debug text है, stable JSON या type checking का विकल्प नहीं।',
      init: 'Init नया folder और declarative scarp.project बनाता है; पहले से बनी directory overwrite नहीं होती। Run source चलाता है।',
      test: 'Test भरोसेमंद source execute करता है। --list सिर्फ सूची दिखाता है; --require-tests खाली suite reject करता है।',
      info: 'Project info केवल validated metadata पढ़ता है; application execute या dependencies install नहीं करता।',
      testv2: 'JSON v2 में test failures की संरचित जानकारी मिलती है। --list के बिना tests source चलाते हैं; पुराना --json schema 1 ही देता है।'
    }
  }
} as const
