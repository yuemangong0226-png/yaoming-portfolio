import { test, expect } from '@playwright/test'
import fs from 'node:fs'
for (const width of [1440, 375, 320]) {
  test('Match V13 ' + width, async ({ page: p }) => {
    test.skip(!fs.existsSync('match.local.json'))
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.setViewportSize({ width, height: 900 })
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.goto('/work/match')
    await expect(p.locator('.matchFrame')).toHaveCount(4)
    for (const i of [0, 1, 2, 3]) {
      const el = p.locator('.frame' + i)
      await el.evaluate((e) => e.scrollIntoView({ block: 'center' }))
      const f = el.contentFrame()
      await expect(f.locator('body')).toBeVisible()
      if (!i) {
        await expect(f.locator('.hero-unit img')).toHaveCount(3)
        await f
          .locator('img')
          .evaluateAll((images) => Promise.all(images.map((im) => im.decode())))
      } else {
        const pause = f.locator(['', '#a-auto-pause', '#mx-pause', '#pause'][i])
        const replay = f.locator(
          ['', '#a-auto-replay', '#mx-replay', '#replay'][i],
        )
        if (width === 1440) {
          const bar = f.locator(
            ['', '#a-auto-progress', '#mx-fill', '#progress'][i],
          )
          const start = await bar.getAttribute('style')
          await expect.poll(() => bar.getAttribute('style')).not.toEqual(start)
        }
        await pause.click()
        await expect(pause).not.toHaveText('暂停')
        await replay.click()
        await expect(pause).toHaveText('暂停')
        if (i === 1 && width < 500) {
          await f.locator('summary').click()
          await expect(f.locator('#a-fact')).toBeVisible()
          await f.locator('summary').click()
        }
        if (i === 1) {
          const screen = f.locator('#agent')
          await screen.evaluate(() => window.agentDemoSeek(5))
          await p.waitForTimeout(450)
          await expect(screen.locator('.person-row')).toHaveCount(3)
          expect(
            await screen.evaluate((el) => {
              const view = el.querySelector('.body').getBoundingClientRect()
              return [...el.querySelectorAll('.person-row')].every((row) => {
                const r = row.getBoundingClientRect()
                return r.top >= view.top - 1 && r.bottom <= view.bottom + 1
              })
            }),
          ).toBe(true)
        }
        await f.locator('body').evaluate((b, i) => {
          if (i === 1) window.agentDemoSeek(99)
          if (i === 2) window.matchDemoSeek(5)
          if (i === 3) window.demoSeek(26)
        }, i)
        if (i === 1) {
          const bounds = await f.locator('#agent').evaluate((el) => {
            const body = el.querySelector('.body')
            return [
              el.clientWidth,
              el.clientHeight,
              body.scrollHeight - body.clientHeight,
            ]
          })
          expect(bounds).toEqual([328, 738, 0])
        }
        if (i === 2)
          await expect(f.locator('#mx-result-title')).toHaveText('D → B → C')
        await p.waitForTimeout(550)
      }
      const dimensions = await f
        .locator('body')
        .evaluate((b) => [
          b.scrollWidth - innerWidth,
          b.scrollHeight - innerHeight,
        ])
      expect(Math.max(...dimensions)).toBeLessThanOrEqual(1)
      if (width === 1440 || width === 375) {
        await el.evaluate((e) =>
          window.scrollBy(0, e.getBoundingClientRect().top - 126),
        )
        await p.waitForTimeout(130)
        await el.screenshot({
          path: 'reports/match-v13-' + width + '-' + i + '.png',
        })
      }
    }
    expect(errors).toEqual([])
  })
}
