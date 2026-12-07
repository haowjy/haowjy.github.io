const DEFAULT_SITE_URL = 'https://haowjy.github.io'
export const DEFAULT_DOCUMENT_TITLE = 'haowjy.github.io'

export type RouteMeta = {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  image?: string
  publishedTime?: string
}

type MetaTag = {
  name?: string
  property?: string
  content: string
}

type LinkTag = {
  rel: string
  href: string
}

type ResolvedRouteMeta = {
  title: string
  metaTags: MetaTag[]
  linkTags: LinkTag[]
}

function resolveSiteUrl() {
  const configured = import.meta.env.VITE_SITE_URL
  const base = configured && configured.length > 0 ? configured : DEFAULT_SITE_URL
  return base.replace(/\/+$/, '')
}

function toAbsoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${resolveSiteUrl()}${normalizedPath}`
}

export function resolveRouteMeta(meta: RouteMeta): ResolvedRouteMeta {
  const canonicalUrl = toAbsoluteUrl(meta.path)
  const imageUrl = toAbsoluteUrl(meta.image ?? '/og/default.png')
  const type = meta.type ?? 'website'
  const metaTags: MetaTag[] = [
    { name: 'description', content: meta.description },
    { property: 'og:type', content: type },
    { property: 'og:title', content: meta.title },
    { property: 'og:description', content: meta.description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: imageUrl },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: meta.title },
    { name: 'twitter:description', content: meta.description },
    { name: 'twitter:image', content: imageUrl },
  ]

  if (meta.publishedTime) {
    metaTags.push({ property: 'article:published_time', content: meta.publishedTime })
  }

  return {
    title: meta.title,
    metaTags,
    linkTags: [{ rel: 'canonical', href: canonicalUrl }],
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function renderRouteMetaTags(meta: RouteMeta): string {
  const resolved = resolveRouteMeta(meta)

  const metaTags = resolved.metaTags
    .map((tag) => {
      if (tag.name) {
        return `    <meta name="${escapeHtml(tag.name)}" content="${escapeHtml(tag.content)}" data-route-meta="true" />`
      }
      return `    <meta property="${escapeHtml(tag.property ?? '')}" content="${escapeHtml(tag.content)}" data-route-meta="true" />`
    })
    .join('\n')

  const linkTags = resolved.linkTags
    .map((tag) => `    <link rel="${escapeHtml(tag.rel)}" href="${escapeHtml(tag.href)}" data-route-meta="true" />`)
    .join('\n')

  return [metaTags, linkTags].filter(Boolean).join('\n')
}

export function getRouteTitle(meta: RouteMeta): string {
  return resolveRouteMeta(meta).title
}

export function applyRouteMeta(meta: RouteMeta): void {
  if (typeof document === 'undefined') return

  const resolved = resolveRouteMeta(meta)
  document.title = resolved.title

  clearRouteMeta()

  for (const tag of resolved.metaTags) {
    const el = document.createElement('meta')
    if (tag.name) el.setAttribute('name', tag.name)
    if (tag.property) el.setAttribute('property', tag.property)
    el.setAttribute('content', tag.content)
    el.setAttribute('data-route-meta', 'true')
    document.head.appendChild(el)
  }

  for (const tag of resolved.linkTags) {
    const el = document.createElement('link')
    el.setAttribute('rel', tag.rel)
    el.setAttribute('href', tag.href)
    el.setAttribute('data-route-meta', 'true')
    document.head.appendChild(el)
  }
}

export function clearRouteMeta(resetTitle = false): void {
  if (typeof document === 'undefined') return

  document
    .querySelectorAll('[data-route-meta="true"]')
    .forEach((node) => node.parentNode?.removeChild(node))

  if (resetTitle) {
    document.title = DEFAULT_DOCUMENT_TITLE
  }
}
