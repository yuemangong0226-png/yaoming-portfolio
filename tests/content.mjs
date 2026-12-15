import assert from 'node:assert/strict'
import fs from 'node:fs'
import { compile } from '../scripts/compile.mjs'
import { digest } from '../scripts/gate.mjs'
for (const [key, from, to] of [
  ['match', '业务背景', '<b>bad</b>'],
  ['match', '#matching', '#overview'],
  ['match', 'scope:', 'extra:'],
  ['match', 'role:', 'role: abc\nrole:'],
  ['match', 'match-interview', 'unknown'],
  ['xbuilder', '{#overview}', '{#overview}\n\n[link](javascript:bad)'],
  ['demos/xbuilder', '"seconds":1', '"seconds":4'],
  ['demos/match', '"walk"', '"photo"'],
  ['research-interaction', '0.601', '0.611'],
  ['assets', 'kind:', 'other:'],
]) {
  const orig = fs.readFileSync('content/' + key + '.md', 'utf8')
  assert.throws(
    () => compile(false, { [key]: orig.replace(from, to) }),
    key + from,
  )
}
const before = digest()
const probe = 'tests/' + crypto.randomUUID() + '.txt'
try {
  fs.writeFileSync(probe, 'test')
  assert.notEqual(before, digest())
} finally {
  fs.unlinkSync(probe)
}
assert.equal(before, digest())
console.log('10 invalid documents rejected, digest change and restoration OK')
