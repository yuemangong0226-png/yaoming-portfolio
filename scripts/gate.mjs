import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { compile } from './compile.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const ignore =
  /^(node_modules|reports|dist|test-results|\.git|Yaoming-Portfolio-V5\.3-Fresh|src\/generated|approval\.local\.json)(\/|$)/
function walk(dir = '') {
  return fs.readdirSync(dir || '.', { withFileTypes: true }).flatMap((d) => {
    const f = dir + d.name
    if (ignore.test(f)) return []
    assert(!d.isSymbolicLink(), f)
    return d.isDirectory() ? walk(f + '/') : [f]
  })
}
const risk =
  /-----BEGIN [A-Z ]*PRIVATE KEY|(?:sk|ghp)[-_][a-zA-Z0-9]{25}|https?:\/\/(?:10\.|192\.168\.|[^/]*\.internal\b)|yuque\.com\/[^/]+\/|\b1[3-9]\d{9}\b/
export function digest() {
  compile()
  const hash = createHash('sha256')
  for (const f of walk().sort()) {
    const b = fs.readFileSync(f)
    assert(!f.endsWith('.pdf') || f === 'public/resume.pdf', f)
    assert(
      !/\.(zip|docx?|psd|fig|env|map|pem)$/i.test(f) &&
        !risk.test(b.toString()),
      f,
    )
    hash.update(JSON.stringify([f, b.length])).update(b)
  }
  return hash.digest('hex')
}
if (process.argv[1]?.endsWith('gate.mjs')) {
  const sha256 = digest()
  console.log(sha256)
  for (const f of fs.existsSync('dist') ? walk('dist/') : []) {
    assert(
      !/\.map$/.test(f) &&
        !/placeholder<\/title>|assets\/placeholders|video-agent|hero-film|demo-stage\.svg|Beyond Work/.test(
          fs.readFileSync(f, 'utf8'),
        ) &&
        !risk.test(fs.readFileSync(f, 'utf8')),
      f,
    )
  }
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
  assert(!risk.test(git('diff', '--cached') + git('log', '--all', '-p')))
  if (process.argv[2] === 'release') {
    assert(fs.existsSync('approval.local.json'), 'Missing manual approval')
    const a = JSON.parse(fs.readFileSync('approval.local.json'))
    assert(
      a.sha256 === sha256 &&
        /^\d{4}-\d\d-\d\d$/.test(a.date) &&
        Number.isFinite(Date.parse(a.date)),
    )
    for (const k of [
      'public',
      'contributions',
      'enterprise',
      'privacy',
      'art',
      'matchUI',
      'xbuilderUI',
      'visualReview',
    ])
      assert(a.scope[k] === true, k)
  }
}
