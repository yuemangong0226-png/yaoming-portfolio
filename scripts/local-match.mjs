import fs from 'node:fs'
import { createHash } from 'node:crypto'

// Only adapt the reviewed, local V13 file. No original images in the bundle.
export function addMatch(files) {
  const titles = []
  files.set('match.json', {
    mime: 'application/json',
    get bytes() {
      return Buffer.from(JSON.stringify(titles))
    },
  })
  if (!fs.existsSync('match.local.json')) return
  const { file, sha } = JSON.parse(fs.readFileSync('match.local.json', 'utf8'))
  if (!fs.existsSync(file)) return snapshots(files, titles)
  const bytes = fs.readFileSync(file)
  if (createHash('sha256').update(bytes).digest('hex') !== sha)
    return snapshots(files, titles)
  const html = bytes.toString()
  const styles = html.match(/<style[^>]*>[\s\S]*?<\/style>/g).join('')
  const sections = html.match(/<section class="section"[\s\S]*?<\/section>/g)
  const scripts = Array.from(
    html.matchAll(/<script>([\s\S]*?)<\/script>/g),
    (m) => m[1],
  )
  const agent =
    scripts[0].split('const mp=')[0] +
    scripts[0].slice(
      scripts[0].indexOf("document.addEventListener('click'"),
      scripts[0].indexOf("if($('matching'))mReset()"),
    )
  // Keep the original 342px handset's inner layout and convert viewport
  // coordinates back to that layout for the tap indicator and chat scroll.
  const fitAgent = `
    const agentScreen=document.getElementById('agent')
    let agentScale=1
    new ResizeObserver(([entry])=>{
      agentScale=entry.contentRect.width/328
      agentScreen.style.zoom=agentScale
    }).observe(agentScreen.parentElement)
  `
  const playback = scripts[1]
    .replace('r.top-b.top-16', '(r.top-b.top)/agentScale-16')
    .replace(
      '(a.left+a.width/2-b.left)',
      '((a.left+a.width/2-b.left)/agentScale)',
    )
    .replace(
      '(a.top+a.height/2-b.top)',
      '((a.top+a.height/2-b.top)/agentScale)',
    )
  const logic = ['', agent + '\n;' + fitAgent + '\n;' + playback, scripts[3]]
  const css = fs.readFileSync('scripts/match-frame.css', 'utf8')
  sections.forEach((section, i) => {
    titles.push(section.match(/<h2>(.*?)<\/h2>/)[1])
    let page
    if (i === 3) {
      page = section
        .match(/srcdoc="([^"]+)"/)[1]
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#x27;', "'")
        .replaceAll('&amp;', '&')
    } else {
      const content = section
        .replace(
          '<div class="fact" id="a-fact"></div>',
          '<details><summary>查看画像与匹配快照</summary><div class="fact" id="a-fact"></div></details>',
        )
        .replace(/<div class="heading">[\s\S]*?<\/p><\/div>/, '')
        .replace(/<div class="source[^"]*">.*?<\/div>/, '')
      page =
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
        styles +
        '</head><body>' +
        content +
        '<script>' +
        logic[i] +
        '</script></body></html>'
    }
    if (i === 1)
      page = page.replace(
        '</body>',
        '<script>const facts=document.querySelector("details"),wide=matchMedia("(min-width:535px)");function showFacts(){facts.open=wide.matches}wide.onchange=showFacts;showFacts()</script></body>',
      )
    const resize =
      '<script>const box=document.querySelector(".section,.outer");new ResizeObserver(()=>parent.postMessage({kind:"match-size",height:Math.ceil(box.getBoundingClientRect().height)},"*")).observe(box)</script>'
    page = page
      .replace('</head>', () => '<style>' + css + '</style></head>')
      .replace('</body>', () => resize + '</body>')
    files.set('match-' + i + '.html', {
      mime: 'text/html; charset=utf-8',
      bytes: Buffer.from(page),
    })
  })
}

function snapshots(files, titles) {
  const names = ['Match 产品展示', 'AI 访谈', '个性化推荐', '用户增长与商业化']
  const path = (width, i) => 'reports/match-v13-' + width + '-' + i + '.png'
  if (
    !names.every((_, i) => [375, 1440].every((w) => fs.existsSync(path(w, i))))
  )
    return
  console.warn('Match V13 原文件不可用，正在显示已保存的本地截图。')
  names.forEach((name, i) => {
    titles.push(name + ' · V13 静态预览')
    const image = (w) =>
      'data:image/png;base64,' + fs.readFileSync(path(w, i), 'base64')
    const page =
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>body{margin:0;text-align:center;color:#586575;font:12px/26px system-ui}img{width:100%;display:block}html{overflow:hidden}</style><body><picture><source media="(max-width:490px)" srcset="' +
      image(375) +
      '"><img alt="' +
      name +
      '" src="' +
      image(1440) +
      '"></picture>V13 静态预览 · 原演示文件不可用<script>new ResizeObserver(()=>parent.postMessage({kind:"match-size",height:Math.ceil(document.body.getBoundingClientRect().height)},"*")).observe(document.body)</script></body></html>'
    files.set('match-' + i + '.html', {
      mime: 'text/html; charset=utf-8',
      bytes: Buffer.from(page),
    })
  })
}
