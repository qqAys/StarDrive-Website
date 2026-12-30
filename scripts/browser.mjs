import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { entries, pathFor } from '../navigation.mjs'
const url = process.env.TEST_URL || 'http://127.0.0.1:4199/StarDrive-Website/'
const review = process.argv.includes('--review')
const out = process.env.SCREEN_DIR || 'artifacts/review'
mkdirSync(out, { recursive: true })
const b = await chromium.launch()
const issues = new Set()
function observe(p) {
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => issues.add(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) issues.add(r.status() + ' ' + r.url())
  })
}
async function verify(p) {
  await p.waitForFunction(
    () =>
      document.querySelector('#app[data-v-app]') || document.querySelector('.VPNavBarSearchButton'),
  )
  await p.evaluate(async () => {
    await document.fonts.ready
    for (const img of document.querySelectorAll('img')) img.loading = 'eager'
  })
  await p.waitForFunction(() =>
    Array.from(document.querySelectorAll('img')).every(
      (img) => img.complete && img.naturalWidth > 0,
    ),
  )
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
}
async function axe(p) {
  const result = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  for (const v of result.violations)
    issues.add([p.url(), v.id, v.nodes[0].target, v.nodes[0].failureSummary].join(' '))
}
try {
  for (const [width, height, colorScheme, en] of [
    [1440, 1000, 'light', false],
    [390, 844, 'dark', false],
    [820, 1050, 'dark', true],
    [375, 812, 'light', true],
  ]) {
    const ctx = await b.newContext({
      viewport: { width, height },
      colorScheme,
      permissions: ['clipboard-read', 'clipboard-write'],
      reducedMotion: 'reduce',
    })
    const p = await ctx.newPage()
    observe(p)
    await p.goto(url + (en ? 'en/' : ''))
    await verify(p)
    await p.waitForTimeout(320)
    const snap = async (name) =>
      p.screenshot({
        path: out + '/' + name + '-' + width + '.png',
        animations: 'disabled',
        fullPage: name === 'home-full',
      })
    await snap('home')
    await snap('home-full')
    const theme = async (value) => {
      await p.selectOption('.mode select', value)
      await p.waitForFunction(
        (dark) => document.documentElement.classList.contains('dark') === dark,
        value === 'dark' || (value === 'auto' && colorScheme === 'dark'),
      )
    }
    await axe(p)
    const hero = p.locator('.hero picture img')
    assert(
      (await hero.evaluate((i) => i.currentSrc)).endsWith(
        (width <= 560 ? 'mobile' : 'files') + '-' + colorScheme + '.webp',
      ),
    )
    await theme('light')
    await theme('dark')
    await theme('auto')
    for (const [i, name] of ['files', 'upload', 'preview', 'share', 'storage'].entries()) {
      await p.locator('.scene-bar div button').nth(i).click()
      await p.waitForFunction(
        (s) => {
          const i = document.querySelector('.hero img')
          return i.currentSrc.endsWith(s) && i.complete && i.naturalWidth > 0
        },
        (i === 0 && width <= 560 ? 'mobile' : name) + '-' + colorScheme + '.webp',
      )
    }
    await p.locator('.hero .surface').focus()
    await p.keyboard.press('Enter')
    await p.locator('dialog[open] img').waitFor()
    await p.locator('dialog .zoom').click()
    await p.locator('dialog .zoom.actual').waitFor()
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({ state: 'hidden' })
    await p.locator('.snippet button').click()
    await p.waitForFunction(() =>
      navigator.clipboard.readText().then((s) => s.includes('docker-compose.build.yml')),
    )
    await p.locator('.actions .primary').click()
    await p.waitForURL('**/guide/start.html')
    await p
      .locator('main h1')
      .filter({ hasText: en ? 'Quick start' : '快速开始' })
      .waitFor()
    await verify(p)
    await snap('quick-start')
    await axe(p)
    await p.locator('main button.copy').first().click()
    await p.waitForFunction(() =>
      navigator.clipboard.readText().then((s) => s.includes('openssl') && !s.includes('up -d')),
    )
    if (width < 768) {
      await p.locator('.VPLocalNav .menu').click()
      await p.locator('.VPSidebar a[href$="/guide/"]').first().click()
    } else await p.locator('.VPNavBar a[href$="/guide/"]').first().click()
    await p.waitForURL('**/guide/')
    await p
      .locator('main h1')
      .filter({ hasText: en ? 'Introduction' : '项目介绍' })
      .waitFor()
    await verify(p)
    await snap('docs')
    await p.locator('.VPNavBarSearchButton').click()
    await p.locator('#localsearch-input').fill(en ? 'Direct transfers' : '浏览器直传')
    await p.locator('a.result[href*="transfer.html"]').first().click()
    await p.waitForURL('**/guide/transfer.html*')
    await p
      .locator('main h1')
      .filter({ hasText: en ? 'Direct transfers' : '浏览器直传' })
      .waitFor()
    console.log('Passed', width, colorScheme, en ? 'EN' : 'ZH')
    await ctx.close()
  }
  if (review) {
    const tasks = [false, true].flatMap((en) => entries.map(([id]) => ({ id, en })))
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        const ctx = await b.newContext()
        const p = await ctx.newPage()
        observe(p)
        while (tasks.length) {
          const { id, en } = tasks.shift()
          await p.goto(new URL(pathFor(id, en).slice(1), url).href)
          for (const [width, height, colorScheme] of [
            [1366, 930, 'light'],
            [390, 844, 'dark'],
          ]) {
            await p.setViewportSize({ width, height })
            await p.emulateMedia({ colorScheme })
            await verify(p)
            await p.waitForTimeout(300)
            await p.screenshot({
              path: out + '/' + (en ? 'en' : 'zh') + '-' + id + '-' + width + '.png',
              fullPage: true,
              animations: 'disabled',
            })
            await axe(p)
          }
        }
        await ctx.close()
      }),
    )
  }
  console.log([...issues])
  assert.equal(issues.size, 0)
} finally {
  await b.close()
}
