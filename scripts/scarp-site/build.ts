import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { documentationPages } from '../lib/docs-pages.ts'
import { currentDocumentationSources } from '../lib/current-publication.ts'
import { commandAdvice, FINDER_TEXT, RELEASES, TASKS } from '../lib/command-finder.ts'
import { escapeHtml, localLink, htmlPath, pairedRoutes, BASE } from './routes.ts'
import { renderMarkdown, type RenderedPage, type HomeAction, type HomeFeature } from './markdown.ts'
import { currentPublishedCompilerTag, currentCompilerReleaseRoute } from './current-release.ts'
import { renderSeoHead } from './seo.ts'
import { parseSearchIndex, type SearchEntry } from './search-index.ts'

const root=resolve(fileURLToPath(new URL('../..',import.meta.url)))
const docsRoot=join(root,'docs')
export const previewRoot=join(root,'artifacts','scarp-engine-preview')
const production=process.argv.includes('--production')
const siteRoot=production
  ?join(root,'docs','.scarp','dist')
  :join(previewRoot,'scarp-docs')
const styles=join(root,'scripts/scarp-site/site.css')
const client=join(root,'scripts/scarp-site/client.ts')
const pagesApi=join(root,'scripts/scarp-site/pages-api.ts')
const groupOrder=['guide','tutorials','language','tooling','reference','examples','releases','community','project']
const groupLabels:Record<string,[string,string]>={
  guide:['Getting started','शुरुआत'],
  tutorials:['Verified tutorials','सत्यापित ट्यूटोरियल'],
  language:['Language','भाषा'],
  tooling:['Developer tools','डेवलपर टूल्स'],
  reference:['Reference','संदर्भ'],
  examples:['Examples','उदाहरण'],
  releases:['Published releases','प्रकाशित रिलीज़'],
  community:['Community','समुदाय'],
  project:['Maintainers','अनुरक्षक']
}
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="Scarp">'+
  '<rect width="128" height="128" rx="22" fill="#eff6ff"/>'+
  '<path d="M96 26H49L28 46L46 64H78L97 83L76 102H29" fill="none" stroke="#1d4ed8" stroke-width="16" stroke-linecap="square" stroke-linejoin="bevel"/></svg>'

interface PageView {source:string;page:RenderedPage;route:string;locale:'en'|'hi';active:boolean}

function htmlAttr(text:string):string{return escapeHtml(text)}
function attrs(href:string, cls?:string):string {
  return 'href="'+htmlAttr(href)+'"'+(cls?' class="'+htmlAttr(cls)+'"':'')
}
function localized(en:string,hi:string,locale:'en'|'hi'):string{return locale==='hi'?hi:en}
function groupFor(source:string):string {
  const path=source.startsWith('hi/')?source.slice(3):source
  return path.split('/')[0]==='index.md'?'guide':path.split('/')[0]
}
function activeDestination(href:string,source:string,active:Set<string>):boolean {
  const destination=localLink(href,source)
  if (!destination.startsWith(BASE)) return /^https:\/\/(?:scarp-lang\.github\.io|github\.com)\//.test(destination)
  return active.has(destination.split(/[?#]/)[0])
}
function homeActions(items: HomeAction[]|undefined, source:string, active:Set<string>):string {
  return (items??[]).filter(action=>activeDestination(action.link,source,active)).map(action=>'<a '+attrs(localLink(action.link,source),'hero-action '+(action.theme==='brand'?'primary':'secondary'))+'>'+
    escapeHtml(action.text)+'</a>').join('')
}
function homeFeatures(items:HomeFeature[]|undefined,source:string,active:Set<string>):string{
  return '<div class="features">'+(items??[]).filter(item=>activeDestination(item.link,source,active)).map(item=>
    '<a '+attrs(localLink(item.link,source),'feature')+'><h2>'+escapeHtml(item.title)+'</h2>'+
    '<p>'+escapeHtml(item.details)+'</p></a>').join('')+'</div>'
}

function homeMarkup(page:RenderedPage,source:string,active:Set<string>,documentedTag:string):string {
  const hero=page.frontmatter.hero
  if (!hero || page.frontmatter.layout!=='home') return page.html
  return '<div class="hero"><img src="'+BASE+'assets/scarp-mark.svg" width="110" height="110" alt="Scarp"/>'+
    '<p class="hero-kicker">'+escapeHtml(hero.name??'Scarp')+'</p>'+
    '<h1>'+escapeHtml(hero.text??page.title)+'</h1>'+
    '<p>'+escapeHtml(hero.tagline??'')+'</p>'+
    '<div class="hero-actions">'+homeActions(hero.actions,source,active)+'</div></div>'+
    homeFeatures(page.frontmatter.features,source,active)+
    (source.startsWith('hi/')
      ?'<section><h2>वर्तमान Scarp</h2><p>ये मार्गदर्शिकाएँ '+escapeHtml(documentedTag)+' के लिए हैं। नवीनतम प्रकाशित compiler के लिए आधिकारिक डाउनलोड देखें; उसका दस्तावेज़ यहाँ बाद में आ सकता है। पुराने दस्तावेज़ बुकमार्क या Git में उपलब्ध हैं।</p><p><a href="'+BASE+'hi/guide/current">वर्तमान शुरुआत</a> · <a href="'+BASE+'hi/reference/current">वर्तमान संदर्भ</a></p></section>'
      :'<section><h2>Current Scarp</h2><p>These guides are pinned to '+escapeHtml(documentedTag)+'. Check the official downloads for the newest published compiler; a newer release may not yet be covered here. Older documentation remains available by bookmark or in Git.</p><p><a href="'+BASE+'guide/current">Current getting started</a> · <a href="'+BASE+'reference/current">Current reference</a></p></section>')
}
function navigation(locale:'en'|'hi',active:string,views:PageView[]):string {
  const inLocale=views.filter(v=>v.active && v.locale===locale && v.source!=='index.md' && v.source!=='hi/index.md')
  const byGroup=new Map<string,PageView[]>()
  for(const v of inLocale){
    const key=groupFor(v.source)
    if(!byGroup.has(key))byGroup.set(key,[])
    byGroup.get(key)!.push(v)
  }
  return '<nav id="side-nav" class="side-nav" aria-label="'+localized('Documentation','दस्तावेज़',locale)+'">'+
    '<a '+attrs(locale==='hi'?BASE+'hi/':BASE,'side-home')+'>'+
    localized('Documentation home','दस्तावेज़ होम',locale)+'</a>'+
    groupOrder.filter(group=>byGroup.has(group)).map(group=>
      '<section class="nav-group"><h2>'+escapeHtml(localized(...(groupLabels[group]??[group,group]),locale))+'</h2>'+
      '<ul>'+byGroup.get(group)!.map(v=>'<li><a '+attrs(v.route,active===v.route?'active':'')+
        (active===v.route?' aria-current="page"':'')+'>'+escapeHtml(v.page.title)+'</a></li>').join('')+'</ul></section>'
    ).join('')+'</nav>'
}
function finderData():string {
  const entries=RELEASES.flatMap(release=>
    TASKS.map(task=>commandAdvice(release.tag,task.id)))
  const json=JSON.stringify({releases:RELEASES,tasks:TASKS,entries,text:FINDER_TEXT})
    .replace(/</g,'\\u003c').replace(/&/g,'\\u0026')
  return '<script id="scarp-command-data" type="application/json">'+json+'</script>'
}

/**
 * Retired version pages remain reachable by bookmarks, but no active guide
 * should link a new reader into an unsupported historical release.
 * Preserve the link's visible label as plain text without a dead destination.
 */
function unlinkRetiredCrossReferences(html:string,current:Set<string>):string{
  return html.replace(/<a\b([^>]*\bhref="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/gi,
    (whole, _attributes:string, href:string, label:string)=>{
      if(!href.startsWith(BASE)) return whole
      const path=href.split(/[?#]/)[0]
      return current.has(path) ? whole : '<span class="retired-cross-reference">'+label+'</span>'
    })
}

function htmlDocument(view:PageView, views:PageView[], currentTag:string,activeRoutes:Set<string>):string{
  const {page,source,route,locale}=view
  const meta=pairedRoutes(source)
  const other=locale==='en'?meta.hindi:meta.english
  const home=page.frontmatter.layout==='home'
  const retired=!view.active
  const legacyFinder=retired && source.endsWith('tooling/command-finder.md')
  const retiredNotice=retired
    ?'<aside class="scarp-callout" role="note"><p>'+localized(
      'Retired compiler documentation: preserved only for historical links and testing. Use the current guide for new code.',
      'पुराने compiler का दस्तावेज़: केवल ऐतिहासिक लिंक और परीक्षण के लिए सुरक्षित। नए code के लिए वर्तमान गाइड देखें।',locale)+
      '</p><p><a '+attrs((locale==='hi'?BASE+'hi/':BASE)+'guide/current')+'>'+
      localized('Current guide','वर्तमान गाइड',locale)+'</a> · <a '+attrs('https://scarp-lang.github.io/downloads/')+'>'+
      localized('Official downloads','आधिकारिक डाउनलोड',locale)+'</a></p></aside>'
    :''
  const retiredStub='<section><h1>'+escapeHtml(page.title)+'</h1><p>'+
    localized('This compiler documentation is retired and no longer supported for new installations. The original source and conformance evidence remain available in Git.',
      'यह compiler दस्तावेज़ अब नए इंस्टॉलेशन के लिए समर्थित नहीं है। मूल source और परीक्षण प्रमाण Git में सुरक्षित हैं।',locale)+
    '</p><p><a '+attrs((locale==='hi'?BASE+'hi/':BASE)+'guide/current')+'>'+
    localized('Read current Scarp documentation','वर्तमान Scarp दस्तावेज़ पढ़ें',locale)+'</a></p></section>'
  const body=retiredNotice+(retired
    ? (legacyFinder?unlinkRetiredCrossReferences(page.html,activeRoutes):retiredStub)
    : (home?homeMarkup(page,source,activeRoutes,currentTag):unlinkRetiredCrossReferences(page.html,activeRoutes)))
  const heading=home||page.headings.some(item=>item.level===1)
    ?'':'<h1 class="page-heading">'+escapeHtml(page.title)+'</h1>'
  const seoDescription=retired?'Retired Scarp compiler documentation. Use the latest published Scarp release at the official download hub.':((home?page.frontmatter.hero?.tagline:page.bodyText)??page.bodyText)
  const description=seoDescription.slice(0,185)
  const lang=locale==='hi'?'hi-IN':'en-US'
  const target=other.slice('https://scarp-lang.github.io'.length)
  const localeText=localized('हिन्दी','English',locale)
  const title=page.title==='Scarp'?'Scarp Docs':page.title+' · Scarp Docs'
  const searchText=localized('Search documentation','दस्तावेज़ खोजें',locale)
  const contents=(retired&&!legacyFinder?[]:page.headings.filter(h=>h.level===2||h.level===3).slice(0,45))
  const toc=contents.length
    ?'<nav class="toc" aria-label="'+localized('On this page','इस पृष्ठ पर',locale)+'"><h2>'+
      localized('On this page','इस पृष्ठ पर',locale)+'</h2><ul>'+contents.map(h=>
        '<li class="toc-level-'+h.level+'"><a href="#'+escapeHtml(h.id)+'">'+
        escapeHtml(h.title)+'</a></li>').join('')+'</ul></nav>':''
  const finder=body.includes('data-command-finder')?finderData():''
  return '<!doctype html><html lang="'+lang+'"><head><meta charset="UTF-8"/>'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"/>'+
    '<meta name="description" content="'+htmlAttr(description)+'"/>'+
    (retired?'<meta name="robots" content="noindex, follow"/>':'')+
    '<title>'+escapeHtml(title)+'</title>'+
    renderSeoHead(source,{title,description,active:!retired})+
    '<link rel="icon" type="image/svg+xml" href="'+BASE+'assets/scarp-mark.svg"/>'+
    '<link rel="stylesheet" href="'+BASE+'assets/scarp-site.css"/>'+
    '<script type="module" src="'+BASE+'assets/scarp-site.js"></script></head><body>'+
    '<a class="skip-link" href="#main">'+localized('Skip to content','मुख्य सामग्री पर जाएँ',locale)+'</a>'+
    '<header class="site-header"><a class="brand" '+attrs(BASE)+'><img src="'+BASE+'assets/scarp-mark.svg" alt="" width="34" height="34"/><span>Scarp</span></a>'+
    '<nav class="top-nav" aria-label="'+localized('Primary','मुख्य नेविगेशन',locale)+'">'+
    '<a '+attrs(locale==='hi'?BASE+'hi/guide/current':BASE+'guide/current')+'>'+
      localized('Learn','सीखें',locale)+'</a>'+
    '<a '+attrs(locale==='hi'?BASE+'hi/guide/install-latest':BASE+'guide/install-latest')+'>'+
      localized('Install','इंस्टॉल',locale)+'</a>'+
    '<a '+attrs('https://scarp-lang.github.io/downloads/')+'>'+localized('Download','डाउनलोड',locale)+'</a>'+
    '<a '+attrs(currentCompilerReleaseRoute(currentTag,locale))+'>'+
      localized('Releases','रिलीज़',locale)+'</a></nav>'+
    '<div class="header-actions"><a '+attrs(target,'language-link')+' lang="'+(locale==='en'?'hi':'en')+'">'+
      localeText+'</a><button type="button" id="search-open" aria-haspopup="dialog" aria-controls="search-panel" aria-keyshortcuts="Control+K Meta+K /">'+
      searchText+' <kbd>K</kbd></button><button type="button" id="theme-toggle" aria-pressed="false" aria-label="'+
      localized('Toggle dark mode','डार्क मोड बदलें',locale)+'">◐</button>'+
    '<button type="button" id="menu-toggle" aria-expanded="false" aria-controls="side-nav" aria-label="'+
      localized('Toggle menu','मेनू बदलें',locale)+'">☰</button></div></header>'+
    '<div class="site-layout">'+navigation(locale,route,views)+
    '<main id="main" tabindex="-1"><article class="doc-content">'+heading+body+'</article></main>'+toc+'</div>'+
    '<dialog id="search-panel" class="search-panel" aria-labelledby="search-title">'+
    '<div class="search-header"><h2 id="search-title">'+searchText+'</h2>'+
    '<button type="button" id="search-close" aria-label="'+localized('Close search','खोज बंद करें',locale)+'">×</button></div>'+
    '<label for="search-query">'+localized('Search all '+(locale==='hi'?'Hindi':'English')+' pages','दस्तावेज़ों में खोजें',locale)+'</label>'+
    '<input id="search-query" type="search" autocomplete="off" aria-describedby="search-help" placeholder="'+
      localized('Type a keyword…','शब्द लिखें…',locale)+'"/>'+
    '<div class="search-controls"><label for="search-scope">'+
      localized('Documentation section','दस्तावेज़ अनुभाग',locale)+'</label>'+
    '<select id="search-scope" aria-label="'+localized('Filter by section','अनुभाग से छाँटें',locale)+'">'+
    '<option value="">'+localized('All sections','सभी अनुभाग',locale)+'</option>'+
    groupOrder.filter(group=>views.some(v=>v.active&&v.locale===locale&&groupFor(v.source)===group))
      .map(group=>'<option value="'+htmlAttr(group)+'">'+
        escapeHtml((groupLabels[group]??[group,group])[locale==='hi'?1:0]??group)+'</option>').join('')+
    '</select></div>'+
    '<p id="search-help" class="search-help">'+localized(
      'Tips: use "exact phrase", -exclude, title:term, body:term, or section:guide. Search stays on this device.',
      'सुझाव: "सटीक वाक्यांश", -शब्द, title:term, body:term या section:guide लिखें। खोज आपके डिवाइस पर होती है।',locale)+'</p>'+
    '<p id="search-status" role="status" aria-live="polite"></p><ul id="search-results"></ul></dialog>'+
    finder+
    '<footer class="site-footer">'+localized('Experimental Scarp language. Verify each guide against its published compiler release.',
      'Scarp भाषा प्रयोगात्मक है। हर गाइड का प्रकाशित compiler version जाँचें।',locale)+
    ' · <a href="https://github.com/scarp-lang/scarp-docs">MIT documentation source</a></footer>'+
    '</body></html>'
}

export async function buildSite():Promise<{pages:number;assets:number}>{
  // Validate the published compiler before deleting any existing output.
  const manifest = JSON.parse(readFileSync(join(root,'data/compiler-latest-release.json'),'utf8')) as unknown
  const currentTag = currentPublishedCompilerTag(manifest)
  for(const source of ['releases/'+currentTag+'.md','hi/releases/'+currentTag+'.md']) {
    assert.ok(existsSync(join(docsRoot,source)), 'Missing bilingual current compiler guide: '+source)
  }
  // Production output is an owned .scarp/dist directory, never VitePress assets.
  rmSync(production?siteRoot:previewRoot,{recursive:true,force:true})
  mkdirSync(join(siteRoot,'assets'),{recursive:true})
  const sources=documentationPages(docsRoot)
  const activeSources=currentDocumentationSources(sources,currentTag)
  const activePaths=new Set(activeSources)
  const views=sources.map(source=>{
    const page=renderMarkdown(readFileSync(join(docsRoot,source),'utf8'),source)
    return {page,source,route:pairedRoutes(source).route,
      locale:pairedRoutes(source).locale,active:activePaths.has(source)}
  })
  const activeRoutes=new Set(views.filter(v=>v.active).map(v=>v.route))
  assert.ok(views.length >= 142,'Migration must preserve the 142-page bilingual baseline')
  assert.equal(views.filter(v=>v.locale==='hi').length * 2,views.length,'Hindi page parity')
  const routes=new Set(views.map(v=>v.route))
  assert.equal(routes.size,views.length,'Generated public routes must be unique')
  const searchIndex:SearchEntry[]=views.filter(view=>view.active).map(view=>({
    route:view.route,title:view.page.title,locale:view.locale,
    section:groupFor(view.source),excerpt:view.page.bodyText
  }))
  parseSearchIndex(searchIndex)
  for(const view of views){
    const dest=join(siteRoot,htmlPath(view.source))
    mkdirSync(resolve(dest,'..'),{recursive:true})
    writeFileSync(dest,htmlDocument(view,views,currentTag,activeRoutes),'utf8')
  }
  const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    views.filter(v=>v.active).map(v=>'<url><loc>'+pairedRoutes(v.source).canonical+'</loc></url>').join('\n')+
    '\n</urlset>\n'
  writeFileSync(join(siteRoot,'sitemap.xml'),sitemap)
  writeFileSync(join(siteRoot,'assets','search-index.json'),JSON.stringify(searchIndex))
  writeFileSync(join(siteRoot,'assets','scarp-mark.svg'),logo)
  writeFileSync(join(siteRoot,'assets','scarp-site.css'),readFileSync(styles,'utf8'))
  // Compile the Scarp-owned browser entry and its typed API helper as native
  // ES modules. No VitePress, Vue, Vite, esbuild or client framework.
  const browserScript=ts.transpileModule(readFileSync(client,'utf8'),{
    fileName:'client.ts',
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    reportDiagnostics:true
  })
  if(browserScript.diagnostics?.length) {
    const details=ts.formatDiagnosticsWithColorAndContext(browserScript.diagnostics,{
      getCanonicalFileName:name=>name,getCurrentDirectory:()=>root,
      getNewLine:()=> '\n'
    })
    throw new Error('Client TypeScript compilation failed: '+details)
  }
  writeFileSync(join(siteRoot,'assets','scarp-site.js'),browserScript.outputText)
  const apiScript=ts.transpileModule(readFileSync(pagesApi,'utf8'),{
    fileName:'pages-api.ts',
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    reportDiagnostics:true
  })
  if(apiScript.diagnostics?.length) {
    throw new Error('GitHub deployment counter TypeScript compilation failed')
  }
  writeFileSync(join(siteRoot,'assets','pages-api.js'),apiScript.outputText)
  const searchScript=ts.transpileModule(readFileSync(join(root,'scripts/scarp-site/search-index.ts'),'utf8'),{
    fileName:'search-index.ts',
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
    reportDiagnostics:true
  })
  if(searchScript.diagnostics?.length) throw new Error('Search index TypeScript compilation failed')
  writeFileSync(join(siteRoot,'assets','search-index.js'),searchScript.outputText)
  // A project Pages 404 is still a public documentation entry point. Give
  // both language communities real navigation and keep it out of search.
  writeFileSync(join(siteRoot,'404.html'),
    '<!doctype html><html lang="en"><head><meta charset="UTF-8"/>'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"/>'+
    '<meta name="robots" content="noindex, follow"/>'+
    '<title>Page not found · Scarp Docs</title>'+
    '<link rel="icon" type="image/svg+xml" href="'+BASE+'assets/scarp-mark.svg"/>'+
    '<link rel="stylesheet" href="'+BASE+'assets/scarp-site.css"/></head><body>'+
    '<a class="skip-link" href="#main">Skip to content</a>'+
    '<main id="main" class="not-found"><p class="not-found-kicker">404 · Scarp Docs</p>'+
    '<h1>Page not found</h1>'+
    '<p>The documentation page may have moved or the address may be incorrect.</p>'+
    '<p lang="hi">यह दस्तावेज़ पृष्ठ नहीं मिला। कृपया सही भाषा का मुख्य पृष्ठ खोलें।</p>'+
    '<nav aria-label="Documentation homepages">'+
    '<a lang="en" href="'+BASE+'">English documentation</a>'+
    '<a lang="hi" href="'+BASE+'hi/">हिन्दी दस्तावेज़</a></nav></main></body></html>', 'utf8')
  console.log('PASS: independent Scarp TypeScript engine generated '+views.length+
    ' bilingual routes ('+activeSources.length+' current, '+(views.length-activeSources.length)+' retired), local assets and sitemap under '+siteRoot)
  return {pages:views.length,assets:6}
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  await buildSite()
}
