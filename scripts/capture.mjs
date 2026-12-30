import { chromium } from 'playwright'
import sharp from 'sharp'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, readdirSync, mkdirSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { setup, loginAgain, roundtrip, delay, token } from './instance.mjs'
import { print } from './demo.mjs'
import { revision } from '../upstream.mjs'

const cwd = mkdtempSync(join(tmpdir(), 'sd-preview-'))
const docker = process.argv.includes('--docker')
const port = docker ? 8080 : 18087
const url = 'http://127.0.0.1:' + port
const credential = token()
const env = { ...process.env }
for (const name of Object.keys(env))
  if (/^(STAR?DIVE_|STARDRIVE_|NICEGUI_|APP_SECRET|UV_PROJECT_ENVIRONMENT)/.test(name))
    delete env[name]
Object.assign(env, {
  STARDRIVE_APP_SECRET: token(),
  STARDRIVE_APP_SETUP_TOKEN: credential,
  STARDRIVE_APP_HOST: '127.0.0.1',
  STARDRIVE_APP_PORT: String(port),
})
const run = (file, ...args) => execFileSync(file, args, { cwd, env, stdio: 'inherit' })
const compose = (...args) => run('docker', 'compose', '-f', 'docker-compose.build.yml', ...args)
const browser = await chromium.launch()
let server
try {
  const archive = execFileSync(
    'git',
    ['-C', process.env.STARDRIVE_SRC || '../StarDrive', 'archive', revision],
    { maxBuffer: 100 * 1024 * 1024 },
  )
  execFileSync('tar', ['xf', '-'], { cwd, input: archive })
  if (docker) compose('up', '-d', '--build')
  else {
    run('uv', 'sync', '--locked', '--quiet')
    run('uv', 'run', '--locked', 'pybabel', 'compile', '-d', 'app/locales')
    server = spawn('.venv/bin/python', ['-m', 'app.main'], { cwd, env, stdio: 'ignore' })
  }
  for (let i = 0; i < 100; i++) {
    if (server?.exitCode != null || i === 99) throw Error('Instance did not start')
    if (
      await fetch(url + '/api/healthz')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break
    await delay(250)
  }
  for (const lang of docker ? ['en'] : ['zh', 'en']) {
    const zh = lang === 'zh'
    const t = (cn, en) => (zh ? cn : en)
    const p = await browser.newPage({
      locale: t('zh-CN', 'en-US'),
      viewport: { width: 1140, height: 772 },
      deviceScaleFactor: 2,
    })
    p.setDefaultTimeout(9000)
    const click = (cn, en) => p.getByRole('button', { name: t(cn, en), exact: true }).click()
    const label = (cn, en) => p.getByLabel(t(cn, en), { exact: true })
    if (zh || docker) await setup(p, url, credential)
    else {
      await p.goto(url + '/login/')
      await loginAgain(p)
    }
    if (docker) {
      await roundtrip(p)
      break
    }
    await p.goto(url + '/console/')
    await label('服务 URL', 'Service URL').fill(url)
    await p.keyboard.press('Tab')
    await delay(450)
    const users = join(cwd, 'app_data/storage/users')
    const root = join(users, readdirSync(users)[0])
    const folder = t('插画作品', 'Illustrations')
    for (const f of t(
      ['插画作品', '品牌手册', '工作文档', '摄影素材', '项目归档', '设计参考'],
      ['Illustrations', 'Brand book', 'Documents', 'Photography', 'Projects', 'References'],
    ))
      mkdirSync(join(root, f))
    const files = t(
      ['落日', '海岸', '山脊', '松林', '暮色', '雪峰', '峡谷', '月影'],
      ['Sunset', 'Coast', 'Ridge', 'Forest', 'Dusk', 'Summit', 'Canyon', 'Moonrise'],
    )
    const prints = []
    for (const [i, name] of files.entries()) {
      const path = join(root, folder, '0' + (i + 1) + '  ' + name + '.png')
      const buffer = await print(i)
      prints.push({ buffer, name: name + '.png', mimeType: 'image/png' })
      writeFileSync(path, buffer)
      utimesSync(path, new Date(), new Date(Date.UTC(2026, 9, 18 - i, 3, 10 + i * 6)))
    }
    async function snap(scene) {
      await p.mouse.move(0, 0)
      for (const colorScheme of ['light', 'dark']) {
        await p.emulateMedia({ colorScheme })
        await delay(480)
        await p.evaluate(() => document.fonts.ready)
        if (['files', 'mobile'].includes(scene)) {
          await click('列表视图', 'List view')
          await click('网格视图', 'Grid view')
          await p.waitForFunction(
            (n) =>
              Array.from(document.querySelectorAll('.sd-thumb')).filter((el) => el.naturalWidth)
                .length >= n,
            scene === 'files' ? 8 : 4,
          )
          await p.mouse.move(0, 0)
          await delay(650)
        }
        const path = 'site/public/shots/' + [lang, scene, colorScheme].join('-') + '.webp'
        await sharp(await p.screenshot({ animations: 'disabled' }))
          .webp({ quality: 91, smartSubsample: true })
          .toFile(path)
        if (scene === 'files' && colorScheme === 'light')
          await sharp(path)
            .resize({ width: 1200, height: 630, position: 'top' })
            .png()
            .toFile('site/public/og-' + lang + '.png')
        console.log(path)
      }
    }
    await p.goto(url + '/home/')
    await p.locator('tbody').getByText(folder, { exact: true }).click()
    await click('统计用量', 'Calculate usage')
    await delay(500)
    await click('网格视图', 'Grid view')
    await p.locator('.sd-thumb[src]').nth(7).waitFor()
    await snap('files')
    await p.setViewportSize({ width: 390, height: 752 })
    await snap('mobile')
    await p.setViewportSize({ width: 1140, height: 772 })
    const first = p.locator('tbody .sd-entry').first()
    await first.dblclick()
    await p.locator('.sd-preview-name').waitFor()
    await snap('preview')
    await p.keyboard.press('Escape')
    await p.locator('.sd-preview-name').waitFor({ state: 'hidden' })
    await click('列表视图', 'List view')
    await p.locator('tbody .sd-more').first().click()
    await p
      .locator('.sd-command-list')
      .getByText(t('创建分享链接', 'Create share link'), { exact: true })
      .click()
    await click('按天数', 'Days')
    await snap('share')
    await p.keyboard.press('Escape')
    await p.goto(url + '/home/')
    await click('上传', 'Upload')
    await p.locator('.sd-upload input[type=file]').first().setInputFiles(prints.slice(2, 6))
    await snap('upload')
    await p.goto(url + '/console/')
    await click('存储后端', 'Storage backend')
    await click('新建配置', 'New profile')
    await label('配置名称', 'Profile name').fill(t('工作室归档', 'Studio archive'))
    await label('后端类型', 'Backend type').click()
    await p.getByRole('option', { name: t('S3 兼容存储', 'S3 compatible'), exact: true }).click()
    await p.keyboard.press('Tab')
    await snap('storage')
    await p.close()
    for (const name of readdirSync(root)) rmSync(join(root, name), { recursive: true })
  }
} finally {
  await browser.close()
  if (server?.exitCode === null) {
    server.kill()
    await once(server, 'exit')
  }
  if (docker) compose('down', '--rmi', 'local')
  rmSync(cwd, { recursive: true, force: true })
}
