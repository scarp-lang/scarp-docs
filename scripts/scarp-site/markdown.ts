import MarkdownIt from 'markdown-it'
import { parse as parseYaml } from 'yaml'
import { documentationHeadingSlug } from '../lib/docs-slug.ts'
import { escapeHtml, localLink } from './routes.ts'

export interface HomeAction { theme?: string; text: string; link: string }
export interface HomeFeature { title: string; details: string; link: string }
export interface FrontMatter {
  layout?: string
  title?: string
  titleTemplate?: string
  hero?: {
    name?: string; text?: string; tagline?: string
    image?: { src?: string; alt?: string }
    actions?: HomeAction[]
  }
  features?: HomeFeature[]
}

export interface RenderedPage {
  title: string
  html: string
  bodyText: string
  headings: Array<{ id: string; title: string; level: number }>
  frontmatter: FrontMatter
}

export function splitFrontMatter(markdown: string): {matter: FrontMatter; content: string} {
  // Front matter is parsed before Markdown-it can normalize line endings.
  const source = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  if (!source.startsWith('---\n')) return {matter:{}, content:source}
  const afterOpening = source.slice(4)
  // A delimiter must start a line: indented `---` may belong to a YAML value.
  const closing = /^---[ \t]*(?:\n|$)/m.exec(afterOpening)
  if (!closing) throw new Error('Unclosed YAML front matter')
  const raw = parseYaml(afterOpening.slice(0, closing.index))
  if (raw !== null && (typeof raw !== 'object' || Array.isArray(raw))) {
    throw new TypeError('Documentation front matter must be a YAML object')
  }
  return {matter:(raw ?? {}) as FrontMatter,content:afterOpening.slice(closing.index+closing[0].length)}
}

/**
 * Translate trusted VitePress-style callout *syntax*, not arbitrary source HTML.
 * All normal Markdown is parsed with html:false so a Markdown contribution
 * cannot embed script tags, handlers or HTML event attributes.
 */
type MarkdownFence = { marker: '`' | '~'; width: number }

/**
 * Trusted HTML sentinels must never equal literal author text. A predictable
 * sentinel can otherwise turn an ordinary paragraph into an extra widget or
 * callout during post-render replacement.
 */
function uniqueTrustedToken(prefix: string, source: string, used: ReadonlyMap<string,string>,
  start: number): string {
  let candidate: string
  let ordinal = start
  do {
    candidate = prefix + ordinal++ + 'TOKEN'
  } while (source.includes(candidate) || used.has(candidate))
  return candidate
}

/**
 * Markdown fenced-code detection for the small pre-render transforms below.
 * Opening/closing delimiters are never interpreted as callouts or widgets.
 * Backtick info strings cannot contain backticks; tilde info strings can.
 */
function fencedLine(
  line: string, current: MarkdownFence | null
): { inside: boolean; next: MarkdownFence | null } {
  const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
  if (current) {
    const closing = match && match[1][0] === current.marker &&
      match[1].length >= current.width && match[2].trim() === ''
    return { inside: true, next: closing ? null : current }
  }
  if (!match || (match[1][0] === '`' && match[2].includes('`'))) {
    return { inside: false, next: null }
  }
  return {
    inside: true,
    next: { marker: match[1][0] as MarkdownFence['marker'], width: match[1].length }
  }
}

function containers(source: string): {
  markdown: string; trusted: Map<string,string>
} {
  const trusted = new Map<string,string>()
  const stack: string[] = []
  let counter=0
  const lines = source.split('\n')
  const output: string[] = []
  let fence: MarkdownFence | null = null
  for (const line of lines) {
    const scan = fencedLine(line, fence)
    fence = scan.next
    if (scan.inside) {
      output.push(line)
      continue
    }
    const open = /^::: (tip|info|warning|danger|note|details)(?:\s+(.*))?\s*$/.exec(line)
    if (open) {
      const kind = open[1]
      const name = (open[2] ?? kind).trim()
      const token = uniqueTrustedToken('SCARPTRUSTEDBLOCK',source,trusted,counter++)
      const element = kind === 'details'
        ? '<details class="scarp-callout"><summary>'+escapeHtml(name)+'</summary>'
        : '<aside class="scarp-callout scarp-'+kind+'"><strong>'+escapeHtml(name)+'</strong>'
      trusted.set(token,element)
      stack.push(kind)
      output.push('',token,'')
      continue
    }
    if (/^:::\s*$/.test(line) && stack.length) {
      const kind=stack.pop()
      const token = uniqueTrustedToken('SCARPTRUSTEDBLOCK',source,trusted,counter++)
      trusted.set(token,kind==='details'?'</details>':'</aside>')
      output.push('',token,'')
      continue
    }
    output.push(line)
  }
  if (stack.length) throw new Error('Unclosed Markdown callout container')
  return {markdown:output.join('\n'),trusted}
}

function highlightScarp(raw: string): string {
  // Lex on the raw text BEFORE escaping: highlighted spans never wrap entities.
  const tokens = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:bind|var|funcra|pure|if|elif|else|while|repeat|break|continue|return|needs|ensures|import|as|pub|true|false|integer|float|boolean|string|vector|integers|tile|unit)\b|\b\d+(?:\.\d+)?\b)/g
  let out='', previous=0
  for (const match of raw.matchAll(tokens)) {
    const index=match.index
    out+=escapeHtml(raw.slice(previous,index))
    const value=match[0]
    const type=value.startsWith('//')?'comment':value.startsWith('"')?'string':
      /^\d/.test(value)?'number':'keyword'
    out+='<span class="syntax-'+type+'">'+escapeHtml(value)+'</span>'
    previous=index+value.length
  }
  return out+escapeHtml(raw.slice(previous))
}

function widgetPlaceholders(source: string): { markdown: string; trusted: Map<string,string> } {
  const trusted = new Map<string,string>()
  const templates: Record<'ScarpCommandFinder'|'PagesDeployments',string> = {
    ScarpCommandFinder: '<section class="command-finder" data-command-finder aria-live="polite"></section>',
    PagesDeployments: '<section class="deployments" data-deployments><p>GitHub Pages deployment history is available from <a href="https://github.com/scarp-lang/scarp-docs/actions/workflows/pages.yml">GitHub Actions</a>.</p><button type="button" data-load-deployments>Load deployment count</button><output aria-live="polite"></output></section>'
  }
  let fence: MarkdownFence | null = null
  let count = 0
  const lines: string[] = []
  for (const line of source.split('\n')) {
    const scan = fencedLine(line, fence)
    fence = scan.next
    if (scan.inside) {
      lines.push(line)
      continue
    }
    // Widgets are rendered only as standalone directives, never inline or
    // within fenced examples. The tokens are local to this render call.
    const widget = /^ {0,3}<(ScarpCommandFinder|PagesDeployments)\s*\/>\s*$/.exec(line)
    if (!widget) {
      lines.push(line)
      continue
    }
    const kind = widget[1] as keyof typeof templates
    const token = uniqueTrustedToken('SCARPWIDGET'+kind.toUpperCase(),source,trusted,count++)
    trusted.set(token, templates[kind])
    lines.push('', token, '')
  }
  return { markdown: lines.join('\n'), trusted }
}

export function renderMarkdown(markdown: string, source: string): RenderedPage {
  const {matter,content} = splitFrontMatter(markdown)
  const headings: RenderedPage['headings'] = []
  const anchorCounts=new Map<string,number>()
  const renderer=new MarkdownIt({html:false,linkify:true,typographer:false,breaks:false})
  const previousLink=renderer.renderer.rules.link_open
  renderer.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
    const token=tokens[i]
    const raw=token.attrGet('href')
    // markdown-it 15 types attributes as string | number. Only URL strings are navigable.
    if (typeof raw === 'string' && raw.length > 0) {
      const next=localLink(raw,source)
      token.attrSet('href',next)
      if (/^https?:\/\//.test(next)) {
        token.attrSet('rel','noopener noreferrer')
      }
    }
    return previousLink
      ? previousLink(tokens,i,opts,env,self)
      : self.renderToken(tokens,i,opts)
  }
  renderer.renderer.rules.image=(tokens,i,opts,env,self)=>{
    const token=tokens[i]
    const src=token.attrGet('src')
    if (typeof src === 'string' && src.length > 0) token.attrSet('src',localLink(src,source))
    token.attrSet('loading','lazy')
    return self.renderToken(tokens,i,opts)
  }
  renderer.renderer.rules.heading_open=(tokens,i,opts,env,self)=>{
    const token=tokens[i]
    const inline=tokens[i+1]
    const title=(inline?.children??[]).map(child=>child.type==='image'
      ?child.content:(child.type==='text'||child.type==='code_inline'?child.content:'')).join('').trim()
    const base=documentationHeadingSlug(title)||'section'
    const number=anchorCounts.get(base)??0
    anchorCounts.set(base,number+1)
    const id=number?base+'-'+number:base
    token.attrSet('id',id)
    headings.push({id,title,level:Number(token.tag.slice(1))})
    return self.renderToken(tokens,i,opts)
  }
  renderer.renderer.rules.table_open=(tokens,i,opts,env,self)=>{
    return '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable documentation table">'+
      self.renderToken(tokens,i,opts)
  }
  renderer.renderer.rules.table_close=(tokens,i,opts,env,self)=>
    self.renderToken(tokens,i,opts)+'</div>'
  renderer.renderer.rules.fence=(tokens,i)=>{
    const token=tokens[i]
    const lang=token.info.trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9_-]/g,'').toLowerCase()
    const rendered=lang==='scarp'||lang==='srp'
      ?highlightScarp(token.content):escapeHtml(token.content)
    const label=lang==='scarp'||lang==='srp'?'Scarp':lang||'text'
    // The static HTML is readable without JavaScript. Client-side buttons
    // are added only when clipboard interaction is actually available.
    return '<div class="code-example" data-code-example>'+
      '<div class="code-example-toolbar"><span class="code-language">'+escapeHtml(label)+'</span></div>'+
      '<pre class="code-block" tabindex="0"><code class="language-'+lang+'">'+rendered+
      '</code></pre></div>\n'
  }
  // Compiler provenance markers remain in Markdown source for CI, but must
  // not be exposed as escaped HTML comments in the rendered user page.
  const visibleContent=content.replace(/<!--[\s\S]*?-->/g,'')
  const widgets=widgetPlaceholders(visibleContent)
  const blocks=containers(widgets.markdown)
  // Parse once for both HTML and searchable text. Regex-stripping raw source
  // as though it were HTML silently removed Scarp comparisons (a < b) and
  // type spellings such as tuple<integer, string> from the search index.
  const env = {}
  const tokens=renderer.parse(blocks.markdown,env)
  let html=renderer.renderer.render(tokens,renderer.options,env)
  const placeholders=new Map([...widgets.trusted,...blocks.trusted])
  for (const [token, trusted] of placeholders) {
    const marker = '<p>' + token + '</p>'
    const first = html.indexOf(marker)
    // An HTML entity can decode to a marker that was absent from the source.
    // Never allow a decoded duplicate to gain trusted HTML capabilities.
    if (first < 0 || html.indexOf(marker,first + marker.length) >= 0) {
      throw new Error('Ambiguous trusted Markdown placeholder: ' + token)
    }
    html = html.replace(marker,trusted)
  }
  // Trust no raw author HTML: only the explicitly handled widget/callout tags
  // are ever injected AFTER markdown-it's HTML-escaping parse.
  const firstHeading=headings.find(h=>h.level===1)
  const title=matter.title??firstHeading?.title??'Scarp'
  const textParts: string[] = []
  const searchable = new Set(['text','code_inline','code_block','fence'])
  function collectText(items: typeof tokens): void {
    for (const token of items) {
      if (searchable.has(token.type) && !placeholders.has(token.content.trim())) {
        textParts.push(token.content)
      }
      if (token.children) collectText(token.children)
    }
  }
  collectText(tokens)
  const bodyText=textParts.join(' ').replace(/\s+/g,' ').trim()
  return {title,html,bodyText,headings,frontmatter:matter}
}
