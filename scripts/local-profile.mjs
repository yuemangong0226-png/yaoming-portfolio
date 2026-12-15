import { addMatch } from './local-match.mjs'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

// Local preview only. The config and original files are never imported by Vite.
export function profileServer(server) {
  const config = 'about.local.json'
  const profile = fs.existsSync(config)
    ? JSON.parse(fs.readFileSync(config, 'utf8'))
    : null
  const files = new Map()
  // Refresh the external demo on the next page load, without restarting Vite.
  let matchVersion
  function refreshMatch() {
    const config = 'match.local.json'
    if (!fs.existsSync(config)) return
    const raw = fs.readFileSync(config, 'utf8')
    const { file } = JSON.parse(raw)
    const stat = fs.statSync(file, { throwIfNoEntry: false })
    const version = raw + ':' + stat?.mtimeMs + ':' + stat?.size
    if (version === matchVersion) return
    const next = new Map()
    addMatch(next)
    for (const key of files.keys())
      if (key.startsWith('match-')) files.delete(key)
    for (const [key, value] of next) files.set(key, value)
    matchVersion = version
  }

  files.set('match.json', {
    mime: 'application/json',
    bytes: Buffer.from('[]'),
  })
  refreshMatch()
  if (profile) {
    assert(/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(profile.email))
    assert(/^[\w-]{1,64}$/.test(profile.wechat))
    for (const [key, path, mime] of [
      ['photo', 'photo.webp', 'image/webp'],
      ['resume', 'Yaoming-Gong-Resume.pdf', 'application/pdf'],
    ]) {
      const bytes = fs.readFileSync(profile[key])
      assert.equal(
        createHash('sha256').update(bytes).digest('hex'),
        profile[key + 'Hash'],
        key,
      )
      assert(
        key === 'photo'
          ? bytes.toString('ascii', 8, 12) === 'WEBP'
          : bytes.toString('ascii', 0, 5) === '%PDF-',
      )
      files.set(path, { mime, bytes })
    }
  }
  files.set('info.json', {
    mime: 'application/json; charset=utf-8',
    bytes: Buffer.from(
      JSON.stringify(
        profile ? { email: profile.email, wechat: profile.wechat } : null,
      ),
    ),
  })
  server.middlewares.use('/_profile', (req, res) => {
    if (req.url === '/match.json') refreshMatch()
    const file = files.get(req.url.slice(1))
    const host = req.headers.host
    if (
      !file ||
      !['GET', 'HEAD'].includes(req.method) ||
      !['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(
        req.socket.remoteAddress,
      ) ||
      !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      (req.headers.origin && req.headers.origin !== 'http://' + host) ||
      !['same-origin', 'none', undefined].includes(
        req.headers['sec-fetch-site'],
      )
    ) {
      res.statusCode = 404
      res.end()
      return
    }
    if (file.mime.startsWith('text/html'))
      res.setHeader(
        'Content-Security-Policy',
        "sandbox allow-scripts; default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
      )
    res.setHeader('Content-Type', file.mime)
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (file.mime === 'application/pdf')
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="Yaoming-Gong-Resume.pdf"',
      )
    res.end(file.bytes)
  })
}
