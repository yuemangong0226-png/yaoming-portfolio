import fs from 'node:fs'

const policy =
  "sandbox allow-scripts; default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"
const resume = 'Yaoming-Gong-Resume.pdf'
const entries = [
  ['info.json', 'application/json'],
  ['photo.webp', 'image/webp'],
  [resume, 'application/pdf'],
  ['match.json', 'application/json'],
  ...[0, 1, 2, 3].map((i) => [
    'match-' + i + '.html',
    'text/html; charset=utf-8',
  ]),
]

function asset(name) {
  return fs.readFileSync(
    name === resume ? 'public/resume.pdf' : 'public/_profile/' + name,
  )
}

export function emitProfile(bundle) {
  for (const [name] of entries) {
    bundle.emitFile({
      type: 'asset',
      fileName: '_profile/' + name,
      source: asset(name),
    })
  }
  const headers = [
    '/_profile/*',
    '  X-Content-Type-Options: nosniff',
    '  Cross-Origin-Resource-Policy: same-origin',
    '/_profile/match-*',
    '  Content-Security-Policy: ' + policy,
    '/_profile/' + resume,
    '  Content-Disposition: attachment; filename="' + resume + '"',
    '',
  ]
  bundle.emitFile({
    type: 'asset',
    fileName: '_headers',
    source: headers.join('\n'),
  })
}

export function profileServer(server) {
  const files = new Map(
    entries.map(([name, mime]) => [name, { mime, bytes: asset(name) }]),
  )
  server.middlewares.use('/_profile', (req, res) => {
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
      res.setHeader('Content-Security-Policy', policy)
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
