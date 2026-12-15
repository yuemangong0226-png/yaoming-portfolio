const eyes = [
  {
    cx: 310,
    cy: 223,
    ox: 301,
    oy: 221,
    rx: 13.6,
    ry: 16.1,
    rot: 0.27,
    path: 'M285 222 Q288 205 301 204 Q315 201 324 212 Q332 222 330 231 Q326 240 309 240 Q294 239 287 234 Q284 229 285 222 Z',
  },
  {
    cx: 410,
    cy: 247,
    ox: 402,
    oy: 244,
    rx: 14.1,
    ry: 15.5,
    rot: 0.29,
    path: 'M388 246 Q392 232 405 229 Q421 226 433 238 Q443 248 441 258 Q435 266 422 265 Q403 265 393 258 Q389 253 388 246 Z',
  },
]
export function paint(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  blink: number,
  still: boolean,
) {
  function eye(e: (typeof eyes)[number], b: number) {
    const p = new Path2D(e.path)
    c.save()
    c.clip(p)
    const g = c.createLinearGradient(0, e.cy - 17, 0, e.cy + 20)
    g.addColorStop(0, '#d6c3b3')
    g.addColorStop(0.35, '#f4eee7')
    g.addColorStop(1, '#e5ddd4')
    c.fillStyle = g
    c.fillRect(e.cx - 42, e.cy - 28, 84, 60)
    const dx = e.cx + x * 10,
      dy = e.cy + y * 5.5
    c.save()
    c.translate(dx, dy)
    c.rotate(e.rot)
    c.beginPath()
    c.ellipse(0, 0, e.rx, e.ry, 0, 0, Math.PI * 2)
    c.clip()
    c.rotate(-e.rot)
    c.drawImage(img, -e.ox, -e.oy)
    c.restore()
    if (b > 0) {
      c.fillStyle = '#e7b29a'
      c.fillRect(e.cx - 40, e.cy - 28, 80, b * 56)
    }
    c.restore()
  }
  c.clearRect(0, 0, 630, 710)
  c.drawImage(img, 0, 0)
  if (!still) eyes.forEach((e) => eye(e, blink))
}
