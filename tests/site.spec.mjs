import { test, expect } from '@playwright/test'
import fs from 'node:fs'
import data from '../src/generated/data.json' with { type: 'json' }
const { s, m } = { ...data, s: data.site }
fs.mkdirSync('reports', { recursive: true })
const errors = []
test.beforeEach(({ page, baseURL }) => {
  errors.length = 0
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('request', (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL).origin) errors.push(r.url())
  })
  page.on('console', (msg) => {
    if (['warning', 'error'].includes(msg.type()))
      errors.push(msg.text().slice(0, 100))
  })
})
test.afterEach(() => expect(errors).toEqual([]))
const snap = (el, name) =>
  el.screenshot({ path: 'reports/' + name + '.png', animations: 'disabled' })
async function full(p, name) {
  await p.evaluate(async () => {
    await Promise.all(
      [...document.images]
        .filter((i) => i.offsetWidth)
        .map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
    )
    scrollTo(0, 0)
  })
  await p.screenshot({
    path: 'reports/' + name + '.png',
    fullPage: true,
    animations: 'disabled',
  })
}
async function fit(p) {
  await expect(p.locator('h1')).toHaveCount(1)
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(0)
}
test('layout and route history', async ({ page: p }) => {
  await p.goto('/')
  await expect(p.locator('.hero canvas')).toBeVisible()
  await p.keyboard.press('Tab')
  await expect(p.locator('.skip')).toBeFocused()
  await p.keyboard.press('Enter')
  await expect(p.locator('main')).toBeFocused()
  for (const width of [320, 375, 640, 720, 768, 1024, 1151, 1440]) {
    await p.setViewportSize({ width, height: width < 640 ? 812 : 900 })
    await fit(p)
    await full(p, 'home-' + width)
  }
  await p.locator('header nav a').first().click()
  await expect(p.locator('#work')).toBeFocused()
  for (const key of ['match', 'xbuilder', 'research']) {
    const meta = data[key]
    if (key === 'research') await p.goto(meta.route)
    else await p.locator('a[href="' + meta.route + '"]:visible').click()
    await expect(p.locator('.toc')).toBeVisible()
    await full(p, key + '-detail')
    for (const a of await p.locator('.toc a').all()) {
      const id = new URL(await a.getAttribute('href'), p.url()).hash
      await a.click()
      await expect(p.locator(id)).toBeFocused()
      await p.reload()
      await expect(p.locator(id)).toBeFocused()
    }
    for (const width of [320, 375, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 812 })
      await fit(p)
      if (width === 375) await full(p, key + '-mobile')
    }
    await p.locator('article a').last().click()
    await expect(p.locator(meta.returnTo.slice(1))).toBeFocused()
    await p.goBack()
    await expect(p.locator('article')).toBeVisible()
    await p.goForward()
    await expect(p.locator('#work')).toBeAttached()
  }
  await p.goto('/projects/old')
  await expect(p.locator('h1')).toHaveText(s.notFoundTitle)
  await p.locator('article a').click()
  await fit(p)
})
test('Match', async ({ page: p }) => {
  await p.goto('/#work')
  const show = p.locator('.match-showcase')
  await expect(show.locator('.device-wrap')).toHaveCount(2)
  await expect(show.locator('.agent')).toContainText(m.showcase.question)
  await expect(show.locator('.recommend')).toContainText(m.showcase.reason)
  await expect(show.locator('.public-label')).toHaveCount(0)
  await expect(p.locator('.match .action')).toHaveAttribute(
    'href',
    data.match.route,
  )
  for (const width of [1440, 1024, 375, 320]) {
    await p.setViewportSize({ width, height: 900 })
    await show.scrollIntoViewIfNeeded()
    await show
      .locator('img')
      .evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())))
    expect(
      await show
        .locator('.screen,.chat,.reason')
        .evaluateAll((nodes) =>
          nodes.every(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1,
          ),
        ),
    ).toBe(true)
    await fit(p)
    await snap(show, 'work6-' + width)
  }
})
test('editor', async ({ page: p }) => {
  await p.goto('/')
  const demo = p.locator('.workForest')
  await demo.scrollIntoViewIfNeeded()
  await expect(demo.locator('#apply')).toBeVisible()
  await demo.locator('#apply').click()
  await expect(demo.locator('[data-sprite="1"]')).toHaveText('Fox')
  await demo.locator('#apply').click()
  await expect(demo.locator('#editorbody')).toContainText('jump')
  await demo.locator('#run').click()
  await expect(demo.locator('[data-step="2"]')).toHaveClass(/active/)
  await demo.locator('[data-tab="Animations"]').click()
  await demo.locator('button[data-pose="jump"]').click()
  await demo.locator('[data-bg="2"]').click()
  await demo.locator('#replay').click()
  await expect(demo.locator('[data-step="0"]')).toHaveClass(/active/)
  await demo.locator('#pause').click()
  await expect(demo.locator('#pause')).toContainText('暂停')
  await demo.locator('#pause').click()
  await demo.locator('#askText').fill('如何跳跃')
  await demo.locator('#askText').press('Enter')
  await expect(demo.locator('[data-step="1"]')).toHaveClass(/active/)
  await p.locator('.xbuilder .action').first().click()
  await expect(p.locator('.lab .demo')).toHaveCount(4)
})
test('paper and profile', async ({ page: p }) => {
  await p.goto('/#research')
  await expect(p.locator('.study a')).toHaveCount(1)
  await snap(p.locator('.study'), 'paper')
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.locator('.paper-front').hover()
  await p.waitForTimeout(800)
  await p.locator('.paper-front').click()
  const viewer = p.locator('.paper-view')
  await expect(viewer).toBeVisible()
  for (const n of [1, 2, 9]) {
    await expect(viewer).toContainText('第 ' + n + ' 页')
    if (n !== 9) await p.keyboard.press('ArrowRight')
  }
  await p.keyboard.press('Escape')
  await expect(p.locator('.paper-front')).toBeFocused()
  await expect(p.locator('.doi')).toHaveAttribute('href', data.research.doi)
  await snap(p.locator('.about'), 'about')
  await expect(p.locator('[download]')).toHaveCount(
    fs.existsSync('about.local.json') ? 1 : 0,
  )
})
test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 } })
  test('dialog', async ({ page: p }) => {
    await p.goto('/')
    const demo = p.locator('.workForest')
    await demo.scrollIntoViewIfNeeded()
    await demo.locator('#apply').tap()
    await demo.locator('#run').tap()
    await expect(demo.locator('[data-step="2"]')).toHaveClass(/active/)
    await demo.locator('#replay').tap()
    await fit(p)
    await p.locator('.paper-zoom').tap()
    await p.locator('.paper-view footer button').last().tap()
    await expect(p.locator('.paper-view')).toContainText('第 2 页')
    await p.locator('.paper-view button').first().tap()
  })
})
