import { test, expect } from '@playwright/test'

test.describe('hero motion', () => {
  test.use({ reducedMotion: 'no-preference' })
  test('pointer, hover, scroll and links', async ({ page: p }) => {
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('/')
    const face = p.locator('.avatar canvas')
    await expect(face).toBeVisible()
    await p.waitForTimeout(1250)
    const snap = (name) =>
      p.screenshot({ path: 'reports/hero-' + name + '.png' })
    const gaze = () => face.evaluate((c) => c.toDataURL())
    const rest = await gaze()
    await snap('desktop')
    await p.mouse.move(1360, 130)
    await p.waitForTimeout(500)
    expect(await gaze()).not.toBe(rest)
    await snap('gaze')
    await p.mouse.move(3, 3)
    await expect.poll(async () => (await gaze()) === rest).toBe(true)
    await p.locator('.primary').hover()
    await p.waitForTimeout(350)
    await expect(p.locator('.primary')).toHaveCSS(
      'transform',
      'matrix(1, 0, 0, 1, 0, -2)',
    )
    await expect(p.locator('.primary span')).toHaveCSS(
      'transform',
      'matrix(1, 0, 0, 1, 0, 3)',
    )
    await snap('hover')
    await p.locator('.secondary').hover()
    await expect(p.locator('.secondary')).toHaveCSS('opacity', '0.55')
    await p.locator('.scroll-hint').hover()
    await expect(p.locator('.scroll-hint')).toHaveCSS(
      'transform',
      'matrix(1, 0, 0, 1, 0, 4)',
    )
    await p.mouse.move(0, 0)
    await p.evaluate(() => scrollTo(0, 180))
    await p.waitForTimeout(400)
    const opacity = await p
      .locator('.heroText')
      .evaluate((e) => +getComputedStyle(e).opacity)
    expect(opacity).toBeLessThan(0.8)
    expect(opacity).toBeGreaterThan(0.2)
    await snap('transition')
    await p.evaluate(() => scrollTo(0, 320))
    await p.waitForTimeout(200)
    await snap('work')
    await p.evaluate(() => scrollTo(0, 0))
    for (const [sel, target] of [
      ['.primary', '#work'],
      ['.secondary', '#about'],
      ['.scroll-hint', '#work'],
    ]) {
      await p.locator(sel).click()
      await expect(p.locator(target)).toBeFocused()
      await expect(p.locator(target)).toBeInViewport()
      await p.waitForTimeout(800)
      await p.goBack()
      await expect(p.locator('.primary')).toBeInViewport()
    }
    expect(errors).toEqual([])
  })
})
test('reduced motion and responsive layout', async ({ page: p }) => {
  await p.goto('/')
  const face = p.locator('.avatar canvas')
  await expect(face).toBeVisible()
  const rest = await face.evaluate((c) => c.toDataURL())
  await p.mouse.move(1250, 440)
  await p.waitForTimeout(180)
  expect(await face.evaluate((c) => c.toDataURL())).toBe(rest)
  await p.evaluate(() => scrollTo(0, 170))
  await expect(p.locator('.heroText')).toHaveCSS('opacity', '1')
  await p.evaluate(() => scrollTo(0, 0))
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [430, 740],
    [640, 760],
    [760, 630],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(100)
    const metrics = await p.evaluate(() => {
      const r = (sel) => document.querySelector(sel).getBoundingClientRect(),
        buttons = r('.secondary'),
        avatar = r('.avatar'),
        head = r('header'),
        copy = r('.heroText'),
        hero = r('.hero')
      return [
        document.documentElement.scrollWidth <= innerWidth,
        buttons.right < hero.right,
        buttons.right < avatar.left ||
          buttons.bottom < avatar.top + avatar.height * 0.06,
        head.bottom <= copy.top,
      ]
    })
    expect(metrics, width + 'x' + height).toEqual([true, true, true, true])
  }
})
