import { escapeHtml, pairedRoutes } from './routes.ts'

export interface PageDiscovery {
  title: string
  description: string
  active: boolean
}

export function discoveryMeta(source: string, { title, description }: PageDiscovery): Array<[string, Record<string, string>]> {
  const home = source === 'index.md' || source === 'hi/index.md'
  return [
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:site_name', content: 'Scarp Docs' }],
    ['meta', { property: 'og:type', content: home ? 'website' : 'article' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }]
  ]
}

/** Only describe content actually presented by this page. */
export function pageStructuredData(source: string, details: PageDiscovery) {
  if (!details.active || source === '404.md') return undefined
  const { canonical, locale } = pairedRoutes(source)
  const home = source === 'index.md' || source === 'hi/index.md'
  const article = /^(?:hi\/)?(?:guide|reference|language|tutorials)\//.test(source)
  if (!home && !article) return undefined
  return {
    '@context': 'https://schema.org',
    '@type': home ? 'WebSite' : 'TechArticle',
    [home ? 'name' : 'headline']: details.title,
    description: details.description,
    inLanguage: locale,
    url: canonical,
    ...(article ? { mainEntityOfPage: canonical } : {})
  }
}

/** Framework-independent metadata. Do not infer the locale from rendered text. */
export function pageSeoHead(source: string): Array<[string, Record<string, string>]> {
  if (source === '404.md') return []
  const { canonical, english, hindi, locale } = pairedRoutes(source)
  return [
    ['link', { rel: 'canonical', href: canonical }],
    ['link', { rel: 'alternate', hreflang: 'en', href: english }],
    ['link', { rel: 'alternate', hreflang: 'hi', href: hindi }],
    ['link', { rel: 'alternate', hreflang: 'x-default', href: english }],
    ['meta', { property: 'og:url', content: canonical }],
    ['meta', { property: 'og:locale', content: locale === 'hi' ? 'hi_IN' : 'en_US' }]
  ]
}

/** Escapes all attributes instead of joining untrusted URLs into HTML. */
export function renderSeoHead(source: string, details?: PageDiscovery): string {
  const head = pageSeoHead(source)
  if (!head.length) return ''
  if (details) head.push(...discoveryMeta(source, details))
  const markup = head.map(([tag, attrs]) =>
    '<' + tag + ' ' + Object.entries(attrs)
      .map(([key, value]) => key + '="' + escapeHtml(value) + '"')
      .join(' ') + '/>'
  ).join('')
  const structured = details && pageStructuredData(source, details)
  return structured
    ? markup + '<script type="application/ld+json">' +
      JSON.stringify(structured).replace(/</g, '\\u003c') + '</script>'
    : markup
}
