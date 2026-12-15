import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import data from './generated/data.json'
import { about as a, text, s, approved } from './content'
import './about.css'

type Contacts = { email: string; wechat: string }
const resumeFile = 'Yaoming-Gong-Resume.pdf'

function Entry({ index }: { index: number }) {
  const row = a.entries[index]
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = 'experience-' + (index + 1)
  return (
    <div className="experience-item" data-expanded={open}>
      <button
        className="experience-trigger"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={id + '-panel'}
        id={id}
        onClick={() => {
          if (open && panel.current?.contains(document.activeElement))
            trigger.current?.focus({ preventScroll: true })
          setOpen(!open)
        }}
      >
        <span>
          <span className="company">{row.title}</span>
          <span className="sub">{row.role}</span>
        </span>
        <span className="date">{row.date}</span>
        <span aria-hidden className="plus" />
      </button>
      <div
        className="experience-panel"
        ref={panel}
        id={id + '-panel'}
        aria-labelledby={id}
        role="region"
        inert={!open}
      >
        <div className="experience-clip">
          <div className="desc">
            <p>{row.description}</p>
            {row.route && (
              <Link
                className="case"
                to={row.route}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={row.link + ' · ' + a.newTab}
              >
                {row.link}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
function Resume() {
  return (
    <section className="resume" aria-label={a.resumeTitle}>
      {[a.experience, a.education].map((label, i) => (
        <div className="group" key={label}>
          <div className="heading">
            {i ? a.educationEn : a.experienceEn} <span>{label}</span>
          </div>
          <Entry index={2 * i} />
          <Entry index={2 * i + 1} />
        </div>
      ))}
    </section>
  )
}
async function copyValue(value: string, button: HTMLButtonElement) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const input = document.createElement('textarea')
    input.value = value
    input.style.cssText = 'position:fixed;left:-9999px'
    document.body.append(input)
    try {
      input.select()
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      input.remove()
      button.focus({ preventScroll: true })
    }
  }
}
function Copy({
  value,
  label,
  notify,
}: {
  value: string
  label: string
  notify: (message: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      className="contact-action"
      type="button"
      aria-label={a.copy + label}
      onClick={async (e) => {
        const button = e.currentTarget
        const ok = await copyValue(value, button)
        if (!button.isConnected) return
        clearTimeout(timer.current)
        notify(ok ? a.success + ' ' + value : a.failure)
        setCopied(ok)
        if (ok) timer.current = window.setTimeout(() => setCopied(false), 1800)
      }}
    >
      {copied ? a.copied : a.copy}
    </button>
  )
}
function Connect({ details }: { details: Contacts }) {
  const [message, notify] = useState('')
  const values = [details.email, details.wechat, a.resume]
  const icons = [
    <>
      <rect height="14" rx="2" width="18" x="3" y="5" />
      <path d="m3 7 9 6 9-6" />
    </>,
    <>
      <path d="M20 11a8 8 0 0 1-8 8H5l1-4a8 8 0 1 1 14-4Z" />
      <path d="M8 11h.01M12 11h.01M16 11h.01" />
    </>,
    <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 16h6" />,
  ]
  return (
    <section className="connect-end">
      <div>
        <h2>{a.connect}</h2>
        <p>{text(data.bio[2])}</p>
      </div>
      <section className="contact" id="contact" aria-label={a.contactTitle}>
        <div className="contact-grid">
          {a.labels.map((label, i) => (
            <div className="contact-row" key={label}>
              <svg aria-hidden viewBox="0 0 24 24">
                {icons[i]}
              </svg>
              <div>
                <span className="contact-name">{label}</span>
                <span className="contact-value">{values[i]}</span>
              </div>
              {i === 2 ? (
                <a
                  id="resume-download"
                  className="download contact-action"
                  download={resumeFile}
                  href={'/_profile/' + resumeFile}
                >
                  {a.download}
                </a>
              ) : (
                <Copy label={label} value={values[i]} notify={notify} />
              )}
            </div>
          ))}
        </div>
        <p role="status" aria-live="polite" className="contact-status">
          {message}
        </p>
      </section>
    </section>
  )
}
export default function About() {
  const layout = useRef<HTMLDivElement>(null)
  const [details, set] = useState<Contacts | null>(null)
  useEffect(() => {
    if (!['localhost', '127.0.0.1'].includes(location.hostname)) return
    const controller = new AbortController()
    fetch('/_profile/info.json', {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (!controller.signal.aborted) set(info)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  useLayoutEffect(() => {
    const el = layout.current!
    const identity = el.querySelector<HTMLElement>('.identity')!
    const resume = el.querySelector<HTMLElement>('.resume')!
    const balance = () => {
      if (innerWidth <= 760) {
        resume.style.removeProperty('--row-min')
        return
      }
      const overhead = [...resume.querySelectorAll('.group')].reduce(
        (total, g) =>
          total +
          g.querySelector('.heading')!.getBoundingClientRect().height +
          parseFloat(getComputedStyle(g).marginTop),
        4,
      )
      resume.style.setProperty(
        '--row-min',
        Math.max(
          101,
          (identity.getBoundingClientRect().height - overhead) /
            a.entries.length,
        ) + 'px',
      )
    }
    const observer = new ResizeObserver(balance)
    observer.observe(identity)
    window.addEventListener('resize', balance)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', balance)
    }
  }, [])
  const title = text(data.bio[0]),
    split = title.indexOf(' ')
  const photo = details ? '/_profile/photo.webp' : approved['profile-photo']
  return (
    <section
      className="about"
      id="about"
      tabIndex={-1}
      aria-labelledby="about-title"
    >
      <div className="top">
        <span className="eyebrow">{a.section}</span>
        <span>{a.eyebrow}</span>
      </div>
      <h2 className="title" id="about-title">
        {title.slice(0, split)} <em>{title.slice(split + 1)}</em>
      </h2>
      <div className="layout" ref={layout}>
        <section className="identity" aria-label={a.profileTitle}>
          <div className="heading identity-heading">
            {a.profileEn} <span>{a.profile}</span>
          </div>
          <div className="photo editorial-print">
            <div className="film-top">
              <span>{a.portrait}</span>
              <span>{a.frame}</span>
            </div>
            <div className="film-image">
              {photo && (
                <img
                  src={photo}
                  alt={a.photoAlt}
                  width="720"
                  height="1008"
                  loading="lazy"
                />
              )}
            </div>
            <div className="film-bottom">
              <span>{a.nameEn.toUpperCase()}</span>
            </div>
          </div>
          <div>
            <div className="name">
              <strong>{a.nameZh}</strong>
            </div>
            <div className="role">{a.role}</div>
          </div>
          <p className="intro">{text(data.bio[1])}</p>
        </section>
        <Resume />
      </div>
      {details && <Connect details={details} />}
      <div className="foot">
        <span>© {a.nameEn.toUpperCase()}</span>
        <Link to="/" aria-label={a.back + ' · ' + s.backToTop}>
          {a.back}
        </Link>
      </div>
    </section>
  )
}
