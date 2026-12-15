import { useState, useRef } from 'react'
import { home, research } from './content'
import first from './paper1.webp'
import second from './paper2.webp'
import ninth from './paper9.webp'
import './paper.css'

const t = home.paper
const pages = [first, second, ninth]
export default function Research() {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  function open() {
    setIndex(0)
    dialog.current?.showModal()
  }
  function move(delta: number) {
    setIndex((i) => Math.max(0, Math.min(2, i + delta)))
  }
  const label = t.page.replace('{n}', String([1, 2, 9][index]))
  return (
    <section
      className="wrap study"
      id="research"
      tabIndex={-1}
      aria-labelledby="paper-title"
    >
      <div className="copy">
        <div className="eyebrow">{t.kicker}</div>
        <h2 id="paper-title">{home.researchHeading}</h2>
        <h3>{research.cardTitle}</h3>
        <p>{research.cardDescription}</p>
        <div className="publication">
          <strong>{t.journal}</strong>
          <small>{t.credit}</small>
        </div>
        <a
          className="action doi"
          target="_blank"
          rel="noopener noreferrer"
          href={research.doi}
        >
          {t.read} ↗
        </a>
      </div>
      <div
        className="paper-stage"
        onPointerMove={(e) => {
          if (
            e.pointerType !== 'mouse' ||
            matchMedia('(prefers-reduced-motion: reduce)').matches
          )
            return
          const r = e.currentTarget.getBoundingClientRect()
          stack.current!.style.transform =
            'rotateX(' +
            (0.5 - (e.clientY - r.top) / r.height) * 11 +
            'deg) rotateY(' +
            ((e.clientX - r.left) / r.width - 0.5) * 15 +
            'deg)'
        }}
        onPointerLeave={() => stack.current?.style.removeProperty('transform')}
      >
        <span>{t.published}</span>
        <div ref={stack} className="papers">
          <img loading="lazy" src={ninth} alt="" />
          <img loading="lazy" src={second} alt="" />
          <button className="paper-front" onClick={open} aria-label={t.open}>
            <img loading="lazy" src={first} alt="" />
          </button>
        </div>
        <div className="paper-tools">
          <span>{t.hint}</span>
          <span>{t.touch}</span>
          <button className="paper-zoom" aria-label={t.zoom} onClick={open}>
            ↗
          </button>
        </div>
      </div>
      <dialog
        className="paper-view"
        ref={dialog}
        aria-label={t.open}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
      >
        <div>
          <div className="paper-head">
            {t.journal} · {t.open}
            <button
              aria-label={t.close}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <img src={pages[index]} loading="lazy" alt={label} />
          <footer>
            <button
              aria-label={t.prev}
              disabled={!index}
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <span aria-live="polite">{label}</span>
            <button
              aria-label={t.next}
              disabled={index === 2}
              onClick={() => move(1)}
            >
              ›
            </button>
          </footer>
        </div>
      </dialog>
    </section>
  )
}
