import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { unified } from 'unified'
import remark from 'remark-parse'
import gfm from 'remark-gfm'
import schema from './schema.json' with { type: 'json' }
import assert from 'node:assert/strict'
const read = (f) => fs.readFileSync(f, 'utf8')
export const files = Object.keys(schema).map((k) => 'content/' + k + '.md')
const anchors = {
  home: 'work research',
  match: 'overview interview-agent matching lifecycle reflection',
  xbuilder:
    'overview asset-generation copilot-course editor-community reflection',
  research: 'question method findings implications limitations publication',
}
function check(value, rule, k = '') {
  if (Array.isArray(rule)) {
    assert(Array.isArray(value) && value.length, k)
    value.forEach((x) => check(x, rule[0], k))
    for (const field of ['id', 'input'])
      if (value[0][field])
        assert.equal(new Set(value.map((x) => x[field])).size, value.length, k)
  } else if (typeof rule === 'object') {
    assert.deepEqual(Object.keys(value).sort(), Object.keys(rule).sort(), k)
    for (const key in rule) check(value[key], rule[key], key)
  } else if (rule === 'string') {
    assert(
      typeof value === 'string' &&
        (value.trim() || ['alt', 'route', 'link'].includes(k)) &&
        !/<[a-z!/]|javascript:|data:|vbscript:|\.\.[/\\]/i.test(value),
      k,
    )
  } else if (rule === 'number') assert(Number.isFinite(value), k)
  else assert.equal(value, rule, k)
}
export function compile(write = false, overrides = {}) {
  const manifest = parse(read('ASSET_PLACEHOLDERS.yaml')).assets
  const meta = {},
    body = {},
    local = {},
    approved = {},
    contact = {}
  for (const key of Object.keys(schema)) {
    const raw = overrides[key] ?? read('content/' + key + '.md')
    const [, yaml, md] = raw.match(
      /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/,
    )
    const data = (meta[key] = parse(yaml, { maxAliasCount: 0 }))
    if (key === 'about' && data.contact) {
      const { email, resume, approved: confirmed } = data.contact
      assert(
        confirmed === true &&
          Object.keys(data.contact).every((k) =>
            ['email', 'resume', 'approved'].includes(k),
          ),
      )
      if (email !== undefined) {
        assert(
          typeof email === 'string' &&
            /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(email),
        )
        contact.email = email
      }
      if (resume !== undefined) {
        assert(
          resume === '/resume.pdf' &&
            fs.realpathSync('public/resume.pdf') ===
              path.resolve('public/resume.pdf') &&
            read('public/resume.pdf').startsWith('%PDF-'),
        )
        contact.resume = resume
        approved.resume = resume
      }
      delete data.contact
    }
    if (key === 'assets')
      for (const [id, a] of Object.entries(data.assets)) {
        if (a.path !== undefined) {
          assert(
            /^\/images\/[a-z0-9-]+\.(webp|avif|png|jpg)$/.test(a.path) &&
              a.approved === true,
          )
          assert(
            fs.realpathSync('public' + a.path) ===
              path.resolve('public' + a.path),
          )
          const file = fs.readFileSync('public' + a.path)
          const ext = a.path.split('.').pop()
          assert(
            {
              webp: file.toString('ascii', 8, 12) === 'WEBP',
              avif: file.toString('ascii', 4, 12) === 'ftypavif',
              jpg: file[0] === 255 && file[1] === 216,
              png: file.toString('hex', 0, 8) === '89504e470d0a1a0a',
            }[ext],
          )
          assert(!/Exif|xmpmeta|Photoshop/i.test(file.toString('latin1')))
          approved[id] = a.path
          delete a.path
          delete a.approved
        }
      }
    if (key === 'about') {
      assert.deepEqual(
        data.entries.map((e) => e.route),
        ['/work/match', '/work/xbuilder', '/research/ai-agent-trust', ''],
      )
      assert(
        data.labels.length === 3 &&
          !data.entries[3].link &&
          data.entries.slice(0, 3).every((e) => e.link.trim()),
      )
    }
    check(data, schema[key], key)
    const ids = []
    function clean(n) {
      assert(
        [
          'paragraph',
          'heading',
          'text',
          'strong',
          'emphasis',
          'list',
          'listItem',
          'table',
          'tableRow',
          'tableCell',
          'link',
          'image',
          'break',
        ].includes(n.type),
        n.type,
      )
      const out = { type: n.type }
      if (n.type === 'heading') {
        out.depth = n.depth
        const last = n.children.at(-1)
        const match = last.value?.match(/ \{#([a-z-]+)\}$/)
        if (match) {
          ids.push((out.id = match[1]))
          last.value = last.value.slice(0, -match[0].length)
        }
      }
      if (n.type === 'image') {
        const id = n.url.slice(6)
        assert(
          n.url.startsWith('asset:') &&
            ['preview', 'detail-only'].includes(manifest[id]?.state) &&
            !id.startsWith('hero-') &&
            !id.startsWith('cover-'),
        )
        out.asset = id
      }
      if (n.type === 'link') {
        assert(!/[\\\s]/.test(n.url))
        assert(
          (/^https:\/\/[^\\\s]+$/.test(n.url) && !new URL(n.url).username) ||
            /^\/(?!\/)[a-z0-9/#-]*$/.test(n.url) ||
            /^#[a-z-]+$/.test(n.url),
          n.url,
        )
        out.url = n.url
      }
      if (n.type === 'text') out.value = n.value
      if (n.type === 'list') out.ordered = n.ordered
      if (n.children) out.children = n.children.map(clean)
      return out
    }
    const nodes = (body[key] = unified()
      .use(remark)
      .use(gfm)
      .parse(md)
      .children.map(clean))
    if (key === 'about')
      assert.deepEqual(
        nodes.map((n) => n.type),
        ['heading', 'paragraph', 'paragraph'],
      )
    if (anchors[key] && key !== 'home')
      assert.equal(
        nodes.filter((n) => n.children?.some((c) => c.asset)).length,
        key === 'research' ? 1 : 3,
      )
    assert.equal(ids.join(' '), anchors[key] ?? '', key)
    if (anchors[key] || key === 'about')
      assert(
        nodes[0]?.depth === 1 &&
          nodes.filter((n) => n.depth === 1).length === 1,
      )
    else assert(!nodes.length)
  }
  const {
    site,
    home,
    about,
    match,
    xbuilder,
    research,
    assets: { assets },
    'demos/match': m,
    'demos/xbuilder': x,
    'research-interaction': model,
  } = meta
  for (const list of [m.selfOptions, m.needOptions])
    assert.equal(new Set(list.map((o) => o.label)).size, list.length)
  assert.deepEqual(home.workOrder.slice().sort(), ['match', 'xbuilder'])
  assert.deepEqual(home.researchOrder, [research.id])
  assert.deepEqual(
    site.navigation.map((n) => n.href),
    ['/#work', '/#research', '/#about'],
  )
  const portrait = fs.readFileSync('src/' + home.avatar)
  assert(
    portrait.toString('ascii', 8, 12) === 'WEBP' &&
      !/EXIF|XMP /.test(portrait.toString('latin1')),
  )
  assert(/^onStart => \{ say msg: ".+", secs:[123] \}$/.test(x.codeExample))
  assert.deepEqual(x.durationOptions, [1, 2, 3])
  assert(
    x.scriptLines.length <= 3 &&
      x.scriptLines.every(
        (l) =>
          x.durationOptions.includes(l.seconds) &&
          x.lineOptions.includes(l.text),
      ),
  )
  assert.deepEqual(
    x.tabs.map((t) => t.id),
    ['code', 'costumes'],
  )
  assert.deepEqual(
    x.costumes.map((c) => c.assetId),
    ['demo-costume-a', 'demo-costume-b'],
  )
  assert.equal(x.backdropId, 'demo-stage')
  assert.deepEqual(
    m.needOptions.map((o) => o.id),
    ['shared', 'any'],
  )
  assert(
    m.otherMappings.some((a) => a.input === m.otherExample) &&
      m.otherMappings.every(
        (a) => a.input.trim() === a.input && a.input.length <= 60,
      ),
  )
  assert.deepEqual(
    model.variables.map((v) => v.id),
    ['explainability', 'alignment', 'agency'],
  )
  assert.deepEqual(
    [
      ...model.variables.map((v) => v.coefficient),
      model.trustCoefficient,
      model.sampleCount,
    ],
    [0.601, 0.476, 0.091, 0.716, 312],
  )
  assert(new Set(x.lineOptions).size === x.lineOptions.length)
  const paper = JSON.stringify(body.research)
  for (const v of [
    ...model.variables.map((v) => v.coefficient),
    model.trustCoefficient,
  ])
    assert(paper.includes('β=' + v))
  assert(
    paper.includes('312 份有效样本') &&
      paper.includes('p=0.052') &&
      paper.includes(research.doi) &&
      model.variables[2].description.includes('0.052'),
  )
  assert.deepEqual(Object.keys(assets).sort(), Object.keys(manifest).sort())
  for (const [id, a] of Object.entries(manifest)) {
    if (/video|film/.test(id)) {
      delete assets[id]
      delete approved[id]
      continue
    }
    if (a.state === 'optional') continue
    assert(['preview', 'detail-only', 'demo-local'].includes(a.state))
    assert(
      /^assets\/(original-demo|placeholders\/[a-z]+)\/[a-z-]+\.svg$/.test(
        a.file,
      ) &&
        a.file.endsWith('/' + id + '.svg') &&
        fs.realpathSync(a.file) === path.resolve(a.file),
    )
    const svg = read(a.file)
    assert(
      svg.includes('viewBox="0 0 ' + a.width + ' ' + a.height + '"') &&
        !/<script|on\w+=|<foreign|href=|<metadata|<!ENTITY/i.test(svg),
      id,
    )
    if (a.state === 'demo-local') local[id] = svg
  }
  const modules = {
    data: {
      site,
      home,
      about,
      contact,
      match,
      xbuilder,
      research,
      assets,
      approved,
      model,
      m,
      x,
      landing: body.home,
      bio: body.about,
    },
    match: body.match,
    xbuilder: body.xbuilder,
    research: body.research,
  }
  if (write) {
    fs.mkdirSync('src/generated', { recursive: true })
    for (const [key, value] of Object.entries(modules)) {
      const file = 'src/generated/' + key + '.json',
        json = JSON.stringify(value)
      if (!fs.existsSync(file) || read(file) !== json)
        fs.writeFileSync(file, json)
    }
  }
  return { local, model, home, approved }
}
if (process.argv[1]?.endsWith('compile.mjs')) {
  compile(process.argv[2] === 'write')
  console.log('Content OK')
}
