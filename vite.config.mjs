import { profileServer, emitProfile } from './scripts/local-profile.mjs'
import fs from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { compile, files } from './scripts/compile.mjs'
import { resolve } from 'node:path'
let data = compile(true)
export default {
  publicDir: false,
  server: {
    host: '127.0.0.1',
    fs: {
      deny: [
        '**/.*/**',
        '**/*.md',
        '**/*.yaml',
        '**/assets/**',
        '**/public/**',
        '**/reports/**',
        '**/Yaoming-Portfolio-V5.3-Fresh/Yaoming-Portfolio-V5.3-Fresh/**',
        '**/*.local*',
        '**/.env*',
      ],
    },
  },
  preview: { host: '127.0.0.1' },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'portfolio',
      configurePreviewServer: profileServer,
      configureServer(server) {
        profileServer(server)
        server.watcher.on('change', (file) => {
          if (
            [...files, 'ASSET_PLACEHOLDERS.yaml'].some(
              (f) => resolve(f) === resolve(file),
            )
          ) {
            try {
              data = compile(true)
              server.moduleGraph.invalidateAll()
              server.ws.send({ type: 'full-reload' })
            } catch (e) {
              console.error(e.message)
            }
          }
        })
        server.middlewares.use((req, res, next) => {
          if (Object.values(data.approved).includes(req.url)) {
            res.setHeader(
              'Content-Type',
              req.url.endsWith('.pdf')
                ? 'application/pdf'
                : 'image/' + req.url.split('.').pop().replace('jpg', 'jpeg'),
            )
            return res.end(fs.readFileSync('public' + req.url))
          }
          next()
        })
        server.middlewares.use('/art', (req, res) => {
          const svg = data.local[req.url.slice(1)]
          if (typeof svg !== 'string') {
            res.statusCode = 404
            return res.end()
          }
          res.setHeader('Content-Type', 'image/svg+xml')
          res.end(svg)
        })
      },
      handleHotUpdate({ file }) {
        if (file.replaceAll('\\', '/').includes('/src/generated/')) return []
      },
      generateBundle() {
        emitProfile(this)
        for (const url of new Set(Object.values(data.approved)))
          this.emitFile({
            type: 'asset',
            fileName: url.slice(1),
            source: fs.readFileSync('public' + url),
          })
      },
      transformIndexHtml(html) {
        const { model, home } = data
        const safe = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        return html
          .replace(
            '<title></title>',
            '<title>' + safe(home.pageTitle) + '</title>',
          )
          .replace(
            '<!--fallback-->',
            '<noscript>' +
              model.variables
                .map((v) => '<p>' + safe(v.description) + '</p>')
                .join('') +
              safe(model.modelNote) +
              '</noscript>',
          )
      },
    },
  ],
}
