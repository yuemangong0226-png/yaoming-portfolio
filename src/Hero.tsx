import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { s, home, text } from './content'
import data from './generated/data.json'
import portrait from './portrait.webp'
import { paint } from './eyes'
import './hero.css'

function smooth(a: number, b: number, t: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
function attachHero(track: HTMLDivElement) {
  const find = (sel: string) => track.querySelector<HTMLElement>(sel)!
  const hero = find('.hero'),
    avatar = find('.avatar'),
    copy = find('.heroText'),
    actions = find('.actions')
  const canvas = track.querySelector('canvas')!
  const ctx = canvas.getContext('2d')
  const image = track.querySelector('img')!
  const mobile = matchMedia('(max-width:760px)'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const ctrl = new AbortController(),
    options = { signal: ctrl.signal }
  let tx = -1,
    ty = 0,
    x = -1,
    y = 0,
    last = 0,
    blinkAt = 0,
    progress = 0,
    frame = 0,
    timer = 0
  let inside = false,
    visible = false,
    scrollDirty = true,
    dirty = true
  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw)
  }
  function aim(px: number, py: number) {
    const r = canvas.getBoundingClientRect(),
      dx = px - r.left - (r.width * 355) / 630,
      dy = py - r.top - (r.height * 235) / 710
    const d = Math.max(100, Math.hypot(dx, dy))
    tx = dx / d
    ty = dy / d
    dirty = true
    request()
  }
  function rest() {
    inside = false
    // Use layout coordinates so entry and hover transforms never move the resting gaze.
    const centerX =
      copy.offsetLeft +
      (find('.primary').offsetLeft +
        find('.secondary').offsetLeft +
        find('.secondary').offsetWidth) /
        2
    const centerY =
      copy.offsetTop -
      (mobile.matches ? 0 : copy.offsetHeight / 2) +
      actions.offsetTop +
      actions.offsetHeight / 2
    const dx = centerX - avatar.offsetLeft - (canvas.offsetWidth * 355) / 630
    const dy = centerY - avatar.offsetTop - (canvas.offsetHeight * 235) / 710
    const d = Math.max(100, Math.hypot(dx, dy))
    tx = dx / d
    ty = dy / d
    dirty = true
    request()
  }
  function align() {
    if (mobile.matches) avatar.style.removeProperty('--avatar-bottom')
    else {
      const focus =
        copy.offsetTop -
        copy.offsetHeight / 2 +
        actions.offsetTop +
        actions.offsetHeight / 2
      const height = canvas.offsetHeight
      const bottom =
        hero.clientHeight -
        focus -
        height * (1 - 235 / 710) +
        Math.min(84, height * 0.125)
      avatar.style.setProperty('--avatar-bottom', Math.min(-2, bottom) + 'px')
    }
    if (!inside) rest()
    scrollDirty = true
    request()
  }
  function scroll() {
    const r = track.getBoundingClientRect()
    progress =
      reduce.matches || track.offsetHeight <= hero.parentElement!.offsetHeight
        ? 0
        : Math.max(
            0,
            Math.min(1, -r.top / Math.max(1, track.offsetHeight - innerHeight)),
          )
    const p = smooth(0, 1, progress)
    hero.style.transform = reduce.matches
      ? 'none'
      : 'translateY(' + -p * 42 + 'px) scale(' + (1 - p * 0.055) + ')'
    const offset = mobile.matches
      ? -p * 36 + 'px'
      : 'calc(-50% - ' + p * 42 + 'px)'
    copy.style.transform =
      'translateY(' + offset + ') scale(' + (1 - p * 0.045) + ')'
    copy.style.opacity = String(1 - 0.85 * smooth(0.12, 1, progress))
    avatar.style.opacity = String(1 - 0.32 * smooth(0.35, 1, progress))
  }
  function schedule(delay: number) {
    if (timer || reduce.matches || document.hidden || !visible || !ctx) return
    timer = window.setTimeout(() => {
      timer = 0
      blinkAt = performance.now()
      dirty = true
      request()
    }, delay)
  }
  function draw(t: number) {
    frame = 0
    if (scrollDirty) {
      scroll()
      scrollDirty = false
    }
    const k = 1 - Math.exp(-Math.min(50, t - last || 16) / 85)
    last = t
    const moving = !reduce.matches && Math.hypot(tx - x, ty - y) > 0.001
    x = moving ? x + (tx - x) * k : tx
    y = moving ? y + (ty - y) * k : ty
    const elapsed = t - blinkAt
    if (blinkAt && elapsed >= 190) {
      blinkAt = 0
      dirty = true
      schedule(4200 + Math.random() * 3500)
    }
    if (
      ctx &&
      image.complete &&
      image.naturalWidth &&
      (moving || blinkAt || dirty)
    ) {
      paint(
        ctx,
        image,
        x,
        y,
        blinkAt ? Math.sin((Math.PI * Math.max(0, elapsed)) / 190) : 0,
        reduce.matches,
      )
      canvas.style.visibility = 'visible'
      image.style.visibility = 'hidden'
      dirty = false
    }
    avatar.style.transform = reduce.matches
      ? 'none'
      : 'translate(' +
        (x * 2 + progress * 24) +
        'px,' +
        (y * 1.5 + progress * 36) +
        'px) scale(' +
        (1 - progress * 0.045) +
        ')'
    if (moving || blinkAt) request()
  }
  function sync() {
    clearTimeout(timer)
    timer = 0
    blinkAt = 0
    dirty = true
    cancelAnimationFrame(frame)
    frame = 0
    if (!visible || document.hidden) return
    align()
    x = tx
    y = ty
    schedule(4000)
  }
  function follow(e: PointerEvent) {
    if (reduce.matches) return
    inside = true
    aim(e.clientX, e.clientY)
  }
  hero.addEventListener('pointermove', follow, options)
  hero.addEventListener('pointerdown', follow, options)
  hero.addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerType === 'touch') rest()
    },
    options,
  )
  hero.addEventListener('pointerleave', rest, options)
  hero.addEventListener('pointercancel', rest, options)
  image.addEventListener('load', sync, options)
  window.addEventListener(
    'scroll',
    () => {
      if (!reduce.matches) {
        scrollDirty = true
        request()
      }
    },
    { ...options, passive: true },
  )
  window.addEventListener('resize', align, options)
  reduce.addEventListener('change', sync, options)
  document.addEventListener('visibilitychange', sync, options)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(track)
  return () => {
    ctrl.abort()
    observer.disconnect()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  }
}
const jump = { heroJump: true }
export default function Hero() {
  const track = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => attachHero(track.current!), [])
  return (
    <div className="hero-track" ref={track} id="home" tabIndex={-1}>
      <div className="hero-pin">
        <section className="hero">
          <header>
            <Link to="/#home" state={jump} aria-label={s.homeLink}>
              <svg
                className="brand"
                viewBox="0 0 40 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
              >
                <ellipse
                  cx="20"
                  cy="20"
                  rx="8"
                  ry="15"
                  transform="rotate(40 20 20)"
                />
                <ellipse
                  cx="20"
                  cy="20"
                  rx="8"
                  ry="15"
                  transform="rotate(-40 20 20)"
                />
              </svg>
            </Link>
            <nav>
              {s.navigation.map((n) => (
                <Link key={n.href} to={n.href} state={jump}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </header>
          <div className="heroText">
            <div className="heroInner">
              <h1>
                <span>{home.greeting}</span> {text(data.landing[0])}
              </h1>
              <p>{home.subtitle}</p>
              <div className="actions">
                <Link className="primary" state={jump} to="/#work">
                  {home.primary}
                  <span aria-hidden>↓</span>
                </Link>
                <Link className="secondary" state={jump} to="/#about">
                  {home.secondary}
                </Link>
              </div>
            </div>
          </div>
          <div className="avatar" role="img" aria-label={home.avatarAlt}>
            <img
              alt=""
              src={portrait}
              width="630"
              height="710"
              fetchPriority="high"
            />
            <canvas width="630" height="710" aria-hidden />
          </div>
          <Link
            className="scroll-hint"
            to="/#work"
            state={jump}
            aria-label={s.workEntry}
          >
            ↓
          </Link>
        </section>
      </div>
    </div>
  )
}
