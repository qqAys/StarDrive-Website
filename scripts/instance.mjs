import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
export const token = () => randomBytes(32).toString('hex')
const access = token().slice(0, 30) + '!Az1'
export const delay = (ms) => new Promise((done) => setTimeout(done, ms))
export async function setup(p, url, credential) {
  const email = 'studio@example.com',
    password = access
  await p.goto(url + '/login/')
  await p.locator('[name=setup_token]').waitFor()
  for (const [key, value] of Object.entries({
    setup_token: credential,
    email,
    password,
    confirmation: password,
  }))
    await p.locator('[name=' + key + ']').fill(value)
  await p.locator('button[type=submit]').click()
  await loginAgain(p)
}
export async function loginAgain(p) {
  const email = 'studio@example.com',
    password = access
  await p.locator('[autocomplete=username]').fill(email)
  await p.locator('input[type=password]').fill(password)
  await p.locator('input[type=password]').press('Enter')
  await p.waitForURL('**/home/**')
  await p.locator('.sd-title').waitFor()
}
export async function roundtrip(p) {
  const button = (name) => p.getByRole('button', { name, exact: true })
  await button('Upload').click()
  const buffer = Buffer.from('Studio / Field notes\n')
  await p
    .locator('.sd-upload input[type=file]')
    .first()
    .setInputFiles({ name: 'Field.txt', buffer, mimeType: 'text/plain' })
  await button('Start upload').click()
  await p.locator('.sd-upload').getByText(/Saved/).first().waitFor()
  await p.reload()
  const row = p.locator('tbody tr').filter({ hasText: 'Field.txt' })
  await row.locator('.sd-more').click()
  const download = p.waitForEvent('download')
  await p.locator('.sd-command-list').getByText('Download', { exact: true }).click()
  await button('Confirm').click()
  assert.deepEqual(await readFile(await (await download).path()), buffer)
  console.log('Browser setup, login and byte comparison passed')
}
