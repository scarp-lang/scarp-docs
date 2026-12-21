import { parseSearchIndex } from './search-index.ts'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSite, previewRoot } from './build.ts'
import { renderMarkdown, splitFrontMatter } from './markdown.ts'
import { escapeHtml, localLink, htmlPath, pairedRoutes, sourceRoute } from './routes.ts'
import { documentationPages } from '../lib/docs-pages.ts'
import { currentDocumentationSources } from '../lib/current-publication.ts'
import { urlForPage } from './routes.ts'
import { validateSitemap } from '../lib/sitemap-policy.ts'
import { auditPublishedLinks, type PublishedHtmlPage } from '../lib/site-link-audit.ts'
import { LATEST_RELEASE } from '../lib/command-finder.ts'
import { currentPublishedCompilerTag, currentCompilerReleaseRoute } from './current-release.ts'

const root=resolve(fileURLToPath(new URL('../..',import.meta.url)))
const docs=join(root,'docs')
const site=join(previewRoot,'scarp-docs')
let assertions=0
function check(condition:boolean,message:string):void{assert.ok(condition,message);assertions++}

assert.equal(sourceRoute('index.md'),'/scarp-docs/')
assert.equal(sourceRoute('hi/index.md'),'/scarp-docs/hi/')
assert.equal(sourceRoute('examples/index.md'),'/scarp-docs/examples/')
assert.equal(sourceRoute('hi/examples/index.md'),'/scarp-docs/hi/examples/')
assert.equal(sourceRoute('guide/first-program.md'),'/scarp-docs/guide/first-program')
assert.equal(pairedRoutes('hi/guide/first-program.md').english,
  'https://scarp-lang.github.io/scarp-docs/guide/first-program')
assert.equal(htmlPath('hi/guide/first-program.md'),'hi/guide/first-program.html')
assert.equal(localLink('/guide/learning-path','index.md'),'/scarp-docs/guide/learning-path')
assert.equal(localLink('/hi/','index.md'),'/scarp-docs/hi/')
assert.equal(localLink('https://github.com/scarp-lang','index.md'),
  'https://github.com/scarp-lang')
assert.equal(localLink('javascript:alert(1)','index.md'),'#')
assert.equal(localLink('../guide/first-program.md','tutorials/test.md'),
  '/scarp-docs/guide/first-program')
assert.equal(localLink('../guide/first-program.md?view=source#example','tutorials/test.md'),
  '/scarp-docs/guide/first-program?view=source#example')
assert.equal(localLink('/guide/first-program.md?lang=hi#example','index.md'),
  '/scarp-docs/guide/first-program?lang=hi#example')
assert.equal(localLink('/scarp-docs/hi/guide/first-program.md#example','index.md'),
  '/scarp-docs/hi/guide/first-program#example')
assert.equal(localLink('index.md?mode=source','hi/guide/test.md'),
  '/scarp-docs/hi/guide/?mode=source')
assert.equal(localLink('../../../private.md?x#y','tutorials/test.md'),'#')
assert.equal(localLink('//example.org/file.md?x','index.md'),'#')
// URL parsers treat backslashes like slashes for special schemes: two leading
// backslashes would otherwise navigate away from the Scarp Docs origin.
for (const unsafe of [
  '\\evil.example/path', '/\\evil.example/path',
  '\t//evil.example/path', ' //evil.example/path',
  'https:\\evil.example/path', 'https:evil.example/path',
  'https://evil.example/\npath', 'javascript:alert(1)',
  'data:text/html,unsafe'
]) {
  assert.equal(localLink(unsafe, 'guide/test.md'), '#',
    'Ambiguous or dangerous URL must be inert: ' + JSON.stringify(unsafe))
}
assert.equal(localLink('https://example.org/path','guide/test.md'),
  'https://example.org/path')
assert.equal(localLink('mailto:team@example.org','guide/test.md'),
  'mailto:team@example.org')
assert.equal(escapeHtml('<script>&"\''),
  '&lt;script&gt;&amp;&quot;&#39;')
for(const invalid of ['/index.md','hi/../index.md','hi\\index.md','bad?x.md','https://x.md']){
  assert.throws(()=>sourceRoute(invalid),TypeError,invalid)
}
assert.throws(()=>splitFrontMatter('---\nkey: value\n'),/Unclosed/)
const home=splitFrontMatter(readFileSync(join(docs,'index.md'),'utf8'))
check(home.matter.layout==='home','English front matter must include home layout')
check((home.matter.features?.length??0)>10,'Home YAML feature cards must be parsed')
const hindiHomeSource=readFileSync(join(docs,'hi/index.md'),'utf8')
for (const [source, filename] of [
  [readFileSync(join(docs,'index.md'),'utf8'), 'index.md'],
  [hindiHomeSource, 'hi/index.md']
] as const) {
  const expected=renderMarkdown(source,filename)
  for (const ending of ['\r\n','\r']) {
    const copied='\uFEFF'+source.replace(/\r\n|\r|\n/g,ending)
    assert.deepEqual(renderMarkdown(copied,filename),expected,
      'Windows/legacy line endings and a BOM must preserve rendered '+filename)
  }
}
assert.deepEqual(splitFrontMatter('---\n---\n# Body\n'),
  {matter:{},content:'# Body\n'},'Empty front matter must leave the body intact')
assert.deepEqual(splitFrontMatter('---\r\ntitle: Present\r\n---'),
  {matter:{title:'Present'},content:''},'A closing delimiter may end the file')
assert.deepEqual(splitFrontMatter('---\ntitle: Present\n--- \t\n# Body\n'),
  {matter:{title:'Present'},content:'# Body\n'},'Horizontal whitespace after the closing delimiter is valid')
assert.deepEqual(splitFrontMatter('---\ntitle: |-\n  ---\n---\n# Body\n'),
  {matter:{title:'---'},content:'# Body\n'},'An indented YAML string cannot close front matter')
assert.deepEqual(splitFrontMatter('# Only Markdown\r\n\r\n---'),
  {matter:{},content:'# Only Markdown\n\n---'},'Body rules are not front matter')
assert.throws(()=>splitFrontMatter('---\r\ntitle: Missing closing delimiter\r\n'),/Unclosed/)

const fixture=renderMarkdown([
  '# परीक्षण Heading',
  '## Duplicate test',
  '## Duplicate test',
  '[internal](/guide/first-program)',
  '[external](https://github.com/scarp-lang)',
  '<script>alert("xss")</script>',
  '~~~scarp',
  'funcra sample() -> integer {',
  '  // <script>alert(1)</script>',
  '  return 42;',
  '}',
  '~~~',
  '| One | Two |',
  '| --- | --- |',
  '| first | second |',
  '::: warning ध्यान दें',
  'User content must be parsed safely.',
  ':::',
  '<ScarpCommandFinder />'
].join('\n'),'guide/test.md')
check(fixture.headings[0].id==='परीक्षण-heading','Devanagari heading must retain Unicode marks')
check(fixture.headings[1].id==='duplicate-test','Heading slug must be stable')
check(fixture.headings[2].id==='duplicate-test-1','Duplicate headings must get distinct IDs')
check(fixture.html.includes('href="/scarp-docs/guide/first-program"'),'Internal links must use GitHub Pages base')
const renderedLink = renderMarkdown('[example](../guide/first-program.md?view=source&lang=hi#top)', 'tutorials/test.md')
check(renderedLink.html.includes('href="/scarp-docs/guide/first-program?view=source&amp;lang=hi#top"'),
  'Markdown links with query parameters and fragments must resolve to browser routes')
check(fixture.html.includes('rel="noopener noreferrer"'),'External links should be hardened')
check(!fixture.html.includes('<script>alert('),'Raw HTML must not execute')
check(fixture.html.includes('&lt;script&gt;'),'Raw HTML must be escaped')
check(fixture.html.includes('syntax-keyword'),'Scarp code highlighting must be independent')
check(fixture.html.includes('data-command-finder'),'Interactive widget must be preserved')
check(fixture.html.includes('scarp-callout'),'Admonitions must render as accessible callouts')
check(fixture.html.includes('class="table-scroll" tabindex="0"'),
  'Wide Markdown tables must be keyboard scrollable')
check(fixture.html.includes('tabindex="0"'),'Scrollable code must be keyboard focusable')
check(fixture.html.includes('class="code-example" data-code-example'),
  'Every fenced example must have a progressive-enhancement copy wrapper')
check(fixture.html.includes('<span class="code-language">Scarp</span>'),
  'Scarp fences must label the code language')
check(fixture.html.includes('class="code-example-toolbar"'),
  'Copy-toolbar placeholder must be included in server-rendered HTML')
check(!fixture.html.includes('class="code-copy-button"'),
  'Inert buttons must not appear in static HTML without JavaScript')
check(fixture.html.includes('// &lt;script&gt;alert(1)&lt;/script&gt;'),
  'Syntax-highlighted source must stay escaped inside the copy wrapper')

const copyFixture=renderMarkdown([
  '~~~srp',
  'print("नमस्ते 👋");',
  '~~~',
  '~~~bash',
  'scarp version',
  '~~~',
  '~~~',
  'unlabeled example',
  '~~~'
].join('\n'),'hi/guide/test.md')
check((copyFixture.html.match(/data-code-example/g)??[]).length===3,
  'Scarp, shell and unlabeled fences must all support copy enhancement')
check(copyFixture.html.includes('<span class="code-language">Scarp</span>'),
  'SRP aliases must display the Scarp language name')
check(copyFixture.html.includes('<span class="code-language">bash</span>'),
  'Shell code language labels should remain faithful to their fence')
check(copyFixture.html.includes('<span class="code-language">text</span>'),
  'An unlabeled code fence should have a readable fallback language')
check(copyFixture.html.includes('नमस्ते 👋'),
  'Unicode code content must remain intact in generated copy examples')


const inertExamples=renderMarkdown(["~~~text","::: danger Fenced tilde marker","<ScarpCommandFinder />","~~~","```text","::: warning Fenced backtick marker","<PagesDeployments />","```","Inline: `<ScarpCommandFinder />`","::: note Active callout","Visible callout.",":::","<ScarpCommandFinder />","<PagesDeployments />"].join('\n'),'guide/test.md')
check(inertExamples.html.includes('::: danger Fenced tilde marker'),
  'Tilde fenced callout syntax must remain literal example text')
check(inertExamples.html.includes('::: warning Fenced backtick marker'),
  'Backtick fenced callout syntax must remain literal example text')
check(inertExamples.html.includes('&lt;ScarpCommandFinder /&gt;'),
  'Fenced or inline command widget source must remain escaped text')
check(inertExamples.html.includes('&lt;PagesDeployments /&gt;'),
  'Fenced deployment widget source must remain escaped text')
check((inertExamples.html.match(/data-command-finder/g)??[]).length===1,
  'Only a standalone command widget outside code may render')
check((inertExamples.html.match(/data-deployments/g)??[]).length===1,
  'Only a standalone deployment widget outside code may render')
check((inertExamples.html.match(/class="scarp-callout/g)??[]).length===1,
  'Only the real callout outside code may render')
check(inertExamples.html.includes('Visible callout.'),
  'A valid callout should remain rendered after fenced examples')

// Literal text resembling the internal trust sentinels must not be promoted
// to a second widget or callout by the HTML post-processing stage.
const spoofedMarkers = renderMarkdown([
  'SCARPWIDGETSCARPCOMMANDFINDER0TOKEN',
  '',
  'SCARPTRUSTEDBLOCK0TOKEN',
  '',
  '<ScarpCommandFinder />',
  '',
  '::: tip Safely rendered',
  'Visible callout.',
  ':::'
].join('\n'), 'guide/test.md')
check(spoofedMarkers.html.includes('<p>SCARPWIDGETSCARPCOMMANDFINDER0TOKEN</p>'),
  'Literal widget sentinel must remain plain documentation text')
check(spoofedMarkers.html.includes('<p>SCARPTRUSTEDBLOCK0TOKEN</p>'),
  'Literal callout sentinel must remain plain documentation text')
check((spoofedMarkers.html.match(/data-command-finder/g) ?? []).length === 1,
  'Only the authored standalone directive may create an interactive widget')
check((spoofedMarkers.html.match(/class="scarp-callout/g) ?? []).length === 1,
  'Only the authored callout may create trusted callout markup')

// HTML entities are decoded by Markdown after token allocation. A token that
// becomes ambiguous during decoding must fail closed rather than inject HTML.
assert.throws(() => renderMarkdown([
  'SCAR&#80;WIDGETSCARPCOMMANDFINDER0TOKEN',
  '',
  '<ScarpCommandFinder />'
].join('\n'), 'guide/test.md'), /Ambiguous trusted Markdown placeholder/)

// Search and SEO excerpts must preserve Scarp source operators, not treat
// comparisons and generic-like type spellings as raw HTML tags.
const searchableCode=renderMarkdown([
  '# Search example',
  '~~~scarp',
  'bind result = if 2 < 3 { 1 } else { 0 };',
  'bind pair: tuple<integer, string> = (42, "नमस्ते");',
  '~~~',
  '::: note Symbol comparisons',
  'One < two; three > four.',
  ':::',
  '<ScarpCommandFinder />'
].join('\n'),'guide/test.md')
check(searchableCode.bodyText.includes('2 < 3'),
  'Search excerpts must retain less-than comparisons in Scarp fences')
check(searchableCode.bodyText.includes('tuple<integer, string>'),
  'Search excerpts must retain angle-bracket type annotations in Scarp fences')
check(searchableCode.bodyText.includes('One < two; three > four.'),
  'Prose comparisons must remain readable in search excerpts')
check(!searchableCode.bodyText.includes('SCARPWIDGET') &&
      !searchableCode.bodyText.includes('SCARPTRUSTEDBLOCK'),
  'Internal renderer placeholders must not enter the public search index')
check(searchableCode.html.includes('data-command-finder') &&
      searchableCode.html.includes('class="scarp-callout'),
  'Token-based text extraction must not change rendered widgets or callouts')

const latest = JSON.parse(readFileSync(join(root,'data/compiler-latest-release.json'),'utf8')) as Record<string,unknown>
check(currentPublishedCompilerTag(latest)===LATEST_RELEASE,'Current manifest and CLI release table must agree')
assert.equal(currentCompilerReleaseRoute(LATEST_RELEASE,'en'),
  '/scarp-docs/releases/'+LATEST_RELEASE)
assert.equal(currentCompilerReleaseRoute(LATEST_RELEASE,'hi'),
  '/scarp-docs/hi/releases/'+LATEST_RELEASE)
for(const [key,invalid] of [
  ['compilerRef','v0.0.6-alpha.1'],
  ['compilerRef','../../release'],
  ['compilerCommit','0'.repeat(40)],
  ['compilerRepository','unknown/compiler'],
  ['status','planned'],
  ['releasedAt','not-a-timestamp'],
  ['assets',[]],
  ['assetDigests',{}],
  ['assetDigests',null]
] as const) {
  assert.throws(()=>currentPublishedCompilerTag({...latest,[key]:invalid}),{name:'AssertionError'},
    'Invalid current compiler metadata escaped guard: '+key)
}
assert.throws(()=>currentCompilerReleaseRoute('v0.0.6-alpha.1','en'))

const sources=documentationPages(docs)
const currentSources=currentDocumentationSources(sources,LATEST_RELEASE)
check(sources.length>=142,'Published docs dropped below the verified 142-page baseline')
for(const source of sources){
  assert.equal(pairedRoutes(source).canonical,urlForPage(source),
    'Own engine must preserve canonical route for '+source)
}
assert.deepEqual(await buildSite(),{pages:sources.length,assets:6})
const htmlPaths=new Set<string>()
const renderedPages: PublishedHtmlPage[] = []
for(const source of sources) {
  const dest=join(site,htmlPath(source))
  check(existsSync(dest),'Missing generated page: '+source)
  const html=readFileSync(dest,'utf8')
  renderedPages.push({source,html})
  const meta=pairedRoutes(source)
  check(html.startsWith('<!doctype html><html lang="'+(meta.locale==='hi'?'hi-IN':'en-US')+'">'),
    'Incorrect page locale: '+source)
  check(html.includes('rel="canonical" href="'+meta.canonical+'"'),
    'Missing canonical: '+source)
  check(html.includes('hreflang="hi" href="'+meta.hindi+'"')&&
        html.includes('hreflang="en" href="'+meta.english+'"'),
    'Missing reciprocal translated links: '+source)
  check(html.includes('id="main"')&&html.includes('class="skip-link"'),
    'Accessible main landmark missing: '+source)
  check(html.includes('assets/scarp-site.js')&&html.includes('assets/scarp-site.css')&&html.includes('type="module"'),
    'No framework-free browser assets: '+source)
  check(!html.includes('<ScarpCommandFinder />')&&!html.includes('<PagesDeployments />'),
    'Unrendered historical widget in '+source)
  htmlPaths.add(htmlPath(source))
}
assert.equal(htmlPaths.size,sources.length)
const fallbackHtml=readFileSync(join(site,'404.html'),'utf8')
check(fallbackHtml.includes('<html lang="en"><head>'),
  'Fallback should have a complete HTML head and explicit language')
check(fallbackHtml.includes('name="robots" content="noindex, follow"'),
  '404 fallback must not be indexed as regular documentation')
check(fallbackHtml.includes('href="/scarp-docs/"') &&
      fallbackHtml.includes('href="/scarp-docs/hi/"'),
  'Fallback must link both English and Hindi homepages')
check(fallbackHtml.includes('lang="hi"') && fallbackHtml.includes('id="main"'),
  'Fallback must expose Hindi text and a main accessibility landmark')
check(fallbackHtml.includes('assets/scarp-site.css'),
  'Fallback must use the Scarp-owned styling')
assert.deepEqual(auditPublishedLinks(renderedPages), [],
  'Scarp engine must not emit broken cross-language links or heading fragments')
const homeHtml=readFileSync(join(site,'index.html'),'utf8')
const hindiHome=readFileSync(join(site,'hi/index.html'),'utf8')
check(homeHtml.includes('<h1>Scarp Programming Language</h1>'),'English homepage hero missing')
check(hindiHome.includes('<h1>Scarp प्रोग्रामिंग लैंग्वेज</h1>'),'Hindi homepage hero missing')
check(homeHtml.includes('class="features"'),'Feature cards missing')
check(homeHtml.includes('href="https://scarp-lang.github.io/downloads/">Download</a>'),
  'English main navigation must point to official Scarp downloads')
check(hindiHome.includes('href="https://scarp-lang.github.io/downloads/">डाउनलोड</a>'),
  'Hindi main navigation must point to official Scarp downloads')
check(homeHtml.includes('href="/scarp-docs/guide/install-latest">Install</a>'),
  'English Install menu must open the current bilingual installation guide')
check(hindiHome.includes('href="/scarp-docs/hi/guide/install-latest">इंस्टॉल</a>'),
  'Hindi Install menu must open the current localized installation guide')
check(homeHtml.includes('href="'+currentCompilerReleaseRoute(LATEST_RELEASE,'en')+'">Releases</a>'),
  'English releases menu must display the latest published version')
check(hindiHome.includes('href="'+currentCompilerReleaseRoute(LATEST_RELEASE,'hi')+'">रिलीज़</a>'),
  'Hindi releases menu must display the latest published version')
const finder=readFileSync(join(site,'tooling/command-finder.html'),'utf8')
check(finder.includes('id="scarp-command-data"'),'Release-scoped CLI model missing')
check(finder.includes(LATEST_RELEASE),'Latest published release missing')
const dev=readFileSync(join(site,'project/deployments.html'),'utf8')
check(dev.includes('data-load-deployments'),'Deployment widget missing')
const search=JSON.parse(readFileSync(join(site,'assets/search-index.json'),'utf8')) as Array<{
  locale:string;title:string;route:string;excerpt:string
}>
check(search.length===currentSources.length,'Only current compiler docs may appear in local search')
check(search.filter(x=>x.locale==='hi').length===currentSources.filter(path=>path.startsWith('hi/')).length,'Current Hindi search parity')
check(search.some(x=>x.excerpt.includes('funcra')),'Scarp syntax must be searchable')
check(search.every(x=>x.route.startsWith('/scarp-docs/')),'Search routes must use correct base')
check(search.every(x=>!x.route.includes('v0.0.5-alpha.')),'Retired versions must not appear in search')
check(existsSync(join(site,'assets/scarp-site.js')),'Browser TypeScript did not compile')
check(existsSync(join(site,'assets/search-index.js')),'Typed search index module was not built')
assert.deepEqual(parseSearchIndex(search),search)
check(existsSync(join(site,'assets/pages-api.js')),'Typed deployment API module was not built')
const appScript=readFileSync(join(site,'assets/scarp-site.js'),'utf8')
check(appScript.includes('pages-api.js'),'Production browser does not import the tested API module')
check(existsSync(join(site,'assets/scarp-site.css')),'Own CSS missing')
const sitemap=readFileSync(join(site,'sitemap.xml'),'utf8')
assert.deepEqual(validateSitemap(sitemap,currentSources).errors,[],'Sitemap must precisely cover current-only documentation')
console.log('PASS: '+assertions+' Scarp-owned engine assertions, '+sources.length+' paired routes, bilingual SEO, safe Markdown, offline search, home layout, release-aware CLI and sitemap')

const validSearch = {route:'/scarp-docs/guide/current',title:'Scarp',locale:'en',section:'guide',excerpt:'funcra'} as const
assert.deepEqual(parseSearchIndex([validSearch]),[validSearch])
for (const invalid of [null, {}, [], [null], [validSearch,validSearch],
  [{...validSearch,route:'https://example.com'}],
  [{...validSearch,route:'/scarp-docs/../outside'}],
  [{...validSearch,route:'/scarp-docs/%2e%2e/outside'}],
  [{...validSearch,route:'/scarp-docs//outside'}],
  [{...validSearch,route:'/scarp-docs/hi/guide/current'}],
  [{...validSearch,locale:'hi'}],
  [{...validSearch,route:'/scarp-docs/guide/current?next=bad'}],
  [{...validSearch,title:''}], [{...validSearch,excerpt:4}],
  [{...validSearch,section:null}]
]) assert.throws(()=>parseSearchIndex(invalid),TypeError)
console.log('PASS: local search index shape, route isolation, locale and duplicate rejection')
