import { test, expect } from '@playwright/test'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import data from '../src/generated/data.json' with { type: 'json' }
const a = data.about
const profile = fs.existsSync('about.local.json')
  ? JSON.parse(fs.readFileSync('about.local.json'))
  : null
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
test.beforeEach(async ({ page }) => {
  await page.goto('/#about')
  await expect(page.locator('#about')).toBeFocused()
  await expect(page.locator('.experience-trigger')).toHaveCount(4)
})
test('four independent entries, keyboard, detail links and return', async ({
  page: p,
}) => {
  const rows = p.locator('.experience-trigger')
  const panels = p.locator('.experience-panel')
  const positions = async () =>
    rows.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))
  const before = await positions()
  for (let i = 0; i < 4; i++) {
    const row = rows.nth(i),
      panel = panels.nth(i)
    await expect(row).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toBeHidden()
    await row.focus()
    await p.keyboard.press(i % 2 ? 'Enter' : 'Space')
    await expect(panel).toBeVisible()
    await expect(row).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toContainText(a.entries[i].description)
    expect(await panel.evaluate((e) => e.inert)).toBe(false)
    expect(await positions()).toEqual(before)
  }
  await expect(p.locator('.experience-panel:visible')).toHaveCount(4)
  await p.locator('.about').screenshot({ path: 'reports/about-expanded.png' })
  for (let i = 0; i < 3; i++) {
    const link = panels.nth(i).locator('a')
    const [tab] = await Promise.all([p.waitForEvent('popup'), link.click()])
    await tab.waitForSelector('article .toc')
    expect(new URL(tab.url()).pathname).toBe(a.entries[i].route)
    expect(await tab.evaluate(() => window.opener === null)).toBe(true)
    await tab.close()
  }
  await expect(panels.nth(3).locator('a')).toHaveCount(0)
  for (const row of await rows.all()) await row.click()
  await expect(p.locator('.experience-panel:visible')).toHaveCount(0)
  await p.locator('.foot a').click()
  await expect(p.locator('.primary')).toBeInViewport()
})
test('copy feedback, reset, legacy and unavailable paths', async ({
  page: p,
}) => {
  test.skip(!profile, 'Local profile is not installed')
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (v) => {
          window.lastWrite = v
        },
      },
    })
  })
  const buttons = p.locator('.contact button')
  const status = p.locator('.contact-status')
  for (const [i, field] of ['email', 'wechat'].entries()) {
    await buttons.nth(i).click()
    expect(
      await p.evaluate((v) => window.lastWrite === v, profile[field]),
    ).toBe(true)
    await expect(buttons.nth(i)).toHaveText(a.copied)
    expect(
      (await status.textContent()) === a.success + ' ' + profile[field],
    ).toBe(true)
  }
  await expect(buttons.first()).toHaveText(a.copy)
  await expect(buttons.last()).toHaveText(a.copy)
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
    document.execCommand = (name) =>
      name === 'copy' &&
      document.activeElement.value ===
        document.querySelector('.contact-value').textContent
  })
  await buttons.first().click()
  await expect(buttons.first()).toHaveText(a.copied)
  await expect(buttons.first()).toBeFocused()
  await p.evaluate(() => {
    document.execCommand = () => false
  })
  await buttons.last().click()
  await expect(status).toHaveText(a.failure)
  await expect(p.locator('textarea')).toHaveCount(0)
})
test('real portrait and exact original PDF, no unrequested download', async ({
  page: p,
}) => {
  test.skip(!profile, 'Local profile is not installed')
  const photo = p.locator('.film-image img')
  await photo.scrollIntoViewIfNeeded()
  await photo.evaluate((img) => img.decode())
  expect(
    await photo.evaluate((i) => [i.naturalWidth, i.naturalHeight]),
  ).toEqual([720, 1008])
  const image = await p.request.get(await photo.getAttribute('src'))
  expect(sha(await image.body())).toBe(profile.photoHash)
  expect(
    await p.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some((r) => r.name.endsWith('.pdf')),
    ),
  ).toBe(false)
  const [download] = await Promise.all([
    p.waitForEvent('download'),
    p.locator('#resume-download').click(),
  ])
  expect(download.suggestedFilename()).toBe('Yaoming-Gong-Resume.pdf')
  expect(sha(fs.readFileSync(await download.path()))).toBe(profile.resumeHash)
  await download.delete()
  const denied = await p.request.get('/_profile/info.json', {
    headers: { Origin: 'https://example.org' },
  })
  expect(denied.status()).toBe(404)
})
test.describe('mobile and motion', () => {
  test.use({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  test('touch expansion and reversal', async ({ page: p }) => {
    const el = p.locator('.experience-trigger').first()
    const panel = p.locator('.experience-panel').first()
    await el.tap()
    await expect(panel).toHaveCSS('transition-duration', '0.32s, 0.2s, 0s')
    await p.waitForTimeout(80)
    await el.tap()
    await expect(panel).toBeHidden()
    await el.tap()
    await p.waitForTimeout(400)
    await expect(panel).toBeVisible()
    await p.locator('.experience-trigger').nth(2).tap()
    await p.waitForTimeout(400)
    await p.locator('.about').screenshot({ path: 'reports/about-touch.png' })
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBe(0)
  })
})
