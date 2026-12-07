import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const distDir = resolve('dist')
const ssrOutDir = join(distDir, '.prerender')
const htmlTemplatePath = join(distDir, 'index.html')

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function injectPrerenderedContent(template, appHtml, title, headTags) {
  const withContent = template.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`,
  )

  const withTitle = withContent.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(title)}</title>`,
  )

  return withTitle.replace('</head>', `${headTags}\n  </head>`)
}

async function loadPrerenderBundle() {
  const candidates = [
    join(ssrOutDir, 'entry-server.js'),
    join(ssrOutDir, 'entry-server.mjs'),
  ]
  const entryPath = candidates.find((candidate) => existsSync(candidate))
  if (!entryPath) {
    throw new Error('Unable to find SSR prerender bundle (entry-server.js/mjs).')
  }

  return import(pathToFileURL(entryPath).href)
}

async function main() {
  const template = await readFile(htmlTemplatePath, 'utf8')
  const { getBlogPrerenderEntries, renderBlogPath } = await loadPrerenderBundle()

  for (const entry of getBlogPrerenderEntries()) {
    const { appHtml, title, headTags } = renderBlogPath(entry.pathname)
    const html = injectPrerenderedContent(template, appHtml, title, headTags)
    const outputPath = join(distDir, entry.outputPath)
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, html, 'utf8')
  }

  await rm(ssrOutDir, { recursive: true, force: true })
}

await main()
