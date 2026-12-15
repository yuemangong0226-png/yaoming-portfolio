import walkBoy from './walkBoy.webp'
import walkFox from './walkFox.webp'
import idleBoy from './idleBoy.webp'
import idleFox from './idleFox.webp'
import jumpBoy from './jumpBoy.webp'
import jumpFox from './jumpFox.webp'
export function forest(redraw, signal) {
  function syncRedrawAll() {
    if (!signal.aborted) redraw()
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

  const palettes = [
    ['#716d59', '#d9c8ac', '#e4d0b1', '#657569'],
    ['#a77560', '#dcb49c', '#ecd6bc', '#63747a'],
    ['#667d91', '#c0cddd', '#e1d4be', '#77766f'],
    ['#617c68', '#b6c5a5', '#e7d9bf', '#6b685b'],
  ]
  function rect(c, x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function poly(c, pts, col) {
    c.fillStyle = col
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    c.fill()
  }
  function rnd(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
  }
  function grad(c, x, y, x2, y2, stops) {
    let g = c.createLinearGradient(x, y, x2, y2)
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v))
    return g
  }
  function oval(c, x, y, rx, ry, fill, angle = 0) {
    c.beginPath()
    c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
  }
  function ball(c, x, y, rx, ry, colors, angle = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(rx, ry)
    let g = c.createRadialGradient(-0.34, -0.43, 0.03, 0.07, 0.1, 1.05)
    g.addColorStop(0, colors[0])
    g.addColorStop(0.48, colors[1])
    g.addColorStop(1, colors[2])
    oval(c, 0, 0, 1, 1, g)
    c.restore()
  }
  function round(c, x, y, w, h, r, fill) {
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
    c.fillStyle = fill
    c.fill()
  }
  function shape(c, fill, fn) {
    c.beginPath()
    fn(c)
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  function line(c, x, y, x2, y2, col, w = 1) {
    c.strokeStyle = col
    c.lineWidth = w
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x2, y2)
    c.stroke()
  }
  function shadow(c, x, y, rx, ry, opacity = 0.22) {
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    let g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, `rgba(65,67,44,${opacity})`)
    g.addColorStop(1, 'rgba(65,67,44,0)')
    oval(c, 0, 0, 1, 1, g)
    c.restore()
  }
  const sceneCache = new Map()
  function scenery(c, w, h, cam = 0, map = false) {
    const ground = Math.round(h * (map ? 0.82 : 0.87)),
      key = [w, h, Math.round(cam / 3) * 3, map].join('/')
    let cached = sceneCache.get(key)
    if (cached) {
      c.drawImage(cached, 0, 0, w, h)
      return ground
    }
    const surface = document.createElement('canvas')
    surface.width = w * 2
    surface.height = h * 2
    const p = surface.getContext('2d')
    p.scale(2, 2)
    const r = rnd(237),
      off = Math.round(cam / 3) * 3
    if (map) {
      rect(p, 0, 0, w, h, grad(p, 0, 0, 0, h, ['#f5f3e9', '#e3e9db']))
      p.strokeStyle = '#d5dccf'
      p.lineWidth = 0.6
      for (let i = 0; i < w; i += 20) line(p, i, 0, i, h, '#d5dccf', 0.65)
      for (let j = 0; j < h; j += 20) line(p, 0, j, w, j, '#d5dccf', 0.65)
      round(p, 66, 35, w - 132, h - 70, 9, '#c5d9c65c')
      p.save()
      p.strokeStyle = '#759a88'
      p.setLineDash([5, 4])
      p.strokeRect(65, 35, w - 130, h - 70)
      p.restore()
      line(p, w / 2, 0, w / 2, h, '#a9bba6', 1)
      line(p, 0, h / 2, w, h / 2, '#a9bba6', 1)
      if (sceneCache.size > 50) sceneCache.clear()
      sceneCache.set(key, surface)
      c.drawImage(surface, 0, 0, w, h)
      return ground
    }
    p.save()
    p.scale(w / 520, h / 280)
    rect(
      p,
      0,
      0,
      520,
      280,
      grad(p, 0, 0, 0, 280, ['#76bad8', '#b9e0e7', '#e1e9c3']),
    )
    let light = p.createRadialGradient(289, 48, 7, 289, 48, 145)
    light.addColorStop(0, '#fffad3b0')
    light.addColorStop(0.5, '#fff8d52c')
    light.addColorStop(1, '#fff8d500')
    rect(p, 0, 0, 520, 280, light)
    oval(p, 285, 51, 17, 17, '#fff8ca')
    function softCloud(x, y, s) {
      p.save()
      p.translate(x, y)
      p.scale(s, s)
      shape(p, grad(p, 0, -20, 0, 10, ['#f8f9e8', '#d2edf0']), (q) => {
        q.moveTo(-38, 5)
        q.quadraticCurveTo(-34, -3, -23, -2)
        q.quadraticCurveTo(-17, -15, -5, -9)
        q.bezierCurveTo(5, -23, 22, -17, 24, -5)
        q.quadraticCurveTo(36, -6, 42, 5)
        q.closePath()
      })
      p.restore()
    }
    softCloud(171 - off * 0.09, 73, 0.8)
    softCloud(400 - off * 0.07, 65, 0.65)
    softCloud(483 - off * 0.05, 104, 0.55)
    const ranges = [
      {
        pts: [
          [-20, 152],
          [45, 107],
          [96, 138],
          [167, 82],
          [235, 142],
          [311, 92],
          [374, 132],
          [453, 76],
          [554, 142],
        ],
        col: ['#a7d1da', '#83b9c5'],
        base: 201,
      },
      {
        pts: [
          [-20, 177],
          [64, 130],
          [111, 153],
          [201, 104],
          [265, 150],
          [337, 115],
          [409, 159],
          [488, 119],
          [560, 155],
        ],
        col: ['#8dbac2', '#68a3ad'],
        base: 216,
      },
      {
        pts: [
          [-20, 194],
          [57, 156],
          [135, 190],
          [224, 147],
          [290, 184],
          [379, 140],
          [449, 181],
          [553, 149],
        ],
        col: ['#74a7a6', '#55948d'],
        base: 229,
      },
    ]
    ranges.forEach((m, i) => {
      const o = off * (0.1 + i * 0.08)
      shape(p, grad(p, 0, 85, 0, 230, m.col), (q) => {
        q.moveTo(-70, 280)
        m.pts.forEach(([x, y]) => q.lineTo(x - o, y))
        q.lineTo(580, 280)
      })
      if (i < 2)
        m.pts.forEach(([x, y], j) => {
          if (j % 2 === 1 && j < m.pts.length - 1)
            poly(
              p,
              [
                [x - o, y],
                [x - o + 14, y + 29],
                [m.pts[j + 1][0] - o, m.pts[j + 1][1]],
                [x - o + 4, y + 62],
              ],
              i ? '#6ea8b154' : '#c8e2e54d',
            )
        })
    })
    function fir(x, y, s, far) {
      p.save()
      p.translate(x, y)
      p.scale(s, s)
      round(p, -3, -34, 6, 34, 2, far ? '#628d85' : '#826d4f')
      const cols = far
        ? ['#8cbdad', '#629b94', '#528b89']
        : ['#99bb8a', '#5c967e', '#367966']
      for (let j = 0; j < 3; j++) {
        let ww = 24 - j * 5,
          yy = -30 - j * 16
        shape(p, grad(p, -ww, yy - 27, ww, yy + 11, cols), (q) => {
          q.moveTo(0, yy - 35)
          q.quadraticCurveTo(ww * 0.32, yy - 15, ww * 0.82, yy - 2)
          q.quadraticCurveTo(ww + 5, yy + 9, ww * 0.48, yy + 10)
          q.quadraticCurveTo(0, yy + 17, -ww * 0.8, yy + 8)
          q.quadraticCurveTo(-ww - 2, yy + 5, -ww * 0.63, yy - 7)
          q.quadraticCurveTo(-ww * 0.24, yy - 18, 0, yy - 35)
        })
      }
      p.restore()
    }
    for (let i = -1; i < 19; i++) {
      let x = i * 35 - ((off * 0.2) % 35)
      fir(x, 208 + Math.sin(i * 1.7) * 8, 0.48 + r() * 0.39, true)
    }
    shape(
      p,
      grad(p, 0, 175, 0, 255, ['#8cbb89', '#5c9c76', '#458970']),
      (q) => {
        q.moveTo(-40, 230)
        q.bezierCurveTo(55, 182, 103, 198, 173, 216)
        q.bezierCurveTo(254, 235, 310, 177, 390, 199)
        q.bezierCurveTo(452, 207, 500, 183, 560, 202)
        q.lineTo(560, 280)
        q.lineTo(-40, 280)
      },
    )
    for (let i = -1; i < 9; i++) {
      let x = 32 + i * 76 - ((off * 0.36) % 76)
      if (i % 3 !== 1) fir(x, 231 - (i % 2) * 7, 0.78 + r() * 0.48, false)
    }
    function bush(x, y, s, deep = false) {
      p.save()
      p.translate(x, y)
      p.scale(s, s)
      let colors = deep
        ? ['#8bb37d', '#4e926b', '#36745f']
        : ['#c3d27d', '#91ba71', '#5a9765']
      for (let j = 0; j < 5; j++) {
        let a = (j - 2) * 9,
          yy = -8 - Math.sin(j * 1.4 + 1) * 6,
          rx = 12 + (j % 2) * 2,
          ry = 12 + (j % 3) * 2
        shape(
          p,
          grad(p, a - rx * 0.4, yy - ry, a + rx * 0.7, yy + ry, colors),
          (q) => {
            q.moveTo(a - rx, yy)
            q.bezierCurveTo(
              a - rx,
              yy - ry,
              a + rx * 0.4,
              yy - ry * 1.25,
              a + rx,
              yy - 2,
            )
            q.bezierCurveTo(
              a + rx * 1.2,
              yy + ry,
              a - rx * 0.8,
              yy + ry,
              a - rx,
              yy,
            )
          },
        )
      }
      p.restore()
    }
    for (let i = 0; i < 10; i++)
      bush(i * 65 - ((off * 0.48) % 65), 240, 0.75 + r() * 0.5, i % 2 === 1)

    p.save()
    p.translate(-off * 0.72, 0)
    shape(
      p,
      grad(p, 0, 42, 68, 200, ['#705e43', '#a78658', '#d3ad70']),
      (q) => {
        q.moveTo(12, 221)
        q.bezierCurveTo(18, 181, 19, 141, 15, 104)
        q.bezierCurveTo(12, 70, 4, 28, -15, -5)
        q.lineTo(52, -12)
        q.bezierCurveTo(42, 37, 45, 54, 51, 63)
        q.bezierCurveTo(70, 53, 82, 31, 89, 6)
        q.lineTo(105, 8)
        q.bezierCurveTo(96, 50, 73, 78, 45, 96)
        q.bezierCurveTo(35, 144, 34, 188, 48, 224)
        q.quadraticCurveTo(26, 228, 12, 221)
      },
    )
    shape(p, '#e9bd804f', (q) => {
      q.moveTo(30, 215)
      q.bezierCurveTo(27, 167, 32, 112, 42, 82)
      q.quadraticCurveTo(53, 70, 61, 66)
      q.bezierCurveTo(43, 92, 39, 156, 42, 214)
    })
    line(p, 21, 114, 24, 168, '#705b4166', 2)
    line(p, 29, 45, 34, 72, '#80664b77', 2)
    const leafcols = [
      ['#9abc81', '#6e9a6a', '#4c8266'],
      ['#c9d68a', '#97b974', '#719e64'],
      ['#e4de8c', '#c3ce77', '#91b36b'],
    ]
    function foliage(x, y, rx, ry, col) {
      shape(
        p,
        grad(p, x - rx * 0.6, y - ry, x + rx * 0.6, y + ry, col),
        (q) => {
          q.moveTo(x - rx, y)
          q.bezierCurveTo(
            x - rx * 1.07,
            y - ry * 0.8,
            x - rx * 0.38,
            y - ry * 1.12,
            x + rx * 0.05,
            y - ry * 0.96,
          )
          q.bezierCurveTo(
            x + rx * 0.7,
            y - ry * 1.12,
            x + rx * 1.12,
            y - ry * 0.26,
            x + rx * 0.96,
            y + ry * 0.28,
          )
          q.bezierCurveTo(
            x + rx * 0.83,
            y + ry * 0.95,
            x + rx * 0.32,
            y + ry * 1.1,
            x - rx * 0.15,
            y + ry * 0.87,
          )
          q.bezierCurveTo(
            x - rx * 0.63,
            y + ry * 1.02,
            x - rx * 1.06,
            y + ry * 0.45,
            x - rx,
            y,
          )
        },
      )
    }
    for (let i = 0; i < 13; i++) {
      let x = -28 + i * 15,
        y = 9 + Math.sin(i * 0.57) * 10 + r() * 5
      foliage(
        x,
        y,
        20 + r() * 8,
        17 + r() * 5,
        leafcols[Math.min(2, Math.floor(i / 5))],
      )
    }
    for (let i = 0; i < 10; i++) {
      let x = -12 + i * 15,
        y = -13 + Math.sin(i * 0.8) * 8
      foliage(x, y, 22, 18, leafcols[Math.min(2, Math.floor(i / 4))])
    }
    p.restore()

    shape(
      p,
      grad(p, 0, 210, 0, 280, ['#b7d47f', '#96be6b', '#72a55f']),
      (q) => {
        q.moveTo(0, 236)
        q.bezierCurveTo(100, 225, 170, 233, 254, 238)
        q.bezierCurveTo(344, 245, 420, 227, 520, 234)
        q.lineTo(520, 280)
        q.lineTo(0, 280)
      },
    )
    shape(
      p,
      grad(p, 0, 243, 0, 280, ['#92734d', '#695e48', '#4d5c48']),
      (q) => {
        q.moveTo(0, 252)
        for (let i = 0; i < 27; i++) {
          let x = i * 20
          q.quadraticCurveTo(
            x + 6,
            247 + (i % 3) * 2,
            x + 20,
            253 + (i % 2) * 3,
          )
        }
        q.lineTo(540, 280)
        q.lineTo(0, 280)
      },
    )
    for (let i = 0; i < 43; i++) {
      let x = (i * 23 - ((off * 0.82) % 23)) % 520,
        yy = 262 + r() * 17,
        sz = 2 + r() * 5
      oval(p, x, yy, sz, sz * 0.53, i % 2 ? '#998867' : '#b1a17d', r() - 0.5)
    }
    for (let i = 0; i < 64; i++) {
      let x = (i * 13 - ((off * 0.72) % 13)) % 520,
        yy = 243 + r() * 7
      let ww = 5 + r() * 7
      shape(p, i % 2 ? '#a1c976' : '#bed687', (q) => {
        q.moveTo(x - ww, yy - 3)
        q.quadraticCurveTo(x - 2, yy + 5, x + 1, yy + 2)
        q.quadraticCurveTo(x + ww, yy + 7, x + ww, yy - 5)
      })
    }
    function flower(x, y, s, col) {
      p.save()
      p.translate(x, y)
      p.scale(s, s)
      line(p, 0, 0, 0, -10, '#5c985f', 1.7)
      oval(p, -2, -4, 4, 1.9, '#8ab36b', 0.6)
      oval(p, 3, -6, 4, 1.8, '#79a766', -0.55)
      for (let j = 0; j < 5; j++) {
        let a = (j * Math.PI * 2) / 5
        oval(p, Math.cos(a) * 3.3, -11 + Math.sin(a) * 3.3, 2.8, 2.5, col, a)
      }
      ball(p, 0, -11, 2.2, 2.2, ['#fff0a5', '#e9b85d', '#c58b3d'])
      p.restore()
    }
    for (let i = 0; i < 25; i++) {
      let x = (i * 43 - ((off * 0.9) % 43) + 12) % 520,
        yy = 240 + (i % 3) * 8
      for (let j = 0; j < 3; j++)
        oval(
          p,
          x + (j - 1) * 3,
          yy - 3,
          1.6,
          4 + r() * 4,
          ['#c4dc91', '#78a65e', '#91b96b'][j],
          (j - 1) * 0.5,
        )
      if (i % 3 === 0)
        flower(x, yy, 0.7 + r() * 0.5, i % 2 ? '#f8e9b6' : '#ffd5ac')
    }
    function rock(x, y, s) {
      p.save()
      p.translate(x, y)
      p.scale(s, s)
      shape(
        p,
        grad(p, -12, -15, 14, 5, ['#c4d0c8', '#899e9d', '#5f7c7c']),
        (q) => {
          q.moveTo(-16, 0)
          q.lineTo(-10, -12)
          q.lineTo(3, -16)
          q.lineTo(14, -8)
          q.lineTo(20, 1)
          q.closePath()
        },
      )
      poly(
        p,
        [
          [-10, -12],
          [3, -16],
          [14, -8],
          [2, -5],
        ],
        '#c1ceca',
      )
      poly(
        p,
        [
          [2, -5],
          [14, -8],
          [20, 1],
          [7, 2],
        ],
        '#78938f',
      )
      p.restore()
    }
    rock(185 - off * 0.7, 278, 1.15)
    rock(479 - off * 0.7, 275, 1.45)
    bush(510 - off * 0.7, 282, 1.02, true)
    bush(-5 - off * 0.7, 280, 0.7, true)

    p.save()
    p.translate(345 - off * 0.64, 243)
    round(p, -2, -53, 5, 53, 2, grad(p, -3, 0, 3, 0, ['#bc9864', '#8a6c49']))
    round(
      p,
      -16,
      -49,
      33,
      17,
      3,
      grad(p, -17, -49, 17, -32, ['#ddba81', '#ba8d57']),
    )
    line(p, -7, -41, 8, -41, '#fff2d3', 1.8)
    poly(
      p,
      [
        [8, -46],
        [14, -41],
        [8, -36],
      ],
      '#fff2d3',
    )
    p.restore()
    p.restore()
    if (sceneCache.size > 50) sceneCache.clear()
    sceneCache.set(key, surface)
    c.drawImage(surface, 0, 0, w, h)
    return ground
  }
  function crate(c, x, y) {
    shadow(c, x, y + 1, 20, 4, 0.25)
    shape(c, '#a88b67', (p) => {
      p.moveTo(x - 14, y - 25)
      p.lineTo(x - 6, y - 30)
      p.lineTo(x + 17, y - 30)
      p.lineTo(x + 12, y - 24)
    })
    round(
      c,
      x - 14,
      y - 25,
      28,
      25,
      4,
      grad(c, x - 13, y - 24, x + 14, y, ['#d9b78b', '#b68d5e', '#8b694e']),
    )
    shape(c, '#93714e', (p) => {
      p.moveTo(x + 13, y - 25)
      p.lineTo(x + 18, y - 30)
      p.lineTo(x + 18, y - 5)
      p.lineTo(x + 13, y)
    })
    line(c, x - 10, y - 21, x + 9, y - 21, '#eed2a7', 1.3)
    line(c, x - 10, y - 13, x + 9, y - 13, '#8e6a49', 0.8)
    line(c, x - 10, y - 5, x + 9, y - 5, '#8e6a49', 0.8)
    line(c, x - 9, y - 20, x + 9, y - 5, '#d0ad7e', 3)
  }
  function coin(c, x, y) {
    ball(c, x, y, 5.5, 7, ['#fff4bc', '#e8bc61', '#b47f35'])
    c.strokeStyle = '#fbe1a0'
    c.lineWidth = 0.8
    c.beginPath()
    c.ellipse(x - 0.5, y - 0.2, 3.5, 5, 0, 0, 7)
    c.stroke()
    line(c, x, y - 2.6, x, y + 2.6, '#fff2bf', 1.3)
  }
  function sprite(
    c,
    x,
    y,
    scale = 1,
    variant = 0,
    pose = 'idle',
    phase = 0,
    heading = 0,
    kind = 0,
  ) {
    const p = palettes[variant % palettes.length]
    const jump = pose === 'jump'
    const bob = 0
    if (!jump) shadow(c, x, y + 1, 13 * scale, 2.4 * scale, 0.19)
    c.save()
    c.translate(x, y - bob * scale)
    c.rotate((heading * Math.PI) / 180)
    c.scale(scale, scale)
    if (kind === 1) {
      fox(c, p, pose, phase)
      c.restore()
      return
    }
    explorer(c, p, pose, phase)
    c.restore()
  }

  const JUMP_PREP = 0.1,
    JUMP_LAND = 0.16,
    JUMP_AIR = 620 / 760,
    JUMP_HEIGHT = (310 * 310) / (2 * 760)
  function jumpSample(seconds, air = JUMP_AIR, height = JUMP_HEIGHT) {
    const t = Math.max(0, seconds),
      end = JUMP_PREP + air
    if (t < JUMP_PREP)
      return {
        pose: 'jump',
        frame: 0,
        y: 0,
        state: 'prepare',
        progress: t / JUMP_PREP,
        elapsed: t,
      }
    if (t < end) {
      const u = (t - JUMP_PREP) / air
      return {
        pose: 'jump',
        frame: u < 0.15 ? 1 : u < 0.4 ? 2 : u < 0.62 ? 3 : 4,
        y: Math.max(0, 4 * height * u * (1 - u)),
        state: u < 0.5 ? 'rising' : 'falling',
        progress: u,
        elapsed: t,
      }
    }
    if (t < end + JUMP_LAND)
      return {
        pose: 'jump',
        frame: 5,
        y: 0,
        state: 'landing',
        progress: (t - end) / JUMP_LAND,
        elapsed: t,
      }
    return {
      pose: 'idle',
      frame: 0,
      y: 0,
      state: 'idle',
      progress: 1,
      elapsed: t,
    }
  }
  const STABLE_MOTION = {
    boy: {
      w: 104,
      h: 146,
      cols: 8,
      ground: 142,
      scale: 2,
      idleN: 12,
      walkN: 16,
      stopN: 3,
      startIndex: 4,
      src: walkBoy,
    },
    fox: {
      w: 136,
      h: 104,
      cols: 8,
      ground: 100,
      scale: 2,
      idleN: 12,
      walkN: 16,
      stopN: 3,
      startIndex: 0,
      src: walkFox,
    },
  }
  const MOTION_TIMING = Object.freeze({
    start: 140,
    stop: 180,
    walk: (2 * Math.PI * 85) / 0.8,
    idle: 2500,
    idleSettle: 80,
    copWalk: 950,
  })
  const COP_WALK_SPEED = 25
  function idleIndex(ms, rig) {
    return Math.floor(
      ((((ms % MOTION_TIMING.idle) + MOTION_TIMING.idle) % MOTION_TIMING.idle) /
        MOTION_TIMING.idle) *
        rig.idleN,
    )
  }
  function settleIdleFrame(index, u, rig) {
    const n = rig.idleN
    let delta = index > n / 2 ? n - index : -index
    return (Math.round(index + delta * Math.max(0, Math.min(1, u))) + n) % n
  }
  function motionIsLive(c) {
    return [
      'gameCanvas',
      'stage',
      'copCanvas',
      'remixCanvas',
      'quickCanvas',
    ].includes(c.canvas.id)
  }
  const motionStates = new WeakMap()
  Object.values(STABLE_MOTION).forEach((s) => {
    s.img = new Image()
    s.img.addEventListener('load', syncRedrawAll)
    s.img.src = s.src
  })
  function newMotionState(now) {
    return {
      mode: 'idle',
      p: 0,
      index: 0,
      walkClock: 0,
      idleClock: 0,
      last: now,
      lastIndex: 0,
      settleClock: 0,
      settleFrom: 0,
    }
  }
  function advanceMotion(
    st,
    wantWalk,
    now,
    rig,
    walkDuration = MOTION_TIMING.walk,
  ) {
    const dt = Math.max(0, Math.min(100, now - st.last))
    st.last = now
    if (wantWalk) {
      if (st.mode === 'idle') {
        st.mode = 'settle'
        st.settleFrom = st.lastIndex < rig.idleN ? st.lastIndex : 0
        st.settleClock = 0
        st.index = rig.startIndex
        st.walkClock = (st.index / rig.walkN) * walkDuration
        st.p = 0
      }
      if (st.mode === 'settle') {
        st.settleClock += dt
        if (st.settleClock < MOTION_TIMING.idleSettle && st.settleFrom !== 0)
          return settleIdleFrame(
            st.settleFrom,
            st.settleClock / MOTION_TIMING.idleSettle,
            rig,
          )
        st.mode = 'start'
        return 0
      }
      if (st.mode === 'stop') st.mode = 'start'
      if (st.mode === 'start') {
        st.p = Math.min(1, st.p + dt / MOTION_TIMING.start)
        if (st.p >= 1) st.mode = 'walk'
      } else if (st.mode === 'walk') {
        st.walkClock = (st.walkClock + dt) % walkDuration
        st.index = Math.floor((st.walkClock / walkDuration) * rig.walkN)
      }
    } else {
      if (st.mode === 'settle') {
        st.mode = 'idle'
        st.idleClock = 0
        return 0
      }
      if (st.mode === 'walk' || st.mode === 'start') st.mode = 'stop'
      if (st.mode === 'stop') {
        st.p = Math.max(0, st.p - dt / MOTION_TIMING.stop)
        if (st.p <= 0) {
          st.mode = 'idle'
          st.idleClock = 0
          return 0
        }
      } else st.idleClock = (st.idleClock + dt) % MOTION_TIMING.idle
    }
    if (st.mode === 'idle') return idleIndex(st.idleClock, rig)
    const step = Math.round(st.p * 4)
    if (step <= 0) return 0
    if (step >= 4) return rig.idleN + st.index
    return rig.idleN + rig.walkN + st.index * rig.stopN + 3 - step
  }
  const LIVE_IDLE = {
    boy: {
      w: 208,
      h: 292,
      cols: 6,
      n: 24,
      ground: 284,
      scale: 4.0,
      src: idleBoy,
    },
    fox: {
      w: 272,
      h: 208,
      cols: 6,
      n: 24,
      ground: 200,
      scale: 4.0,
      src: idleFox,
    },
  }
  Object.values(LIVE_IDLE).forEach((r) => {
    r.img = new Image()
    r.img.addEventListener('load', syncRedrawAll)
    r.img.src = r.src
  })
  function paintIdleFrame(c, key, ms) {
    const r = LIVE_IDLE[key]
    if (!r.img.complete || !r.img.naturalWidth) return false
    const idx = Math.floor(
      ((((ms % MOTION_TIMING.idle) + MOTION_TIMING.idle) % MOTION_TIMING.idle) /
        MOTION_TIMING.idle) *
        r.n,
    )
    c.canvas.dataset.idleFrame = String(idx)
    c.drawImage(
      r.img,
      (idx % r.cols) * r.w,
      Math.floor(idx / r.cols) * r.h,
      r.w,
      r.h,
      -r.w / (2 * r.scale),
      -r.ground / r.scale,
      r.w / r.scale,
      r.h / r.scale,
    )
    return true
  }
  function stableFrame(c, key, i) {
    if (
      i < STABLE_MOTION[key].idleN &&
      paintIdleFrame(
        c,
        key,
        (i / STABLE_MOTION[key].idleN) * MOTION_TIMING.idle,
      )
    )
      return
    const s = STABLE_MOTION[key]
    if (!s.img.complete || !s.img.naturalWidth) return
    c.drawImage(
      s.img,
      (i % s.cols) * s.w,
      Math.floor(i / s.cols) * s.h,
      s.w,
      s.h,
      -s.w / (2 * s.scale),
      -s.ground / s.scale,
      s.w / s.scale,
      s.h / s.scale,
    )
  }
  function liveMotion(c, key, pose, phase) {
    const rig = STABLE_MOTION[key],
      want = pose === 'run' || pose === 'walk'

    if (!motionIsLive(c)) {
      const ms = (Number(phase) || 0) * 200
      const q =
        (((ms % MOTION_TIMING.walk) + MOTION_TIMING.walk) %
          MOTION_TIMING.walk) /
        MOTION_TIMING.walk
      if (!want && paintIdleFrame(c, key, ms)) return
      stableFrame(
        c,
        key,
        want ? rig.idleN + Math.floor(q * rig.walkN) : idleIndex(ms, rig),
      )
      return
    }
    let states = motionStates.get(c.canvas)
    if (!states) {
      states = {}
      motionStates.set(c.canvas, states)
    }
    const now = performance.now(),
      st = states[key] || (states[key] = newMotionState(now))
    if (st.jumpActive) {
      st.jumpActive = false
      st.mode = 'idle'
      st.p = 0
      st.idleClock = 0
      st.last = now
      st.lastIndex = 0
    }
    const idx = advanceMotion(
      st,
      want,
      now,
      rig,
      c.canvas.id === 'copCanvas' ? MOTION_TIMING.copWalk : MOTION_TIMING.walk,
    )
    st.lastIndex = idx
    if (st.mode === 'idle' && paintIdleFrame(c, key, st.idleClock)) return
    delete c.canvas.dataset.idleFrame
    stableFrame(c, key, idx)
  }
  const STABLE_JUMP = {
    boy: {
      w: 104,
      h: 146,
      cols: 8,
      ground: 142,
      scale: 2,
      airBase: 6,
      airN: 10,
      entryBase: 16,
      lift: 50,
      land: 51,
      count: 53,
      src: jumpBoy,
    },
    fox: {
      w: 136,
      h: 104,
      cols: 8,
      ground: 100,
      scale: 2,
      airBase: 6,
      airN: 10,
      entryBase: 16,
      lift: 50,
      land: 51,
      count: 53,
      src: jumpFox,
    },
  }
  Object.values(STABLE_JUMP).forEach((s) => {
    s.img = new Image()
    s.img.addEventListener('load', syncRedrawAll)
    s.img.src = s.src
  })
  function jumpStableFrame(c, key, i) {
    const s = STABLE_JUMP[key]
    if (!s.img.complete || !s.img.naturalWidth) {
      stableFrame(c, key, 0)
      return
    }
    i = Math.max(0, Math.min(s.count - 1, i))
    c.drawImage(
      s.img,
      (i % s.cols) * s.w,
      Math.floor(i / s.cols) * s.h,
      s.w,
      s.h,
      -s.w / (2 * s.scale),
      -s.ground / s.scale,
      s.w / s.scale,
      s.h / s.scale,
    )
  }

  function jumpMotion(c, key, j) {
    delete c.canvas.dataset.idleFrame
    const rig = STABLE_MOTION[key],
      r = STABLE_JUMP[key]
    let st = null
    if (motionIsLive(c)) {
      let states = motionStates.get(c.canvas)
      if (!states) {
        states = {}
        motionStates.set(c.canvas, states)
      }
      st = states[key] || (states[key] = newMotionState(performance.now()))
    }
    if (!j || typeof j !== 'object') j = jumpSample(0)
    if (st && (!st.jumpActive || j.elapsed < (st.jumpElapsed ?? -1))) {
      st.jumpActive = true
      st.jumpFrom = st.lastIndex ?? 0
      st.jumpWalk =
        st.jumpFrom >= rig.idleN && st.jumpFrom < rig.idleN + rig.walkN
          ? st.jumpFrom - rig.idleN
          : (st.mode === 'start' || st.mode === 'stop') && st.p >= 0.5
            ? st.index
            : -1
    }
    if (st) {
      st.jumpElapsed = j.elapsed
      st.last = performance.now()
    }
    const from = st?.jumpFrom ?? 0,
      entry = st?.jumpWalk ?? -1
    if (j.state === 'prepare') {
      const u = j.progress
      if (u < 0.2) {
        stableFrame(
          c,
          key,
          from < rig.idleN ? settleIdleFrame(from, u / 0.2, rig) : from,
        )
        return
      }
      if (u < 0.44) {
        jumpStableFrame(c, key, r.entryBase + 2 * (entry + 1))
        return
      }
      if (u < 0.7) {
        jumpStableFrame(c, key, r.entryBase + 2 * (entry + 1) + 1)
        return
      }
      jumpStableFrame(c, key, u < 0.89 ? 0 : r.lift)
      return
    }
    if (j.state === 'rising' || j.state === 'falling') {
      jumpStableFrame(
        c,
        key,
        r.airBase + Math.min(r.airN - 1, Math.floor(j.progress * r.airN)),
      )
      return
    }
    if (j.state === 'landing') {
      jumpStableFrame(
        c,
        key,
        j.progress < 0.42 ? 5 : j.progress < 0.7 ? r.land : r.land + 1,
      )
      return
    }
    stableFrame(c, key, 0)
  }
  function explorer(c, p, pose, phase) {
    if (pose === 'jump') {
      jumpMotion(c, 'boy', phase)
      return
    }
    liveMotion(c, 'boy', pose, phase)
  }
  function fox(c, p, pose, phase) {
    if (pose === 'jump') {
      jumpMotion(c, 'fox', phase)
      return
    }
    liveMotion(c, 'fox', pose, phase)
  }

  function hiCanvas(canvas) {
    if (!canvas.dataset.logicalWidth) {
      const w = canvas.width,
        h = canvas.height
      canvas.dataset.logicalWidth = w
      canvas.dataset.logicalHeight = h
      const d = Math.max(
        w <= 240 ? 3 : 2,
        Math.min(3, window.devicePixelRatio || 1),
      )
      canvas.width = Math.round(w * d)
      canvas.height = Math.round(h * d)
      const ctx = canvas.getContext('2d')
      ctx.setTransform(d, 0, 0, d, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
    }
    return canvas.getContext('2d')
  }
  const idleThumbs = new WeakMap()
  let idleThumbTicking = false
  function thumb(canvas, v = 0, k = 0, pose = 'idle', t = 0) {
    if (!idleThumbTicking) {
      if (
        pose === 'idle' &&
        !canvas.hasAttribute('data-live') &&
        !canvas.hasAttribute('data-phase') &&
        !canvas.hasAttribute('data-mirror') &&
        t === 0
      )
        idleThumbs.set(canvas, { v, k })
      else idleThumbs.delete(canvas)
    }
    let c = hiCanvas(canvas),
      w = +canvas.dataset.logicalWidth,
      h = +canvas.dataset.logicalHeight
    rect(c, 0, 0, w, h, grad(c, 0, 0, w, h, ['#e9f7f5', '#c9e8e4', '#afd8d5']))
    let g = c.createRadialGradient(
      w * 0.4,
      h * 0.18,
      1,
      w * 0.47,
      h * 0.4,
      w * 0.76,
    )
    g.addColorStop(0, '#ffffffb5')
    g.addColorStop(0.62, '#e3f6f23c')
    g.addColorStop(1, '#148c8a08')
    rect(c, 0, 0, w, h, g)
    const ground = h * 0.87
    oval(c, w / 2, ground, w * 0.29, h * 0.055, '#87b9b34a')
    shadow(c, w / 2, ground, w * 0.23, h * 0.045, 0.17)
    const sc =
      k === 1
        ? Math.min((h * 0.73) / 44, (w * 0.78) / 45)
        : Math.min((h * 0.8) / 66, (w * 0.69) / 54)
    const j = pose === 'jump' ? jumpSample(t / 5, JUMP_AIR, h * 0.14) : null
    sprite(
      c,
      w / 2,
      ground - (j ? j.y : 0),
      sc,
      v,
      j ? j.pose : pose,
      j && j.pose === 'jump'
        ? j
        : j
          ? Math.max(0, (j.elapsed - JUMP_PREP - JUMP_AIR - JUMP_LAND) * 5)
          : t,
      0,
      k,
    )
  }
  let lastTick = -Infinity
  function idlePreviews(now, canvases) {
    if (now - lastTick < 1000 / 12) return
    lastTick = now
    idleThumbTicking = true
    try {
      for (const canvas of canvases) {
        const data = idleThumbs.get(canvas)
        if (!data || canvas.dataset.mirror === '1') continue
        const rect = canvas.getBoundingClientRect()
        if (
          !rect.width ||
          !rect.height ||
          rect.bottom < 0 ||
          rect.top > innerHeight
        )
          continue
        thumb(canvas, data.v, data.k, 'idle', now / 200)
      }
    } finally {
      idleThumbTicking = false
    }
  }
  return {
    idlePreviews,
    clamp,
    rect,
    poly,
    grad,
    round,
    line,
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
  }
}
