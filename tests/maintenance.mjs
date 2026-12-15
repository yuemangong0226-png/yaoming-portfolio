import fs from 'node:fs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await b.newPage()
page.on('pageerror', console.error)
const base = 'http://127.0.0.1:5273'
try {
  for (const [file, route, from, to, selector, expected] of [
    ['match', '/work/match', '业务背景', '业务情境', 'h3', '业务情境'],
    [
      'demos/match',
      '/',
      '周末通常喜欢怎么度过？',
      '周末喜欢怎么过？',
      '.agent .chat',
      '周末喜欢怎么过？',
    ],
    [
      'assets',
      '/work/match',
      '一句话如何成为可用的用户事实',
      '一句话与事实',
      'figcaption',
      '一句话与事实',
    ],
    [
      'match',
      '/work/match',
      'asset:match-interview',
      'asset:match-recommend',
      'figcaption',
      '单向推荐仍保留',
    ],
    [
      'research-interaction',
      '/',
      '重要依据',
      '示例依据',
      '.model p',
      '示例依据',
    ],
  ]) {
    const path = 'content/' + file + '.md',
      raw = fs.readFileSync(path, 'utf8')
    await page.goto(base + route, { waitUntil: 'networkidle' })
    const locator = page.locator(selector).filter({ hasText: expected })
    const count = await locator.count()
    const changed = raw.replace(from, to)
    try {
      fs.writeFileSync(path, changed)
      await locator.nth(count).waitFor({ timeout: 6000 })
      console.log('Updated', file, selector)
    } finally {
      assert.equal(fs.readFileSync(path, 'utf8'), changed)
      fs.writeFileSync(path, raw)
      await page.waitForTimeout(600)
    }
  }
} finally {
  await b.close()
}
