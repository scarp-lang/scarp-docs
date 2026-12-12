import assert from 'node:assert/strict'

/**
 * Source history is immutable evidence, not a menu of supported compilers.
 * Only explicitly reviewed current or clearly labeled development-preview pages enter public navigation/search/SEO.
 * Retired URLs retain noindex legacy pages so bookmarks do not become 404s.
 */
export function isActiveDocumentationSource(source: string, currentTag: string): boolean {
  assert.match(currentTag, /^v\d+\.\d+\.\d+-(?:alpha|beta|rc)\.\d+$/,
    'A published compiler prerelease is required for the current docs')
  const name = source.startsWith('hi/') ? source.slice(3) : source
  const active = new Set([
    'index.md',
    'guide/current.md',
    'guide/install-latest.md',
    'guide/search-and-navigation.md',
    'reference/current.md',
    'community/social.md',
    'community/contributing.md',
    'project/deployments.md',
    'releases/' + currentTag + '.md'
  ])
  if (currentTag === 'v0.0.8-alpha.2') active.add('tutorials/small-floats-v008-alpha2.md')
  if (currentTag === 'v0.0.7-alpha.5') active.add('guide/alpha5-module-snapshots.md')
  if(currentTag==='v0.0.6-alpha.20') {
    active.add('guide/alpha20-language.md')
    active.add('guide/alpha20-systems.md')
    active.add('guide/alpha20-types.md')
  }
  if(currentTag==='v0.0.7-alpha.1' || (currentTag==='v0.0.7-alpha.2' || ['v0.0.7-alpha.3','v0.0.7-alpha.4','v0.0.7-alpha.5'].includes(currentTag))) {
    active.add('guide/alpha7-first.md')
    active.add('guide/current-types.md')
  }
  if((currentTag==='v0.0.7-alpha.2' || ['v0.0.7-alpha.3','v0.0.7-alpha.4','v0.0.7-alpha.5'].includes(currentTag))) {
    for (const page of ['guide/native-object.md','guide/native-abi.md','guide/native-layout.md']) active.add(page)
  }
  if(['v0.0.7-alpha.3','v0.0.7-alpha.4','v0.0.7-alpha.5'].includes(currentTag)) {
    active.add('guide/v007-alpha3-generics-strings.md')
    active.add('guide/native-aggregate-locals.md')
  }
  if(currentTag==='v0.0.7-alpha.5') {
    active.add('guide/tensors-and-native-alpha5.md')
    active.add('language/bigint-exact-roots.md')
  }
  // The focused lesson is only current while its exact compiler tag is current.
  if(currentTag==='v0.0.6-alpha.18') active.add('guide/exec-and-lifetime-alpha18.md')
  if (currentTag === 'v0.0.8-alpha.2') {
    // Retain evergreen guides with explicit compatibility/provenance, but do
    // not activate any earlier release page or versioned module snapshot.
    for (const page of [
      'guide/alpha7-first.md', 'guide/current-types.md', 'guide/native-object.md',
      'guide/native-abi.md', 'guide/native-layout.md', 'guide/v007-alpha3-generics-strings.md',
      'guide/native-aggregate-locals.md', 'guide/tensors-and-native-alpha5.md',
      'language/bigint-exact-roots.md', 'guide/nominal-complexity-v008-alpha2.md',
      'tooling/current-cli-v008-alpha2.md'
    ]) active.add(page)
  }
  return active.has(name)
}

export function currentDocumentationSources(
  sources: readonly string[], currentTag: string): string[] {
  const pages = sources.filter(source=>isActiveDocumentationSource(source,currentTag))
  const en = pages.filter(source=>!source.startsWith('hi/'))
  const hi = new Set(pages.filter(source=>source.startsWith('hi/')))
  assert.ok(en.length >= 7,'Current compiler docs need a minimum useful English page set')
  assert.equal(en.length * 2,pages.length,'Every active English page must have a Hindi counterpart')
  for(const source of en) {
    assert.ok(hi.has('hi/'+source),'Missing live Hindi translation: '+source)
  }
  return pages
}
