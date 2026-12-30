import { chromium } from 'playwright'
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { entries, pathFor } from '../navigation.mjs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
const root = 'site/.vitepress/dist/'
const site = new URL(process.env.SITE_URL || 'https://qqays.github.io/StarDrive-Website/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
const read = (p) => readFileSync(root + p, 'utf8')
const sitemap = read('sitemap.xml')
assert(read('robots.txt').includes(site.href + 'sitemap.xml'))
const files = readdirSync(root, { recursive: true }).filter(
  (f) => f.endsWith('.html') && f !== '404.html',
)
assert.equal(files.length, (entries.length + 1) * 2)
const browser = await chromium.launch()
const page = await browser.newPage()
const links = new Set(),
  targets = new Map(),
  external = new Set()
try {
  for (const file of files) {
    const href = new URL(file.replace(/index\.html$/, ''), site).href
    assert(sitemap.includes('<loc>' + href + '</loc>'), href)
    const result = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      return {
        title: doc.title,
        description: doc.querySelector('meta[name=description]')?.content,
        canonical: doc.querySelector('link[rel=canonical]')?.getAttribute('href'),
        headings: doc.querySelectorAll('h1').length,
        ids: [...doc.querySelectorAll('[id]')].map((el) => el.id),
        links: [
          ...doc.querySelectorAll(
            'a[href],link[href],img[src],script[src],source[srcset],meta[property="og:image"]',
          ),
        ].map(
          (e) =>
            e.getAttribute('href') ||
            e.getAttribute('src') ||
            e.getAttribute('srcset') ||
            e.content,
        ),
      }
    }, read(file))
    assert(result.title && result.description && result.headings === 1, file)
    assert.equal(result.canonical, href)
    targets.set(file, new Set(result.ids))
    for (const entry of result.links) {
      const url = new URL(entry, href)
      if (url.protocol === 'data:') continue
      if (url.origin !== site.origin) external.add(url.href)
      else {
        assert(url.pathname.startsWith(site.pathname), url.href)
        links.add(url.href)
      }
    }
  }
} finally {
  await browser.close()
}
for (const link of links) {
  const url = new URL(link)
  const file =
    decodeURIComponent(url.pathname.slice(site.pathname.length)) +
    (url.pathname.endsWith('/') ? 'index.html' : '')
  assert(existsSync(root + file), link)
  if (url.hash) assert(targets.get(file)?.has(decodeURIComponent(url.hash.slice(1))), link)
}
for (const en of [false, true])
  for (const [id] of entries)
    assert(targets.has(pathFor(id, en).slice(1).replace(/\/$/, '/index.html')))
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/external.txt', [...external].sort().join('\n') + '\n')
console.log(
  files.length,
  'pages,',
  links.size,
  'internal URLs and anchors,',
  external.size,
  'external URLs',
)
if (process.argv.includes('--external')) {
  const pending = [...external],
    failed = []
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (pending.length) {
        const link = pending.pop()
        try {
          const { stdout } = await promisify(execFile)(
            'curl',
            [
              '--fail',
              '--location',
              '--silent',
              '--show-error',
              '--max-time',
              '25',
              '--retry',
              '2',
              link,
            ],
            { maxBuffer: 10e6 },
          )
          const id = decodeURIComponent(new URL(link).hash.slice(1))
          if (id)
            assert(
              stdout.includes('id="' + id + '"') ||
                stdout.includes('id="user-content-' + id + '"') ||
                stdout.includes('href="#' + id + '"'),
              'Missing anchor ' + id,
            )
        } catch (e) {
          failed.push(link)
          console.error(link, e.message.slice(-120))
        }
      }
    }),
  )
  assert.deepEqual(failed, [])
  console.log('External URL checks passed')
}
