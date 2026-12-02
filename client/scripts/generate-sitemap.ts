import { execFileSync } from 'node:child_process'
import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { SITE_URL, absoluteUrl, animalPath } from '../src/utils/seo-core'

/**
 * Writes sitemap.xml: every public, indexable page, in the same URL form as
 * the canonical tags (no trailing slash; see seo-core.ts).
 *
 * `lastmod` is the date the page's source last changed in git — the route
 * file for app pages, animals.json for animal profiles — so it moves only
 * when the page does. (A build-date lastmod on every URL teaches Google to
 * ignore it.) Outside a git checkout it falls back to the build date.
 */

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ROOT = path.resolve(__dirname, '..')
const ROUTES_DIR = path.join(ROOT, 'src', 'routes')
const PUBLIC_OUTPUT = path.join(ROOT, 'public', 'sitemap.xml')
const DIST_OUTPUT = path.join(ROOT, 'dist', 'sitemap.xml')
const ANIMALS_JSON = path.join(ROOT, 'public', 'animals.json')

const ROUTE_REGEX = /createFileRoute\(\s*['"]([^'"]+)['"]/g

/**
 * Routes that aren't public, indexable pages: redirects, auth callbacks and
 * tools that need a signed-in account (logged-out visitors get the 404 page).
 */
const EXCLUDED_ROUTES = new Set([
  '/home',
  '/auth/callback',
  '/auth/google/callback',
  '/cbc-analyzer',
  '/medical-log',
])

const isDynamicRoute = (routePath: string) => /[$:*]/.test(routePath)

const normalizePath = (routePath: string) => {
  if (routePath === '/') return '/'
  const trimmed = routePath.replace(/\/+$/g, '')
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

const walk = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(fullPath)))
    else if (entry.isFile() && fullPath.endsWith('.tsx')) files.push(fullPath)
  }
  return files
}

const today = () => new Date().toISOString().slice(0, 10)

/** YYYY-MM-DD of the last commit that touched `file`, or today. */
const gitDate = (() => {
  const cache = new Map<string, string>()
  return (file: string) => {
    if (cache.has(file)) return cache.get(file)!
    let date = today()
    try {
      const out = execFileSync(
        'git',
        ['log', '-1', '--format=%cs', '--', file],
        {
          cwd: ROOT,
          stdio: ['ignore', 'pipe', 'ignore'],
        },
      )
        .toString()
        .trim()
      if (/^\d{4}-\d{2}-\d{2}$/.test(out)) date = out
    } catch {
      /* not a git checkout */
    }
    cache.set(file, date)
    return date
  }
})()

const fileExists = async (target: string) => {
  try {
    await stat(target)
    return true
  } catch {
    return false
  }
}

const main = async () => {
  const pages = new Map<string, string>() // path → lastmod

  for (const file of await walk(ROUTES_DIR)) {
    const content = await readFile(file, 'utf8')
    for (const match of content.matchAll(ROUTE_REGEX)) {
      const routePath = match[1]
      if (isDynamicRoute(routePath)) continue
      const normalized = normalizePath(routePath)
      if (EXCLUDED_ROUTES.has(normalized)) continue
      pages.set(normalized, gitDate(file))
    }
  }

  const animals: Array<{ name: string }> = JSON.parse(
    await readFile(ANIMALS_JSON, 'utf8'),
  )
  const animalsDate = gitDate(ANIMALS_JSON)
  for (const animal of animals) pages.set(animalPath(animal), animalsDate)

  const urls = [...pages.keys()].sort()
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (routePath) =>
          `  <url>\n    <loc>${absoluteUrl(routePath)}</loc>\n    <lastmod>${pages.get(routePath)}</lastmod>\n  </url>`,
      )
      .join('\n') +
    `\n</urlset>\n`

  await writeFile(PUBLIC_OUTPUT, xml)
  console.log(
    `Sitemap written to ${PUBLIC_OUTPUT} (${urls.length} URLs on ${SITE_URL})`,
  )

  // As a postbuild step dist/ already holds the copy Vite made of
  // public/sitemap.xml, so overwrite that too.
  if (await fileExists(path.dirname(DIST_OUTPUT))) {
    await writeFile(DIST_OUTPUT, xml)
    console.log(`Sitemap written to ${DIST_OUTPUT}`)
  }
}

main().catch((error) => {
  console.error('Failed to generate sitemap:', error)
  process.exit(1)
})
