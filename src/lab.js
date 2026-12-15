import { forest } from './forest.js'
import markup from './lab.html?raw'
import css from './lab.css?inline'
export function mount(article) {
  const hosts = Array.from(article.querySelectorAll('.lab'))
  const template = document.createElement('template')
  template.innerHTML = markup
  const demos = Array.from(template.content.querySelectorAll('section.demo'))
  const roots = hosts.map((host, i) => {
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = css
    root.replaceChildren(style, demos[i])
    return root
  })
  const $$ = (s) =>
    roots.flatMap((root) => Array.from(root.querySelectorAll(s)))
  const $ = (s) => $$(s)[0]
  const hero = demos[0]
  const expand = $('#heroExpand')
  expand.onclick = () => {
    const open = hero.classList.toggle('expanded')
    expand.setAttribute('aria-expanded', String(open))
    expand.setAttribute('aria-label', open ? '收起编辑器' : '展开编辑器')
    expand.textContent = open ? '×' : '⤢'
  }
  let timer
  const visible = new Set()
  const events = new AbortController()
  const listen = (key, fn) =>
    window.addEventListener(key, fn, { signal: events.signal })

  const {
    idlePreviews,
    clamp,
    rect,
    poly,
    grad,
    shadow,
    scenery,
    crate,
    coin,
    sprite,
    JUMP_PREP,
    JUMP_AIR,
    jumpSample,
    COP_WALK_SPEED,
    hiCanvas,
    thumb,
  } = forest(() => {
    aPaint()
    renderHero()
    drawQuick()
  }, events.signal)
  $$('canvas').forEach(hiCanvas)
  $$('.sprite-thumb').forEach((c) => thumb(c))

  // Hero object model: Stage owns backdrops; each Sprite owns costumes and animations.
  const heroBase = {
    variant: 0,
    kind: 0,
    name: 'Explorer',
    items: [
      { type: 'costume', name: 'Default', pose: 'idle' },
      { type: 'costume', name: 'Left', pose: 'idle', mirror: true },
      { type: 'animation', name: 'Idle', pose: 'idle' },
      { type: 'animation', name: 'Walk', pose: 'run' },
      { type: 'animation', name: 'Jump', pose: 'jump' },
    ],
  }
  let heroObjects = [heroBase],
    heroIndex = 0,
    heroObject = 'sprite',
    heroTab = 'Code',
    heroCostume = 0,
    heroMotion = null,
    heroMotionStart = 0,
    heroBackdrop = 0
  const heroEsc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (x) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[x],
    )
  const heroCurrent = () => heroObjects[heroIndex]
  const heroItems = (type) =>
    (heroCurrent().items || []).filter((i) => i.type === type)
  function heroStop() {
    game.active = false
    game.x = 105
    game.y = 0
    game.vy = 0
    game.jumpElapsed = null
    game.dir = 1
    game.keys.clear()
    game.coins.clear()
    game.movingUntil = 0
    $('#gameRun').textContent = '▶ Run'
  }
  function heroSelect(which, i = heroIndex) {
    heroStop()
    heroObject = which
    heroIndex = i
    heroTab = 'Code'
    heroMotion = null
    heroCostume = 0
    renderHero()
  }
  function heroAdopt(obj) {
    heroObjects.push(obj)
    heroSelect('sprite', heroObjects.length - 1)
  }
  function heroScene(c, w, h, cam = 0, which = heroBackdrop) {
    const g = scenery(c, w, h, cam)
    if (which === 1) {
      c.save()
      c.globalCompositeOperation = 'multiply'
      rect(c, 0, 0, w, h, '#d7bca9')
      c.restore()
      c.save()
      c.globalAlpha = 0.28
      rect(
        c,
        0,
        0,
        w,
        h,
        grad(c, 0, 0, 0, h, ['#eaa77e', '#f1d3ad', '#b2a1a1']),
      )
      c.restore()
    }
    return g
  }
  function heroBackdropThumb(canvas, which = heroBackdrop) {
    const c = hiCanvas(canvas),
      w = +canvas.dataset.logicalWidth,
      h = +canvas.dataset.logicalHeight,
      tmp = document.createElement('canvas')
    tmp.width = 480
    tmp.height = 270
    heroScene(tmp.getContext('2d'), 480, 270, 0, which)
    c.drawImage(tmp, 0, 0, w, h)
  }
  function heroThumb(c, obj, item = {}) {
    thumb(
      c,
      obj.variant,
      obj.kind,
      item.pose || 'idle',
      item.pose === 'run' ? 1.1 : 0,
    )
    if (item.mirror) {
      let ctx = c.getContext('2d'),
        tmp = document.createElement('canvas')
      tmp.width = c.width
      tmp.height = c.height
      tmp.getContext('2d').drawImage(c, 0, 0)
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(tmp, 0, 0)
      ctx.restore()
    }
  }
  function renderHero() {
    let obj = heroCurrent(),
      stage = heroObject === 'stage',
      tabs = stage ? ['Code', 'Backdrops'] : ['Code', 'Costumes', 'Animations']
    $('#heroTabs').innerHTML = tabs
      .map(
        (x) =>
          `<button role="tab" aria-selected="${heroTab === x}" class="hero-tab ${heroTab === x ? 'active' : ''}" data-hero-tab="${x}">${x}</button>`,
      )
      .join('')
    $$('[data-hero-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          heroStop()
          heroMotion = null
          heroTab = b.dataset.heroTab
          renderHero()
        }),
    )
    $('#heroSprites').innerHTML = heroObjects
      .map(
        (o, i) =>
          `<button class="hero-object ${!stage && i === heroIndex ? 'active' : ''}" data-hero-sprite="${i}" title="${heroEsc(o.name)}"><canvas width="68" height="68"></canvas><span>${heroEsc(o.name)}</span></button>`,
      )
      .join('')
    $$('[data-hero-sprite]').forEach((b) => {
      let i = +b.dataset.heroSprite
      heroThumb(b.querySelector('canvas'), heroObjects[i])
      b.onclick = () => heroSelect('sprite', i)
    })
    $('#heroStage').classList.toggle('active', stage)
    $('#heroStage').onclick = () => heroSelect('stage')
    heroBackdropThumb($('#heroStageThumb'))
    let pane = $('#heroPane')
    if (heroTab === 'Code') {
      pane.innerHTML = stage
        ? `<div class="file">◈ Stage.xgo</div><pre><span class="cm">// Stage</span>
<span class="kw">onStart</span> =&gt; {
  <span class="cm">// Initialize scene</span>
}</pre><p class="hero-note">舞台级事件与场景逻辑</p>`
        : `<div class="file">◈ ${heroEsc(obj.name)}.xgo</div><pre><span class="kw">onStart</span> =&gt; {
  setXY <span class="num">0, 0</span>
}
<span class="kw">onKey</span> Right =&gt; {
  move <span class="num">10</span>
}
<span class="kw">onKey</span> Space =&gt; {
  jump
}</pre><p class="hero-note">角色事件与行为逻辑</p>`
    } else if (heroTab === 'Backdrops') {
      pane.innerHTML =
        '<div class="hero-card-grid">' +
        ['Forest', 'Sunset']
          .map(
            (n, i) =>
              `<button class="hero-card backdrop ${heroBackdrop === i ? 'active' : ''}" data-hero-bg="${i}"><canvas width="160" height="90"></canvas><b>${n}</b><small>${heroBackdrop === i ? '当前背景' : 'Backdrop'}</small></button>`,
          )
          .join('') +
        '</div>'
      $$('[data-hero-bg]').forEach((b) => {
        let i = +b.dataset.heroBg
        heroBackdropThumb(b.querySelector('canvas'), i)
        b.onclick = () => {
          heroBackdrop = i
          renderHero()
        }
      })
    } else {
      let isAnim = heroTab === 'Animations',
        items = heroItems(isAnim ? 'animation' : 'costume')
      pane.innerHTML = items.length
        ? '<div class="hero-card-grid">' +
          items
            .map(
              (item, i) =>
                `<button class="hero-card ${(isAnim ? heroMotion === i : heroCostume === i) ? 'active' : ''}" data-hero-item="${i}"><canvas width="100" height="92"></canvas><b>${heroEsc(item.name)}</b><small>${isAnim ? '▶ 预览' : heroCostume === i ? '当前造型' : 'Costume'}</small></button>`,
            )
            .join('') +
          '</div><p class="hero-note">' +
          (isAnim ? '点击动画，在舞台预览动作。' : '点击造型，更新舞台角色。') +
          '</p>'
        : '<p class="hero-note">当前精灵还没有已保存的' +
          (isAnim ? '动画' : '造型') +
          '。</p>'
      $$('[data-hero-item]').forEach((b) => {
        let i = +b.dataset.heroItem
        heroThumb(b.querySelector('canvas'), obj, items[i])
        b.onclick = () => {
          heroStop()
          if (isAnim) {
            heroMotion = heroMotion === i ? null : i
            heroMotionStart = performance.now()
          } else {
            heroCostume = i
            heroMotion = null
          }
          renderHero()
        }
      })
    }
    $('#heroFoot').textContent =
      '● ' + (stage ? 'Stage' : obj.name) + ' · ' + heroTab
  }
  const game = {
    active: false,
    x: 105,
    y: 0,
    vy: 0,
    jumpElapsed: null,
    dir: 1,
    coins: new Set(),
    keys: new Set(),
    movingUntil: 0,
  }
  const gameC = $('#gameCanvas').getContext('2d')
  const coinXs = [220, 315, 410, 535, 625, 745]
  function startGame() {
    heroStop()
    heroMotion = null
    game.active = true
    $('#gameRun').textContent = '↻ 重玩'
    $('#gameLabel').textContent = 'STAGE / RUNNING'
    $('#gameStatus').textContent = '收集金币 · 0 / 6'
  }
  function jumpGame() {
    if (!game.active) startGame()
    if (game.jumpElapsed === null) game.jumpElapsed = 0
  }
  $('#gameRun').onclick = () => {
    startGame()
    $('#gameRun').blur()
  }
  function stepGame(d) {
    if (!game.active) startGame()
    game.dir = d
    game.movingUntil = performance.now() + 210
  }
  $('#leftBtn').onclick = () => {
    stepGame(-1)
    $('#leftBtn').blur()
  }
  $('#rightBtn').onclick = () => {
    stepGame(1)
    $('#rightBtn').blur()
  }
  $('#jumpBtn').onclick = () => {
    jumpGame()
    $('#jumpBtn').blur()
  }
  $('#heroReset').onclick = () => {
    heroStop()
    heroMotion = null
    renderHero()
  }
  listen('keydown', (e) => {
    if (
      !visible.has(hosts[0]) ||
      !game.active ||
      /INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName) ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(e.key)
    )
      return
    e.preventDefault()
    game.keys.add(e.key)
    if ((e.key === ' ' || e.key === 'ArrowUp') && !e.repeat) jumpGame()
  })
  listen('keyup', (e) => game.keys.delete(e.key))
  listen('blur', () => game.keys.clear())
  function gameDraw(t, dt) {
    let dir = game.keys.has('ArrowLeft')
      ? -1
      : game.keys.has('ArrowRight')
        ? 1
        : t < game.movingUntil
          ? game.dir
          : 0
    if (game.active) {
      game.x = clamp(
        game.x + dir * (heroCurrent().kind === 1 ? 15 : 145) * dt,
        24,
        865,
      )
      if (dir) game.dir = dir
      if (game.jumpElapsed !== null) {
        game.jumpElapsed += dt
        const j = jumpSample(game.jumpElapsed)
        game.y = j.y
        if (j.state === 'idle') game.jumpElapsed = null
      } else game.y = 0
      coinXs.forEach((x, i) => {
        if (
          Math.abs(x - game.x) < 18 &&
          Math.abs(game.y + 22 - (i % 2 ? 62 : 35)) < 30
        )
          game.coins.add(i)
      })
      $('#gameStatus').textContent =
        game.coins.size === 6
          ? '全部收集完成！'
          : `收集金币 · ${game.coins.size} / 6`
    }
    let obj = heroCurrent(),
      motion = heroMotion === null ? null : heroItems('animation')[heroMotion],
      elapsed = Math.max(0, t - heroMotionStart),
      j = game.active
        ? game.jumpElapsed === null
          ? null
          : jumpSample(game.jumpElapsed)
        : motion?.pose === 'jump'
          ? jumpSample(elapsed / 1000, JUMP_AIR, 54)
          : null
    let px = game.active ? game.x : 240,
      py = j ? j.y : 0,
      pdir = game.active
        ? game.dir
        : heroItems('costume')[heroCostume]?.mirror
          ? -1
          : 1,
      pose =
        j && j.pose === 'jump'
          ? 'jump'
          : game.active
            ? dir
              ? 'run'
              : 'idle'
            : motion?.pose === 'run'
              ? 'run'
              : 'idle'
    let cam = game.active ? clamp(px - 200, 0, 400) : 0,
      g = heroScene(gameC, 480, 270, cam)
    if (game.active) {
      ;[370, 690].forEach((x) => crate(gameC, x - cam, g))
      coinXs.forEach((x, i) => {
        if (game.coins.has(i)) return
        coin(gameC, x - cam, g - (i % 2 ? 62 : 35) + Math.sin(t / 260 + i) * 3)
      })
    }
    if (py > 0) shadow(gameC, px - cam, g + 1, 20, 3, 0.16)
    gameC.save()
    gameC.translate(px - cam, g - py)
    gameC.scale(pdir, 1)
    sprite(
      gameC,
      0,
      0,
      obj.kind === 1 ? 1.092 : 1.82,
      obj.variant,
      pose,
      pose === 'jump' ? j : t / 85,
      0,
      obj.kind,
    )
    gameC.restore()
    if (!game.active) {
      $('#gameLabel').textContent = motion
        ? 'ANIMATION / ' + motion.name
        : 'STAGE / PREVIEW'
      $('#gameStatus').textContent = motion
        ? '动画预览 · ' + motion.name
        : '运行后体验 · 方向键 / 空格'
    }
  }
  renderHero()
  // 02 — Asset library → settings & default costume → independent child assets → adopt.
  const sample = [
    {
      name: '森林探险家',
      raw: '一个会奔跑和跳跃的森林探险家',
      desc: '棕色蓬松短发、自然五官、暖橙色连帽外套、奶油色内搭、棕色工装裤与休闲鞋，右向四分之三视角，柔和 3D 卡通风格',
      kind: 0,
      library: '森林旅人',
    },
    {
      name: '小狐狸',
      raw: '一只会奔跑和跳跃的小狐狸',
      desc: '橙色毛发、奶油白胸毛和尾尖、深棕色爪子，四足结构，右向四分之三视角',
      kind: 1,
      library: '森林小狐狸',
    },
  ]
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (x) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[x],
    )
  let aStep = 0,
    aSample = 0,
    aChoice = null,
    aQuery = sample[0].raw,
    aSearch = false,
    aLibPick = null,
    aCandidates = false,
    aEnriched = false,
    aBusy = '',
    aToken = 0,
    aName = sample[0].name,
    aDesc = sample[0].raw,
    aItems = [],
    aItem = 0,
    aAdopt = false,
    aConfirm = false,
    aGeneration = 0,
    aPlay = true,
    aTime = 0,
    aLastTick = 0
  const aColors = ['经典暖橙', '暖杏色', '雾蓝色', '苔绿色']
  function currentAsset() {
    return sample[aSample]
  }
  function resetSettings() {
    aName = currentAsset().name
    aDesc = aQuery.trim() || currentAsset().raw
    aChoice = null
    aCandidates = false
    aEnriched = false
    aItems = []
    aAdopt = false
    aConfirm = false
    aGeneration = 0
  }
  function assetTask(label, fn) {
    if (aBusy) return
    aBusy = label
    let t = ++aToken
    renderAsset()
    timer = setTimeout(() => {
      if (t !== aToken) return
      aBusy = ''
      fn()
      renderAsset()
    }, 850)
  }
  function assetCancel() {
    ++aToken
    aBusy = ''
    renderAsset()
  }
  function aCanvas(v, k, pose = 'idle', more = '') {
    return `<canvas class="art aw-art" width="200" height="160" data-av="${v}" data-ak="${k}" data-ap="${pose}" ${more}></canvas>`
  }
  function aPaint() {
    $$('#assetPanel .aw-art').forEach((c) => {
      thumb(
        c,
        +c.dataset.av,
        +c.dataset.ak,
        c.dataset.ap || 'idle',
        +(c.dataset.phase || 0),
      )
      if (c.dataset.mirror === '1') {
        let ctx = c.getContext('2d')
        let temp = document.createElement('canvas')
        temp.width = c.width
        temp.height = c.height
        temp.getContext('2d').drawImage(c, 0, 0)
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.translate(c.width, 0)
        ctx.scale(-1, 1)
        ctx.drawImage(temp, 0, 0)
        ctx.restore()
      }
    })
  }
  function aStatus(i) {
    return i.status === 'saved'
      ? '已完成'
      : i.status === 'image'
        ? '待保存'
        : i.status === 'video'
          ? '待抽帧'
          : i.status === 'failed'
            ? '失败'
            : '待生成'
  }
  function aAdoptAsset(fromLibrary = false) {
    let s = currentAsset(),
      items = fromLibrary
        ? [
            {
              name: '默认造型',
              type: 'costume',
              status: 'saved',
              pose: 'idle',
            },
            {
              name: '默认动画',
              type: 'animation',
              status: 'saved',
              pose: 'idle',
              loop: true,
              frames: 12,
              start: 0,
              end: 5,
            },
          ]
        : aItems.filter((i) => i.status === 'saved')
    if (!items.some((i) => i.type === 'animation' && i.pose === 'idle'))
      items.push({
        name: '默认动画',
        type: 'animation',
        status: 'saved',
        pose: 'idle',
        loop: true,
        frames: 12,
        start: 0,
        end: 5,
      })
    let name = fromLibrary ? sample[aLibPick].library : aName.trim()
    let kind = fromLibrary ? sample[aLibPick].kind : s.kind
    let variant = fromLibrary ? 0 : aChoice
    aAdopt = { name, kind, variant, items, fromLibrary }
    aConfirm = false
    heroAdopt({ variant, kind, name, items })
    renderAsset()
  }
  function aReset() {
    ++aToken
    aBusy = ''
    aStep = 0
    aSearch = false
    aLibPick = null
    aQuery = currentAsset().raw
    resetSettings()
    renderAsset()
  }
  function aPrepare() {
    if (aChoice === null) return
    assetTask('正在准备角色内容清单', () => {
      aItems = [
        {
          name: '默认造型',
          type: 'costume',
          status: 'saved',
          pose: 'idle',
          desc: aDesc,
        },
        {
          name: '左向造型',
          type: 'costume',
          status: 'initial',
          pose: 'idle',
          mirror: true,
          desc: '保留角色外观与服装，朝向左侧。',
        },
        {
          name: '默认动画',
          type: 'animation',
          status: 'saved',
          pose: 'idle',
          desc: '原地轻微呼吸，头部稳定；与行走、跳跃共用角色母版和脚底锚点。',
          loop: true,
          frames: 12,
          start: 0,
          end: 5,
        },
        {
          name: '行走',
          type: 'animation',
          status: 'initial',
          pose: 'run',
          desc:
            currentAsset().kind === 1
              ? '四足依次落地、自然行走，固定视角与角色外观。'
              : '自然交替行走，固定视角与角色外观。',
          loop: true,
          start: 0,
          end: 5,
        },
        {
          name: '跳跃',
          type: 'animation',
          status: 'initial',
          pose: 'jump',
          desc: '完成一次起跳、腾空、落地动作，固定视角。',
          loop: false,
          start: 0,
          end: 5,
        },
      ]
      aItem = 0
      aStep = 2
      aTime = 0
    })
  }
  function aRenderContent(p) {
    let s = currentAsset(),
      i = aItems[aItem],
      saved = aItems.filter((x) => x.status === 'saved'),
      unfinished = aItems.filter((x) => x.status !== 'saved')
    if (!i) return
    let interval = i.end - i.start >= 2 ? 0.3 : 0.1
    let count = Math.ceil((i.end - i.start) / interval - 1e-8)
    let defaultItem = aItem === 0
    let preview =
      i.status === 'saved' || i.status === 'image' || i.status === 'video'
    p.innerHTML = `<div class="aw-topline"><div><span class="label">SPRITE CONTENT</span><strong>${esc(aName)} · 子素材编辑</strong></div><span class="chip">${saved.length} / ${aItems.length} 已完成</span></div><div class="aw-resource"><div class="aw-group"><span>Costume · 造型</span><button class="btn small ghost" data-add="costume" ${aBusy ? 'disabled' : ''}>＋</button></div><div class="aw-list">${aItems.map((x, n) => (x.type === 'costume' ? `<button class="aw-item ${n === aItem ? 'chosen' : ''}" data-child="${n}"><span>${esc(x.name)}</span><small>${aStatus(x)}</small></button>` : '')).join('')}</div><div class="aw-group"><span>Animation · 动画</span><button class="btn small ghost" data-add="animation" ${aBusy ? 'disabled' : ''}>＋</button></div><div class="aw-list">${aItems.map((x, n) => (x.type === 'animation' ? `<button class="aw-item ${n === aItem ? 'chosen' : ''}" data-child="${n}"><span>${esc(x.name)}</span><small>${aStatus(x)}</small></button>` : '')).join('') || '<span class="status">尚无动画</span>'}</div></div><div class="aw-detail"><div class="aw-topline"><b>${esc(i.name)}</b>${defaultItem ? '<span class="chip">基础形象 · 已保存</span>' : `<button class="btn small ghost" id="awRemove" ${aBusy ? 'disabled' : ''}>移除</button>`}</div>${defaultItem ? `<div class="aw-large">${aCanvas(aChoice, s.kind)}</div><p class="status">所选候选图已成为 Default Costume，后续子素材默认继承该参考图。</p>` : `<div class="aw-ref">${aCanvas(aChoice, s.kind)}<div><b>参考造型 · 默认</b><small>继承角色身份、柔和 3D 卡通风格和横版侧视</small></div></div><label class="label aw-field">名称<input id="awChildName" value="${esc(i.name)}" ${aBusy ? 'disabled' : ''}></label><label class="label aw-field">${i.type === 'animation' ? '动作描述' : '造型描述'}<textarea id="awChildDesc" rows="2" ${aBusy ? 'disabled' : ''}>${esc(i.desc)}</textarea></label>${i.type === 'animation' ? `<label class="aw-check"><input id="awLoop" type="checkbox" ${i.loop ? 'checked' : ''} ${aBusy ? 'disabled' : ''}>循环动画</label>` : `<label class="aw-check"><input id="awMirror" type="checkbox" ${i.mirror ? 'checked' : ''} ${aBusy ? 'disabled' : ''}>左向造型</label>`}<div class="row"><button class="btn small" id="awChildEnrich" ${aBusy ? 'disabled' : ''}>✳ 丰富提示词</button><span class="grow"></span><button class="btn ${preview ? '' : 'primary'} small" id="awChildGen" ${aBusy || !i.desc.trim() ? 'disabled' : ''}>${preview ? '重新生成' : i.type === 'animation' ? '生成动作视频' : '生成造型图片'}</button></div>${preview ? `<div class="aw-preview"><div class="aw-topline"><span class="label">${i.type === 'animation' ? (i.status === 'saved' ? '序列帧动画' : '动作视频预览 · 5s') : '造型预览'}</span><span class="chip">${i.type === 'animation' ? 'Veo · 模拟' : 'Nano Banana · 模拟'}</span></div><div class="aw-large">${aCanvas(aChoice, s.kind, i.pose, `${i.type === 'animation' ? 'data-live="1"' : ''} ${i.mirror ? 'data-mirror="1"' : ''}`)}</div>${i.type === 'animation' ? `<div class="row"><button class="btn small" id="awPlay">${aPlay ? 'Ⅱ 暂停' : '▶ 播放'}</button><span class="status" id="awClock">0.0s</span><span class="grow"></span><span class="status">${i.status === 'saved' ? i.frames + ' 帧 · 已保存' : '模拟视频'}</span></div>${i.status === 'video' ? `<div class="aw-timeline"><div class="aw-track"><i id="awSegment" style="left:${i.start * 20}%;width:${(i.end - i.start) * 20}%"></i><b id="awCursor"></b><button class="aw-marker" id="awStartMarker" aria-label="拖动截取起点" style="left:${i.start * 20}%"></button><button class="aw-marker" id="awEndMarker" aria-label="拖动截取终点" style="left:${i.end * 20}%"></button></div><div class="aw-range"><label>起点 <input id="awStart" type="number" min="0" max="4.9" step="0.1" value="${i.start}">s</label><label>终点 <input id="awEnd" type="number" min="0.1" max="5" step="0.1" value="${i.end}">s</label></div><div class="status" id="awFrameInfo">截取 ${(i.end - i.start).toFixed(1)}s · 自动间隔 ${Math.round(interval * 1000)}ms · 预计 ${count} 帧</div></div><button class="btn primary aw-full" id="awFinish" ${aBusy ? 'disabled' : ''}>抽帧并保存动画</button>` : `<div class="aw-frames">${Array.from({ length: Math.min(i.frames, 6) }, (_, n) => aCanvas(aChoice, s.kind, i.pose, `data-phase="${(i.start + n * interval) * 5}"`)).join('')}</div><p class="status">已构建 Costume 帧序列，可作为 Animation 使用。</p>`}` : i.status === 'image' ? `<button id="awFinish" class="btn primary aw-full" ${aBusy ? 'disabled' : ''}>保存造型</button>` : '<p class="status">已保存到当前角色草稿。</p>'}</div>` : `<div class="aw-empty">${i.type === 'animation' ? '动作视频尚未生成' : '造型图片尚未生成'}<small>当前只准备了生成设定，尚无可采用的素材。</small></div>`}`}</div><div class="aw-footer"><span class="status">${saved.filter((x) => x.type === 'costume').length} 个造型 · ${saved.filter((x) => x.type === 'animation').length} 个动画</span><button class="btn primary" id="awAdopt" ${aBusy ? 'disabled' : ''}>采用精灵</button></div>${aConfirm ? `<div class="aw-confirm"><b>采用已完成的内容？</b><p>${esc(unfinished.map((x) => x.name).join('、'))} 尚未完成，将不包含在本次采用中。</p><div class="row"><button class="btn" id="awContinue">继续添加</button><button class="btn primary" id="awUseAnyway">仍要采用</button></div></div>` : ''}`
    $$('[data-child]').forEach(
      (b) =>
        (b.onclick = () => {
          aItem = +b.dataset.child
          aTime = aItems[aItem].start || 0
          aPlay = true
          renderAsset()
        }),
    )
    $$('[data-add]').forEach(
      (b) =>
        (b.onclick = () => {
          let type = b.dataset.add,
            n = aItems.filter((x) => x.type === type).length + 1
          aItems.push({
            name: (type === 'costume' ? '新造型 ' : '新动画 ') + n,
            type,
            status: 'initial',
            pose: type === 'costume' ? 'idle' : 'run',
            desc:
              type === 'costume'
                ? '保留角色形象，新增侧视造型。'
                : '角色原地奔跑，固定视角。',
            loop: true,
            start: 0,
            end: 5,
          })
          aItem = aItems.length - 1
          renderAsset()
        }),
    )
    if ($('#awRemove'))
      $('#awRemove').onclick = () => {
        aItems.splice(aItem, 1)
        aItem = 0
        renderAsset()
      }
    function setChild(key, val) {
      i[key] = val
      if (key !== 'name' && i.status !== 'initial') {
        i.status = 'initial'
        const old = $('#assetPanel .aw-preview')
        if (old) old.remove()
        const item = $(`#assetPanel [data-child="${aItem}"] small`)
        if (item) item.textContent = '待生成'
        const gen = $('#awChildGen')
        if (gen)
          gen.textContent =
            i.type === 'animation' ? '生成动作视频' : '生成造型图片'
        aConfirm = false
        const cf = $('#assetPanel .aw-confirm')
        if (cf) cf.remove()
        const done = aItems.filter((x) => x.status === 'saved')
        $('#assetPanel .aw-topline .chip').textContent =
          `${done.length} / ${aItems.length} 已完成`
        $('#assetPanel .aw-footer .status').textContent =
          `${done.filter((x) => x.type === 'costume').length} 个造型 · ${done.filter((x) => x.type === 'animation').length} 个动画`
      }
      const gen = $('#awChildGen')
      if (gen) gen.disabled = !i.desc.trim()
    }
    if ($('#awChildName'))
      $('#awChildName').onchange = (e) => {
        let v = e.target.value.trim()
        if (!v || aItems.some((x) => x !== i && x.name === v)) {
          e.target.value = i.name
          return
        }
        i.name = v
        const item = $(`#assetPanel [data-child="${aItem}"] span`)
        if (item) item.textContent = v
        const label = $('#assetPanel .aw-detail > .aw-topline b')
        if (label) label.textContent = v
      }
    if ($('#awChildDesc'))
      $('#awChildDesc').oninput = (e) => setChild('desc', e.target.value)
    if ($('#awLoop'))
      $('#awLoop').onchange = (e) => setChild('loop', e.target.checked)
    if ($('#awMirror'))
      $('#awMirror').onchange = (e) => setChild('mirror', e.target.checked)
    if ($('#awChildEnrich'))
      $('#awChildEnrich').onclick = () =>
        assetTask('正在丰富子素材设置', () => {
          i.desc =
            i.desc.replace(/；继承默认造型.*$/, '') +
            '；继承默认造型的核心外观、项目风格与侧视视角。'
          i.status = 'initial'
        })
    if ($('#awChildGen'))
      $('#awChildGen').onclick = () => {
        i.status = 'initial'
        assetTask(
          i.type === 'animation'
            ? '正在生成动作视频（模拟）'
            : '正在生成造型图片（模拟）',
          () => {
            i.status = i.type === 'animation' ? 'video' : 'image'
            i.start = 0
            i.end = 5
            aTime = 0
            aPlay = true
          },
        )
      }
    if ($('#awFinish'))
      $('#awFinish').onclick = () =>
        assetTask(
          i.type === 'animation' ? '正在抽帧与构建动画' : '正在保存造型',
          () => {
            if (i.type === 'animation') {
              i.frames = Math.ceil(
                (i.end - i.start) / (i.end - i.start >= 2 ? 0.3 : 0.1) - 1e-8,
              )
              aTime = i.start
            }
            i.status = 'saved'
          },
        )
    if ($('#awPlay'))
      $('#awPlay').onclick = () => {
        if (!aPlay && aTime >= i.end) aTime = i.start
        aPlay = !aPlay
        $('#awPlay').textContent = aPlay ? 'Ⅱ 暂停' : '▶ 播放'
      }
    function updateRange() {
      let start = Number($('#awStart').value),
        end = Number($('#awEnd').value)
      if (!Number.isFinite(start) || !Number.isFinite(end)) return
      i.start = clamp(start, 0, 4.9)
      i.end = clamp(end, i.start + 0.1, 5)
      i.start = Math.round(i.start * 10) / 10
      i.end = Math.round(i.end * 10) / 10
      $('#awStart').value = i.start
      $('#awEnd').value = i.end
      aTime = i.start
      let d = i.end - i.start,
        iv = d >= 2 ? 0.3 : 0.1
      $('#awSegment').style.left = i.start * 20 + '%'
      $('#awSegment').style.width = d * 20 + '%'
      $('#awStartMarker').style.left = i.start * 20 + '%'
      $('#awEndMarker').style.left = i.end * 20 + '%'
      $('#awFrameInfo').textContent =
        `截取 ${d.toFixed(1)}s · 自动间隔 ${Math.round(iv * 1000)}ms · 预计 ${Math.ceil(d / iv - 1e-8)} 帧`
    }
    if ($('#awStart')) {
      $('#awStart').onchange = updateRange
      $('#awEnd').onchange = updateRange
      for (const [id, which] of [
        ['awStartMarker', 'start'],
        ['awEndMarker', 'end'],
      ]) {
        let marker = $('#' + id)
        marker.onpointerdown = (e) => {
          e.preventDefault()
          marker.setPointerCapture(e.pointerId)
          let adjust = (ev) => {
            let r = marker.parentElement.getBoundingClientRect(),
              v =
                Math.round(
                  clamp(((ev.clientX - r.left) / r.width) * 5, 0, 5) * 10,
                ) / 10
            if (which === 'start')
              $('#awStart').value = Math.min(v, i.end - 0.1).toFixed(1)
            else $('#awEnd').value = Math.max(v, i.start + 0.1).toFixed(1)
            updateRange()
          }
          marker.onpointermove = adjust
          marker.onpointerup = marker.onpointercancel = () => {
            marker.onpointermove = null
            marker.onpointerup = null
            marker.onpointercancel = null
          }
          adjust(e)
        }
      }
    }
    $('#awAdopt').onclick = () => {
      if (unfinished.length) {
        aConfirm = true
        renderAsset()
      } else aAdoptAsset()
    }
    if ($('#awContinue'))
      $('#awContinue').onclick = () => {
        aConfirm = false
        renderAsset()
      }
    if ($('#awUseAnyway')) $('#awUseAnyway').onclick = () => aAdoptAsset()
  }
  function renderAsset() {
    let s = currentAsset(),
      p = $('#assetPanel')
    $$('#assets .step').forEach((el, n) => {
      el.classList.toggle('active', n === aStep && !aAdopt)
      el.disabled = !!aBusy || !!aAdopt || n > aStep || n === aStep
    })
    if (aAdopt) {
      p.innerHTML = `<div class="aw-success"><span class="aw-checkmark">✓</span><b>已添加到项目</b><p>${esc(aAdopt.name)} · ${aAdopt.fromLibrary ? '素材库复用' : 'AI 生成素材'}</p></div><div class="aw-large">${aCanvas(aAdopt.variant, aAdopt.kind)}</div><div class="setting">${aAdopt.items.map((i) => `<div><span>${i.type === 'animation' ? 'Animation' : 'Costume'}</span><b>${esc(i.name)}${i.frames ? ' · ' + i.frames + ' 帧' : ''}</b></div>`).join('')}</div><div class="info">${aAdopt.fromLibrary ? '已复用现有素材，无需生成。' : '只采用已保存的素材。生成素材可记录采用并沉淀到公共库（此处仅本地演示）。'}</div><button class="btn primary aw-full" id="awReset">继续添加素材</button>`
      $('#awReset').onclick = aReset
      aPaint()
      return
    }
    if (aStep === 0) {
      let hits = aSearch
        ? sample
            .map((x, n) => ({ ...x, n }))
            .filter(
              (x) =>
                aQuery.includes(x.name) ||
                aQuery.includes(x.library) ||
                aQuery.includes(['探险', '狐狸'][x.n]),
            )
        : sample.map((x, n) => ({ ...x, n }))
      p.innerHTML = `<span class="label">添加精灵 · Public Asset Library</span><div class="context"><span class="chip">Forest Adventure</span><span class="chip">3D 卡通</span><span class="chip">横版侧视</span></div><div class="choice-row">${sample.map((x, n) => `<button class="btn ${n === aSample ? 'chosen' : ''}" data-sample="${n}">${x.name}</button>`).join('')}</div><div class="aw-search"><input id="awQuery" value="${esc(aQuery)}" aria-label="素材搜索"><button class="btn primary small" id="awSearch">搜索</button></div><div class="aw-topline aw-spaced"><b>${aSearch ? '相关素材' : '公共素材库'}</b><span class="status">${hits.length} 个本地样例</span></div><div class="candidate-grid">${hits.map((x) => `<button class="pick ${aLibPick === x.n ? 'chosen' : ''}" data-library="${x.n}">${aCanvas(0, x.kind)}<b>${x.library}</b><small>已有素材 · 可复用</small></button>`).join('') || '<p class="status">未找到匹配素材。</p>'}</div>${aLibPick !== null ? `<button class="btn aw-full" id="awLibraryUse">直接采用 ${sample[aLibPick].library}</button>` : ''}<div class="aw-call"><div><b>还没找到合适的精灵？</b><small>带入搜索描述，按当前项目设定生成。</small></div><button id="awGenerate" class="btn primary small">✳ AI 生成</button></div>`
      $$('[data-sample]').forEach(
        (b) =>
          (b.onclick = () => {
            aSample = +b.dataset.sample
            aQuery = currentAsset().raw
            aSearch = false
            aLibPick = null
            resetSettings()
            renderAsset()
          }),
      )
      $('#awQuery').oninput = (e) => (aQuery = e.target.value)
      $('#awSearch').onclick = () => {
        aSearch = true
        aLibPick = null
        renderAsset()
      }
      $('#awQuery').onkeydown = (e) => {
        if (e.key === 'Enter') $('#awSearch').click()
      }
      $$('[data-library]').forEach(
        (b) =>
          (b.onclick = () => {
            aLibPick = +b.dataset.library
            renderAsset()
          }),
      )
      if ($('#awLibraryUse'))
        $('#awLibraryUse').onclick = () => aAdoptAsset(true)
      $('#awGenerate').onclick = () => {
        let n = ['探险', '狐狸'].findIndex((x) => aQuery.includes(x))
        if (n >= 0) aSample = n
        resetSettings()
        aStep = 1
        renderAsset()
      }
    } else if (aStep === 1) {
      p.innerHTML = `<span class="label">Sprite Setting · 精灵设置</span><div class="context"><span class="chip">Character Sprite</span><span class="chip">3D 卡通 · 项目继承</span><span class="chip">横版侧视</span></div><label class="label aw-field">名称<input id="awName" value="${esc(aName)}" ${aBusy ? 'disabled' : ''}></label><label class="label aw-field">素材描述<textarea id="awDesc" rows="3" ${aBusy ? 'disabled' : ''}>${esc(aDesc)}</textarea></label><div class="row"><button id="awEnrich" class="btn small" ${aBusy ? 'disabled' : ''}>✳ 丰富提示词</button><span class="grow"></span><button id="awImages" class="btn primary small" ${aBusy || !aDesc.trim() ? 'disabled' : ''}>${aCandidates ? '重新生成 4 张' : '生成 4 张形象'}</button></div>${aEnriched ? '<p class="status aw-spaced">已按项目风格、角色类别及视角补充描述，可继续编辑。</p>' : ''}<div class="aw-topline aw-spaced"><b>Default Costume · 默认造型</b><span class="status">${aCandidates ? '选择一张' : '等待生成'}</span></div>${
        aCandidates
          ? `<div class="aw-candidates">${aColors
              .map((x, n) => {
                let v = (n + aGeneration) % 4
                return `<button class="pick ${aChoice === v ? 'chosen' : ''}" data-pick="${v}" ${aBusy ? 'disabled' : ''}>${aCanvas(v, s.kind)}<b>${x === aColors[v] ? x : aColors[v]}</b><small>${aChoice === v ? '✓ 已选择' : '候选 ' + (n + 1)}</small></button>`
              })
              .join('')}</div>`
          : '<div class="aw-empty">尚未生成候选形象<small>丰富提示词仅补全设置，生成图像需要单独发起。</small></div>'
      }<div class="aw-footer"><span class="status">${aChoice === null ? '选择基础形象后继续' : '已选定默认造型'}</span><button class="btn primary" id="awNext" ${aBusy || aChoice === null ? 'disabled' : ''}>下一步 →</button></div>`
      $('#awName').onchange = (e) => {
        aName = e.target.value.trim() || s.name
        e.target.value = aName
      }
      $('#awDesc').oninput = (e) => {
        aDesc = e.target.value
        if (aCandidates) {
          aCandidates = false
          aChoice = null
          const grid = $('#assetPanel .aw-candidates')
          if (grid)
            grid.outerHTML =
              '<div class="aw-empty">设定已修改，请重新生成候选图</div>'
          $('#awNext').disabled = true
          $('#awImages').textContent = '生成 4 张形象'
        }
        aEnriched = false
        $('#awImages').disabled = !aDesc.trim()
      }
      $('#awEnrich').onclick = () =>
        assetTask('正在丰富精灵设置（模拟）', () => {
          aDesc = aDesc.includes(s.desc)
            ? aDesc
            : aDesc.trim() + '。' + s.desc + '。保留统一项目风格与视角。'
          aEnriched = true
          aCandidates = false
          aChoice = null
        })
      $('#awImages').onclick = () => {
        aChoice = null
        assetTask('正在生成四张候选图（模拟）', () => {
          if (aCandidates) aGeneration = (aGeneration + 1) % 4
          aCandidates = true
        })
      }
      $$('[data-pick]').forEach(
        (b) =>
          (b.onclick = () => {
            aChoice = +b.dataset.pick
            renderAsset()
          }),
      )
      $('#awNext').onclick = aPrepare
    } else aRenderContent(p)
    if (aBusy) {
      let busy = document.createElement('div')
      busy.className = 'aw-busy'
      busy.innerHTML = `<span class="aw-spinner"></span><span>${esc(aBusy)}</span><button class="btn small" id="awCancel">取消</button>`
      p.prepend(busy)
      $('#awCancel').onclick = assetCancel
      p.querySelectorAll('button:not(#awCancel),input,textarea').forEach(
        (el) => (el.disabled = true),
      )
    }
    aPaint()
  }
  $$('#assets .step').forEach(
    (el) =>
      (el.onclick = () => {
        let n = +el.dataset.step
        if (n < aStep && !aBusy && !aAdopt) {
          if (n === 0) {
            aStep = 0
            resetSettings()
          } else {
            aStep = 1
            aItems = []
            aConfirm = false
          }
          renderAsset()
        }
      }),
  )
  renderAsset()
  function assetTick(t) {
    if (aStep !== 2 || aAdopt || !aItems[aItem]) return
    let i = aItems[aItem]
    if (!['video', 'saved'].includes(i.status) || i.type !== 'animation') return
    let c = $('#assetPanel [data-live]')
    if (!c) return
    let dt = Math.min(0.1, Math.max(0, (t - aLastTick) / 1000))
    aLastTick = t
    if (aPlay) {
      aTime += dt
      if (aTime >= i.end) {
        if (i.status === 'video' || i.loop) aTime = i.start
        else {
          aTime = i.end
          aPlay = false
          if ($('#awPlay')) $('#awPlay').textContent = '▶ 播放'
        }
      }
    }
    let at = aTime
    if (i.status === 'saved' && i.pose !== 'idle') {
      let interval = i.end - i.start >= 2 ? 0.3 : 0.1
      at = i.start + Math.floor((aTime - i.start) / interval) * interval
    }
    thumb(c, aChoice, currentAsset().kind, i.pose, at * 5)
    if ($('#awClock')) $('#awClock').textContent = aTime.toFixed(1) + 's'
    if ($('#awCursor')) $('#awCursor').style.left = aTime * 20 + '%'
  }

  const copC = $('#copCanvas').getContext('2d')
  let copMode = 'learn',
    hint = 0,
    copTarget = 0,
    copPos = 0,
    copResult = null
  const initialCode = 'onStart => {\n  move 10\n}'
  const correctCode = 'onStart => {\n  for range 5 {\n    move 10\n  }\n}'
  const hints = [
    '观察现有代码：move 10 只执行一次，角色会走多远？',
    '同一个动作需要重复执行时，可以考虑循环结构。',
    '试试 for range 5 { ... }，把 move 10 放在循环体中。',
  ]
  function parseCode(src) {
    let m = src.trim().match(/^onStart\s*=>\s*\{([\s\S]*)\}$/)
    if (!m)
      return { error: '示例仅支持 onStart 事件与 move / for range 语句。' }
    let body = m[1].trim(),
      loop = body.match(/^for\s+range\s+(\d+)\s*\{\s*move\s+(\d+)\s*\}$/)
    if (loop) {
      let n = +loop[1],
        d = +loop[2]
      if (n > 20 || d > 100)
        return { error: '本演示范围：循环次数 0–20，移动距离 0–100。' }
      return { dist: n * d, loop: true, correct: n === 5 && d === 10 }
    }
    let seq = body
      .split(/\n|;/)
      .map((x) => x.trim())
      .filter(Boolean)
    if (!seq.length || seq.some((x) => !/^move\s+\d+$/.test(x)))
      return { error: '代码格式未识别，请使用 move 10 或 for range 5。' }
    let dist = seq.reduce((sum, x) => sum + Number(x.split(/\s+/)[1]), 0)
    return { dist, loop: false, correct: false }
  }
  function updateCop() {
    let msg = '',
      status = ''
    if (copResult?.error) {
      msg = copResult.error
      status = '格式未通过'
    } else if (copResult?.correct) {
      msg = '任务完成！角色到达终点，并使用循环结构完成了重复移动。'
      status = '✓ 验证通过'
    } else if (copMode === 'help') {
      msg =
        '当前任务需要重复移动 5 次。可以用 for range 5 包裹 move 10，减少重复代码。'
      if (copResult) status = '待修正'
    } else {
      msg =
        (copResult
          ? `已移动 ${copResult.dist} 步。${copResult.dist === 50 ? '距离正确，还需使用循环。' : '目标为 50 步。'} `
          : '') + hints[hint]
      if (copResult) status = '继续尝试'
    }
    $('#copMsg').textContent = msg
    $('#copStatus').textContent = status
    let b = $('#copAction')
    b.textContent =
      copMode === 'help'
        ? '应用代码建议'
        : hint < 2
          ? '获取进一步提示'
          : '插入循环示例'
    b.disabled = !!copResult?.correct
    $$('[data-cop]').forEach((x) =>
      x.classList.toggle('active', x.dataset.cop === copMode),
    )
  }
  $$('[data-cop]').forEach(
    (b) =>
      (b.onclick = () => {
        copMode = b.dataset.cop
        hint = 0
        updateCop()
      }),
  )
  $('#copAction').onclick = () => {
    if (copMode === 'help' || hint === 2) {
      $('#copCode').value = correctCode
      copResult = null
      copPos = copTarget = 0
      $('#copProgress').textContent = '0 / 50 步'
      updateCop()
    } else {
      hint++
      updateCop()
    }
  }
  $('#copRun').onclick = () => {
    copResult = parseCode($('#copCode').value)
    copPos = 0
    copTarget = copResult.error ? 0 : copResult.dist
    $('#copProgress').textContent = `${copTarget} / 50 步`
    updateCop()
  }
  $('#copCode').oninput = () => {
    copResult = null
    copPos = copTarget = 0
    $('#copProgress').textContent = '0 / 50 步'
    updateCop()
  }
  $('#copReset').onclick = () => {
    $('#copCode').value = initialCode
    copResult = null
    copPos = copTarget = 0
    hint = 0
    $('#copProgress').textContent = '0 / 50 步'
    updateCop()
  }
  updateCop()
  function drawCop(t, dt) {
    let g = scenery(copC, 480, 150, 0)
    copPos = Math.min(copTarget, copPos + dt * COP_WALK_SPEED)
    let x = 35 + clamp(copPos, 0, 50) * 8
    rect(copC, 35, g - 4, 400, 2, '#e5dbac')
    for (let i = 0; i <= 5; i++) {
      let xx = 35 + i * 80
      rect(copC, xx, g - 6, 2, 8, '#f7e4ac')
      copC.font = '10px monospace'
      copC.fillStyle = '#f9edc9'
      copC.fillText(String(i * 10), xx - 6, g + 14)
    }
    rect(copC, 435, g - 56, 2, 56, '#e6e0bc')
    poly(
      copC,
      [
        [437, g - 56],
        [460, g - 50],
        [437, g - 44],
      ],
      '#e7a45f',
    )
    sprite(copC, x, g, 1.45, 0, copPos < copTarget ? 'run' : 'idle', t / 80)
  }

  const quickC = $('#quickCanvas').getContext('2d')
  let view = 'stage',
    tool = 'none',
    q = { x: 0, y: 0, size: 100, heading: 90, layer: 'front' },
    undo = [],
    selected = true,
    drag = null
  const defaults = () => ({
    x: 0,
    y: 0,
    size: 100,
    heading: 90,
    layer: 'front',
  })
  function saveQ() {
    undo.push({ ...q })
    if (undo.length > 60) undo.shift()
    $('#quickUndo').disabled = false
  }
  function updateQ(p) {
    saveQ()
    Object.assign(q, p)
    renderFields()
    drawQuick()
  }
  function quickXY() {
    return [
      240 + q.x,
      view === 'map' ? 135 - q.y : Math.round(270 * 0.87) - q.y,
    ]
  }
  function bbox() {
    let [x, y] = quickXY(),
      s = (1.8 * q.size) / 100
    let a = ((q.heading - 90) * Math.PI) / 180,
      cs = Math.cos(a),
      sn = Math.sin(a)
    let pts = [
      [-13, -63],
      [13, -63],
      [-13, 1],
      [13, 1],
    ].map(([u, v]) => [x + s * (u * cs - v * sn), y + s * (u * sn + v * cs)])
    return {
      x,
      y,
      top: Math.min(...pts.map((p) => p[1])),
      left: Math.min(...pts.map((p) => p[0])),
      right: Math.max(...pts.map((p) => p[0])),
      bottom: Math.max(...pts.map((p) => p[1])),
      s,
    }
  }
  const tools = [
    ['position', '✥', '位置'],
    ['rotation', '⟳', '朝向'],
    ['size', '⛶', '大小'],
    ['layer', '▱', '层级'],
  ]
  function renderTools() {
    $('#quickTools').innerHTML = tools
      .map(
        ([k, i, n]) =>
          `<button class="tool ${tool === k ? 'active' : ''}" data-tool="${k}" ${selected ? '' : 'disabled'}><span class="symbol">${i}</span>${n}</button>`,
      )
      .join('')
    $$('[data-tool]').forEach(
      (b) =>
        (b.onclick = () => {
          tool = tool === b.dataset.tool ? 'none' : b.dataset.tool
          renderTools()
          renderFields()
        }),
    )
  }
  function field(key, label, min, max) {
    return `<label class="field">${label}<input type="number" min="${min}" max="${max}" value="${q[key]}" data-q="${key}"></label>`
  }
  function renderFields() {
    let f = $('#quickFields')
    if (!selected || tool === 'none')
      f.innerHTML = `<span class="status">${selected ? '选中角色后，点击快捷图标直接查看或修改属性。' : '点击角色以选中并打开快捷操作。'}</span>`
    else if (tool === 'position')
      f.innerHTML =
        field('x', 'X', -200, 200) +
        field('y', 'Y', -100, 150) +
        '<span class="status">精确坐标</span>'
    else if (tool === 'rotation')
      f.innerHTML =
        field('heading', 'Heading', -180, 180) +
        '<span class="status">角度 °</span>'
    else if (tool === 'size')
      f.innerHTML =
        field('size', 'Size', 30, 180) + '<span class="status">%</span>'
    else
      f.innerHTML = `<button class="btn small ${q.layer === 'front' ? 'primary' : ''}" data-layer="front">移至前层</button><button class="btn small ${q.layer === 'back' ? 'primary' : ''}" data-layer="back">移至后层</button>`
    $$('[data-q]').forEach((i) => {
      i.onchange = () => {
        let v = Number(i.value)
        if (!Number.isFinite(v) || i.value === '') {
          i.value = q[i.dataset.q]
          return
        }
        updateQ({ [i.dataset.q]: clamp(v, +i.min, +i.max) })
      }
    })
    $$('[data-layer]').forEach(
      (b) => (b.onclick = () => updateQ({ layer: b.dataset.layer })),
    )
    $('#quickUndo').disabled = undo.length === 0
  }
  let quickIdleLast = -Infinity
  function tickQuickIdle(t) {
    const el = $('#quickCanvas')
    if (el && el.getClientRects().length && t - quickIdleLast >= 1000 / 12) {
      quickIdleLast = t
      drawQuick()
    }
  }
  function drawQuick() {
    const c = quickC
    scenery(c, 480, 270, 0, view === 'map')
    let [x, y] = quickXY(),
      b = bbox()
    let cy = view === 'map' ? 155 : Math.round(270 * 0.87)
    let cx = 282
    if (q.layer === 'front') crate(c, cx, cy)
    sprite(c, x, y, b.s, 0, 'idle', 0, q.heading - 90)
    if (q.layer === 'back') crate(c, cx, cy)
    if (selected) {
      c.save()
      c.strokeStyle = '#078f9b'
      c.lineWidth = 1.6
      c.strokeRect(b.left, b.top, b.right - b.left, b.bottom - b.top)
      ;[
        [b.left, b.top],
        [b.right, b.top],
        [b.left, b.bottom],
        [b.right, b.bottom],
      ].forEach(([xx, yy]) => {
        rect(c, xx - 3, yy - 3, 7, 7, '#078f9b')
        rect(c, xx - 2, yy - 2, 5, 5, '#fff')
      })
      c.restore()
      rect(
        c,
        clamp(x - 31, 0, 415),
        Math.max(2, b.top - 20),
        62,
        14,
        '#173d40dd',
      )
      c.fillStyle = 'white'
      c.font = '10px monospace'
      c.fillText('Explorer', clamp(x - 25, 5, 420), Math.max(12, b.top - 10))
    }
    if (view === 'map') {
      c.fillStyle = '#56756c'
      c.font = '10px monospace'
      c.fillText('Camera viewport', 70, 29)
    }
  }
  function coords(e) {
    let r = $('#quickCanvas').getBoundingClientRect()
    return [
      ((e.clientX - r.left) * 480) / r.width,
      ((e.clientY - r.top) * 270) / r.height,
    ]
  }
  $('#quickCanvas').addEventListener('pointerdown', (e) => {
    let [x, y] = coords(e),
      b = bbox(),
      hit =
        x >= b.left - 8 &&
        x <= b.right + 8 &&
        y >= b.top - 8 &&
        y <= b.bottom + 8
    if (!hit) {
      selected = false
      tool = 'none'
      renderTools()
      renderFields()
      drawQuick()
      return
    }
    let resize =
      selected &&
      [
        [b.left, b.top],
        [b.right, b.top],
        [b.left, b.bottom],
        [b.right, b.bottom],
      ].some(([xx, yy]) => Math.hypot(x - xx, y - yy) < 12)
    selected = true
    drag = { x, y, q: { ...q }, resize, changed: false }
    $('#quickCanvas').setPointerCapture(e.pointerId)
    renderTools()
    renderFields()
    drawQuick()
  })
  $('#quickCanvas').addEventListener('pointermove', (e) => {
    if (!drag) return
    let [x, y] = coords(e),
      dx = x - drag.x,
      dy = y - drag.y
    if (!drag.changed && Math.hypot(dx, dy) < 2) return
    if (!drag.changed) {
      saveQ()
      drag.changed = true
      tool = drag.resize ? 'size' : 'position'
      renderTools()
    }
    if (drag.resize) {
      let [cx, cy] = quickXY(),
        orig = Math.max(10, Math.hypot(drag.x - cx, drag.y - cy))
      q.size = Math.round(
        clamp((drag.q.size * Math.hypot(x - cx, y - cy)) / orig, 30, 180),
      )
    } else {
      q.x = Math.round(clamp(drag.q.x + dx, -200, 200))
      q.y = Math.round(clamp(drag.q.y - dy, -100, 150))
    }
    renderFields()
    drawQuick()
  })
  function endDrag() {
    drag = null
  }
  $('#quickCanvas').addEventListener('pointerup', endDrag)
  $('#quickCanvas').addEventListener('pointercancel', endDrag)
  $('#viewMode').onclick = () => {
    view = view === 'stage' ? 'map' : 'stage'
    $('#viewMode').textContent = view === 'stage' ? '地图编辑' : '舞台预览'
    $('#quickLabel').textContent =
      (view === 'stage' ? 'STAGE' : 'MAP') + ' / 角色配置'
    drawQuick()
  }
  $('#quickUndo').onclick = () => {
    if (undo.length) q = undo.pop()
    renderFields()
    drawQuick()
  }
  $('#quickReset').onclick = () => {
    saveQ()
    q = defaults()
    selected = true
    tool = 'none'
    renderTools()
    renderFields()
    drawQuick()
  }
  renderTools()
  renderFields()
  drawQuick()
  const remixC = $('#remixCanvas').getContext('2d')
  let copy = null,
    savedCopy = null,
    remixStart = -10000
  function updateRemix() {
    let c = !!copy
    $('#releaseTitle').textContent = c
      ? 'My Forest Adventure · Project'
      : 'Forest Adventure · Release v1.0'
    $('#releaseStatus').textContent = c ? '独立副本' : '公开版本'
    $('#remixLabel').textContent = c ? 'REMIX / EDITABLE' : 'ORIGINAL / RELEASE'
    $('#remixCreate').textContent = c
      ? '返回原作品'
      : savedCopy
        ? '打开 Remix 副本'
        : '⑂ Remix 作品'
    $('#remixFields').innerHTML = c
      ? `<label class="field">跳跃高度 <input id="remixHeight" type="number" min="30" max="150" value="${copy.height}"></label><label class="field"><input type="checkbox" id="remixFollow" ${copy.follow ? 'checked' : ''} style="width:auto">镜头跟随</label><span class="status">来源：Release v1.0</span>`
      : '<span>体验已发布作品，再创建自己的独立副本。</span>'
    if (c) {
      $('#remixHeight').onchange = (e) => {
        copy.height = clamp(Number(e.target.value) || 70, 30, 150)
        e.target.value = copy.height
      }
      $('#remixFollow').onchange = (e) => (copy.follow = e.target.checked)
    }
  }
  $('#remixCreate').onclick = () => {
    if (copy) {
      savedCopy = copy
      copy = null
    } else {
      copy = savedCopy || { height: 70, follow: false }
    }
    remixStart = -10000
    updateRemix()
  }
  $('#remixPlay').onclick = () => (remixStart = performance.now())
  function drawRemix(t) {
    let elapsed = remixStart < 0 ? 0 : Math.max(0, (t - remixStart) / 1000),
      j =
        remixStart < 0
          ? { pose: 'idle', y: 0 }
          : jumpSample(elapsed, 0.79, copy?.height ?? 70)
    let a = clamp((elapsed - JUMP_PREP) / 0.79, 0, 1),
      h = j.y,
      x = 120 + a * 120,
      cam = copy?.follow ? a * 85 : 0
    let g = scenery(remixC, 480, 270, cam)
    crate(remixC, 290 - cam, g)
    if (h > 0) shadow(remixC, x - cam, g + 1, 19, 3, 0.15)
    sprite(
      remixC,
      x - cam,
      g - h,
      1.8,
      0,
      j.pose,
      j.pose === 'jump' ? j : t / 85,
    )
  }
  updateRemix()
  $$('[data-edit]').forEach(
    (b) =>
      (b.onclick = () => {
        $$('[data-edit]').forEach((t) => t.classList.toggle('active', t === b))
        $('#quickView').classList.toggle('hidden', b.dataset.edit !== 'quick')
        $('#remixView').classList.toggle('hidden', b.dataset.edit !== 'remix')
      }),
  )

  let last = 0,
    raf = 0
  function frame(t) {
    const dt = Math.min(0.04, Math.max(0, (t - last) / 1000))
    last = t
    if (visible.has(hosts[0])) gameDraw(t, dt)
    if (visible.has(hosts[1])) assetTick(t)
    if (visible.has(hosts[2])) drawCop(t, dt)
    if (visible.has(hosts[3])) {
      if (copyVisible()) drawRemix(t)
      else tickQuickIdle(t)
    }
    idlePreviews(
      t,
      $$('canvas').filter(
        (c) =>
          !c.closest('[data-hero-item]') ||
          heroTab !== 'Costumes' ||
          !heroItems('costume')[+c.closest('[data-hero-item]').dataset.heroItem]
            ?.mirror,
      ),
    )
    raf = visible.size ? requestAnimationFrame(frame) : 0
  }
  function copyVisible() {
    return !$('#remixView').classList.contains('hidden')
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    if (!visible.has(hosts[0])) game.keys.clear()
    if (!raf && visible.size) raf = requestAnimationFrame(frame)
  })
  const sizing = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (target === hosts[0]) {
        hero.style.setProperty('--scale', String((contentRect.width - 2) / 672))
        continue
      }
      target.parentElement.style.setProperty(
        '--lab-height',
        contentRect.height + 'px',
      )
    }
  })
  hosts.forEach((host) => {
    observer.observe(host)
    sizing.observe(host)
  })
  return () => {
    sizing.disconnect()
    observer.disconnect()
    events.abort()
    clearTimeout(timer)
    cancelAnimationFrame(raf)
    roots.forEach((root) => root.replaceChildren())
  }
}
