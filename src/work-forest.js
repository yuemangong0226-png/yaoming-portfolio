import { forest } from './forest.js'

import markup from './work-forest.html?raw'
import css from './work-forest.css?inline'
export function mount(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = css
  root.innerHTML = markup
  root.prepend(style)
  const $ = (s) => root.querySelector(s)
  const events = new AbortController()
  const {
    idlePreviews,
    clamp,
    rect,
    shadow,
    scenery,
    crate,
    coin,
    sprite,
    JUMP_AIR,
    jumpSample,
    hiCanvas,
    thumb,
  } = forest(() => {
    paintArt($('#assets'))
    paintArt($('#editorbody'))
  }, events.signal)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let phase = 0,
    clock = 0,
    auto = !reduced,
    last = performance.now(),
    tab = 'Code',
    chosen = 0,
    backdrop = 0,
    foxReady = false,
    patched = false,
    manualPose = null,
    manualStart = 0,
    closed = false
  const durations = [0, 3.2, 6.7, 10.3, 13.0],
    labels = ['AI 素材生成', 'Copilot 指导', '运行游戏', '创作预览']
  const stage = hiCanvas($('#stage'))
  function fit() {
    const w = $('#viewport').clientWidth,
      s = w / 900
    $('#composition').style.transform = `scale(${s})`
    $('#viewport').style.height = 570 * s + 'px'
  }
  const sizing = new ResizeObserver(fit)
  sizing.observe($('#viewport'))
  fit()
  function scene(c, w, h, cam = 0, b = backdrop) {
    const g = scenery(c, w, h, cam)
    if (b) {
      c.save()
      c.globalCompositeOperation = 'multiply'
      rect(c, 0, 0, w, h, b === 1 ? '#e5c4ab' : '#c4dae6')
      c.restore()
    }
    return g
  }
  function artCan(k, pose = 'idle') {
    return `<canvas width="92" height="68" data-kind="${k}" data-pose="${pose}"></canvas>`
  }
  function paintArt(el) {
    el.querySelectorAll('canvas[data-kind]').forEach((c) =>
      thumb(
        c,
        0,
        +c.dataset.kind,
        c.dataset.pose,
        c.dataset.pose === 'run' ? 1.1 : 0,
      ),
    )
  }
  function renderAssets() {
    const p = $('#assets')
    p.innerHTML = `<button class="asset ${chosen === 0 ? 'selected' : ''}" data-sprite="0">${artCan(0)}Explorer</button>${foxReady ? `<button class="asset new ${chosen === 1 ? 'selected' : ''}" data-sprite="1">${artCan(1)}Fox</button>` : ''}<button class="asset add" id="generate"><strong>✦</strong>AI Generate</button>`
    paintArt(p)
    p.querySelectorAll('[data-sprite]').forEach(
      (b) =>
        (b.onclick = () => {
          stopAuto()
          chosen = +b.dataset.sprite
          manualPose = null
          renderAssets()
          renderEditor()
        }),
    )
    $('#generate').onclick = () => {
      stopAuto()
      setPhase(0, true)
    }
    $('#assetCount').textContent = foxReady ? '2 sprites' : '1 sprite'
  }
  function renderBackdrops() {
    let p = $('#backdrops')
    p.innerHTML = ['Forest', 'Sunset', 'Mist']
      .map(
        (n, i) =>
          `<button class="asset ${backdrop === i ? 'selected' : ''}" data-bg="${i}"><canvas width="96" height="54"></canvas>${n}</button>`,
      )
      .join('')
    p.querySelectorAll('button').forEach((b) => {
      const c = b.querySelector('canvas')
      const cc = hiCanvas(c),
        tmp = document.createElement('canvas')
      tmp.width = 520
      tmp.height = 280
      scene(tmp.getContext('2d'), 520, 280, 0, +b.dataset.bg)
      cc.drawImage(tmp, 0, 0, 96, 54)
      b.onclick = () => {
        stopAuto()
        backdrop = +b.dataset.bg
        renderBackdrops()
      }
    })
  }
  function renderEditor() {
    const ts = $('#tabs')
    ts.innerHTML = ['Code', 'Costumes', 'Animations']
      .map(
        (t) =>
          `<button class="tab ${t === tab ? 'active' : ''}" data-tab="${t}">${t}</button>`,
      )
      .join('')
    ts.querySelectorAll('button').forEach(
      (b) =>
        (b.onclick = () => {
          stopAuto()
          tab = b.dataset.tab
          manualPose = null
          renderEditor()
        }),
    )
    let p = $('#editorbody')
    let name = chosen ? 'Fox' : 'Explorer'
    if (tab === 'Code') {
      const rows = [
        ['<span class="kw">onStart</span> =&gt; {', false],
        [
          '  <span class="fn">setXY</span> <span class="num">0, 0</span>',
          false,
        ],
        ['}', false],
        ['', false],
        ['<span class="kw">onKey</span> KeyRight =&gt; {', false],
        ['  <span class="fn">move</span> <span class="num">10</span>', false],
        ['}', false],
        ...(patched
          ? [
              ['', false],
              ['<span class="kw">onKey</span> KeySpace =&gt; {', true],
              ['  <span class="fn">jump</span>', true],
              ['}', true],
            ]
          : []),
      ]
      p.innerHTML = `<div class="file">◈ ${name}.xgo</div><div class="code">${rows.map((r, i) => `<div class="line ${r[1] && phase === 1 ? 'highlight' : ''}"><span class="n">${i + 1}</span><span>${r[0]}</span></div>`).join('')}</div>`
    } else {
      let poses = tab === 'Costumes' ? ['idle'] : ['idle', 'run', 'jump']
      p.innerHTML = `<div class="file">${name} / ${tab}</div><div class="resourcegrid">${poses.map((t) => `<button class="resource" data-pose="${t}">${artCan(chosen, t)}${t === 'idle' ? (tab === 'Costumes' ? 'Default' : '▶ Idle') : t === 'run' ? '▶ Walk' : '▶ Jump'}</button>`).join('')}</div>`
      paintArt(p)
      p.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            stopAuto()
            manualPose = b.dataset.pose
            manualStart = performance.now()
            p.querySelectorAll('button').forEach((a) =>
              a.classList.toggle('active', a === b),
            )
          }),
      )
    }
    $('#codeStatus').textContent = patched ? '已添加跳跃事件' : '准备就绪'
  }
  function renderCop() {
    const el = $('#cop')
    el.classList.toggle('closed', closed || phase >= 2)
    $('#openCop').style.visibility = closed || phase >= 2 ? 'visible' : 'hidden'
    $('#copbody').innerHTML =
      phase === 0
        ? `<div class="message"><span class="avatar human">♙</span><div class="bubble user">我想添加一只森林小狐狸。</div></div><div class="message"><span class="avatar">✦</span><div class="bubble answer">已结合项目风格准备小狐狸素材。${foxReady ? '已加入 Sprites，可继续编程。' : '正在生成角色示例…'}</div></div>${foxReady ? '' : '<button class="apply" id="apply">采用小狐狸</button>'}`
        : `<div class="message"><span class="avatar human">♙</span><div class="bubble user">如何让角色跳起来？</div></div><div class="message"><span class="avatar">✦</span><div class="bubble answer">给角色添加空格键事件，再调用 <code>jump</code>，试试运行效果。</div></div><button class="apply" id="apply">${patched ? '✓ 已应用建议' : '应用代码建议'}</button>`
    const btn = $('#apply')
    if (btn)
      btn.onclick = () => {
        stopAuto()
        if (phase === 0) {
          foxReady = true
          renderAssets()
          setPhase(1, true)
        } else {
          patched = true
          renderEditor()
          renderCop()
        }
      }
  }
  $('#ask').onsubmit = (e) => {
    e.preventDefault()
    const input = $('#askText'),
      v = input.value.trim()
    if (!v) return
    stopAuto()
    setPhase(/狐狸|素材|角色/.test(v) && !/跳|动|代码/.test(v) ? 0 : 1, true)
    input.value = ''
  }
  function renderSteps() {
    $('#steps').innerHTML = labels
      .map(
        (n, i) =>
          `<button class="step ${i === phase ? 'active' : ''}" data-step="${i}"><b>0${i + 1}</b>${n}</button>`,
      )
      .join('')
    $('#steps')
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            stopAuto()
            setPhase(+b.dataset.step, true)
            if (phase === 2) {
              manualPose = 'game'
              manualStart = performance.now()
            }
          }),
      )
  }
  function setPhase(p, seek = false) {
    phase = p
    if (seek) clock = durations[p]
    foxReady = p > 0
    patched = p >= 2
    closed = false
    chosen = 0
    tab = 'Code'
    manualPose = null
    renderAssets()
    renderEditor()
    renderCop()
    renderSteps()
    $('#run').textContent = p === 2 ? '↻ Run' : '▷ Run'
    $('#stageStatus').textContent =
      p === 2 ? '运行中' : p === 3 ? '预览完成' : '等待运行'
    $('#hud').textContent =
      p === 2
        ? 'Forest · Running'
        : p === 3
          ? 'Forest · Ready'
          : 'Forest · Preview'
  }
  function stopAuto() {
    auto = false
    $('#pause').textContent = '▷ 播放'
  }
  $('#run').onclick = () => {
    stopAuto()
    setPhase(2, true)
    manualStart = performance.now()
    manualPose = 'game'
  }
  $('#openCop').onclick = () => {
    stopAuto()
    closed = false
    if (phase >= 2) setPhase(1, true)
    renderCop()
  }
  $('#closeCop').onclick = () => {
    closed = true
    renderCop()
  }
  $('#pause').onclick = () => {
    auto = !auto
    $('#pause').textContent = auto ? 'Ⅱ 暂停' : '▷ 播放'
    manualPose = null
  }
  $('#replay').onclick = () => {
    clock = 0
    auto = !reduced
    backdrop = 0
    setPhase(0, true)
    renderBackdrops()
    $('#pause').textContent = auto ? 'Ⅱ 暂停' : '▷ 播放'
  }
  function draw(t) {
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000))
    last = t
    if (auto) {
      clock += dt
      if (clock >= durations[4]) {
        clock = 0
        setPhase(0)
      }
      const p =
        clock < durations[1]
          ? 0
          : clock < durations[2]
            ? 1
            : clock < durations[3]
              ? 2
              : 3
      if (p !== phase) setPhase(p)
      if (p === 0 && !foxReady && clock > 1.65) {
        foxReady = true
        renderAssets()
        renderCop()
      }
      if (p === 1 && !patched && clock > 5.3) {
        patched = true
        renderEditor()
        renderCop()
      }
    }
    let progress =
      phase === 2
        ? clamp((clock - durations[2]) / (durations[3] - durations[2]), 0, 1)
        : phase === 3
          ? 1
          : 0
    if (manualPose === 'game') progress = clamp((t - manualStart) / 3600, 0, 1)
    if (manualPose === 'game' && progress >= 1) {
      $('#hud').textContent = 'Forest · Ready'
      $('#stageStatus').textContent = '预览完成'
    }
    const motion =
      phase === 2 && (auto || manualPose === 'game') && progress < 1
    let x = 112 + progress * 205,
      y = 0,
      cam = progress * 32
    const g = scene(stage, 520, 280, cam)
    ;[470].forEach((q) => crate(stage, q - cam, g))
    ;[198, 244, 325, 380].forEach((q, i) => {
      if (progress * 220 + 100 < q - 8)
        coin(stage, q - cam, g - 35 + Math.sin(t / 260 + i) * 2)
    })
    let pose = motion ? 'run' : 'idle',
      j = null
    if (motion && progress >= 0.31) {
      j = jumpSample(((progress - 0.31) * 3600) / 1000, 0.88, 65)
      if (j.pose === 'jump') {
        y = j.y
        pose = 'jump'
      }
    }
    const manual = manualPose && manualPose !== 'game'
    if (manual) {
      x = 100
      pose = manualPose
      if (pose === 'jump') {
        j = jumpSample((t - manualStart) / 1000, JUMP_AIR, 45)
        pose = j.pose
        y = j.y
      } else y = 0
    }
    const boyPose = chosen && manual ? 'idle' : pose,
      boyY = chosen && manual ? 0 : y
    if (boyY > 0) shadow(stage, x - cam, g + 1, 22, 4, 0.19)
    sprite(
      stage,
      x - cam,
      g - boyY,
      1.65,
      0,
      boyPose,
      boyPose === 'jump' ? j : t / 85,
      0,
      0,
    )
    if (foxReady) {
      let fx = 290 + progress * 55
      const fpose = chosen && manual ? pose : motion ? 'run' : 'idle'
      const fy = fpose === 'jump' ? y : 0
      if (fy > 0) shadow(stage, fx - cam, g + 1, 14, 3, 0.15)
      sprite(
        stage,
        fx - cam,
        g - fy,
        0.99,
        0,
        fpose,
        fpose === 'jump' ? j : t / 85 + 0.8,
        0,
        1,
      )
    }
    idlePreviews(t, root.querySelectorAll('canvas'))
    raf = requestAnimationFrame(draw)
  }
  setPhase(0, true)
  renderBackdrops()
  $('#pause').textContent = auto ? 'Ⅱ 暂停' : '▷ 播放'
  let raf = 0
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf)
    if (entry.isIntersecting) raf = requestAnimationFrame(draw)
  })
  observer.observe(host)
  return () => {
    events.abort()
    observer.disconnect()
    sizing.disconnect()
    cancelAnimationFrame(raf)
    root.replaceChildren()
  }
}
