import { renderToString } from 'react-dom/server'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { posts } from '@/content/blog'
import {
  getBlogIndexMeta,
  getBlogMissingPostMeta,
  getBlogPostMeta,
} from '@/content/blog/metadata'
import { appRoutes } from '@/router/routes'
import {
  getRouteTitle,
  renderRouteMetaTags,
  type RouteMeta,
} from '@/seo/routeMeta'

export type BlogPrerenderEntry = {
  pathname: string
  outputPath: string
}

export function getBlogPrerenderEntries(): BlogPrerenderEntry[] {
  return [
    { pathname: '/blog', outputPath: 'blog/index.html' },
    ...posts.map((post) => ({
      pathname: `/blog/${post.slug}`,
      outputPath: `blog/${post.slug}/index.html`,
    })),
  ]
}

function normalizePathname(pathname: string): string {
  if (pathname === '/') return pathname
  return pathname.replace(/\/+$/, '')
}

function getMetaForPathname(pathname: string): RouteMeta {
  const normalized = normalizePathname(pathname)
  if (normalized === '/blog') return getBlogIndexMeta()

  const slug = normalized.startsWith('/blog/')
    ? normalized.slice('/blog/'.length)
    : undefined
  if (!slug) return getBlogIndexMeta()

  const post = posts.find((entry) => entry.slug === slug)
  return post ? getBlogPostMeta(post) : getBlogMissingPostMeta(slug)
}

export function renderBlogPath(pathname: string): {
  appHtml: string
  title: string
  headTags: string
} {
  const normalizedPath = normalizePathname(pathname)
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [normalizedPath],
  })
  const appHtml = renderToString(<RouterProvider router={router} />)
  const meta = getMetaForPathname(normalizedPath)

  return {
    appHtml,
    title: getRouteTitle(meta),
    headTags: renderRouteMetaTags(meta),
  }
}
