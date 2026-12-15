import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.route('**/_profile/match.json', (route) =>
    route.fulfill({ json: [] }),
  )
})
for (const page of ['match']) {
  test(page + ' comparison and six examples', async ({ page: p }) => {
    await p.goto('/work/' + page)
    const range = p.getByRole('slider')
    await expect(range).toHaveValue('50')
    await p.screenshot({ path: 'reports/fallback-' + page + '-intro.png' })
    const r = await range.boundingBox()
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2)
    await p.mouse.down()
    await p.mouse.move(r.x + r.width * 0.8, r.y + r.height / 2, { steps: 6 })
    await p.mouse.up()
    expect(Number(await range.inputValue())).toBeGreaterThan(74)
    for (const [key, val] of [
      ['Home', '0'],
      ['End', '100'],
      ['ArrowLeft', '99'],
    ]) {
      await range.press(key)
      await expect(range).toHaveValue(val)
      if (key !== 'ArrowLeft')
        await p
          .locator('.comparison')
          .screenshot({ path: 'reports/fallback-' + page + '-' + key + '.png' })
    }
    const list = p.locator('.caseRow')
    await expect(list).toHaveCount(3)
    for (const [i, row] of (await list.all()).entries()) {
      const options = row.locator('.switches button')
      const states = new Set()
      for (const btn of await options.all()) {
        await btn.click()
        await expect(btn).toHaveAttribute('aria-pressed', 'true')
        states.add(await row.locator('.example').innerText())
      }
      expect(states.size).toBe(await options.count())
      await row
        .locator('figure')
        .screenshot({
          path: 'reports/fallback-' + page + '-case' + (i + 1) + '.png',
        })
    }
    await p.locator('.quick a').first().click()
    await expect(p.locator('#case-top')).toBeFocused()
    await p.locator('.quick a').last().click()
    await expect(p.locator('#work')).toBeFocused()
  })
}
test.describe('compact comparison', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } })
  test('touch comparison and mobile examples', async ({ page: p }) => {
    for (const key of ['match']) {
      await p.goto('/work/' + key)
      const slider = p.getByRole('slider')
      await slider.tap({ position: { x: 70, y: 50 } })
      expect(Number(await slider.inputValue())).toBeLessThan(30)
      for (const example of await p.locator('.caseRow').all()) {
        const last = example.locator('.switches button').last()
        await last.tap()
        await expect(last).toHaveAttribute('aria-pressed', 'true')
      }
    }
  })
})
