import { useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { m } from './content'
import styles from './match-work.css?inline'
import matchScene from './matchScene.jpg'
import matchAvatar from './matchAvatar.jpg'
const copy = m.showcase
export default function Match() {
  const [root, setRoot] = useState<ShadowRoot | null>(null)
  const attach = useCallback((host: HTMLDivElement | null) => {
    if (host) setRoot(host.shadowRoot ?? host.attachShadow({ mode: 'open' }))
  }, [])
  useEffect(() => {
    if (!root) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        root.host.setAttribute('data-entered', '')
        observer.disconnect()
      }
    })
    observer.observe(root.host)
    return () => observer.disconnect()
  }, [root])
  return (
    <div className="matchPreview" ref={attach}>
      {root &&
        createPortal(
          <>
            <style>{styles}</style>
            <div
              className="match-showcase"
              role="group"
              aria-label={copy.label}
            >
              <div className="ambient" aria-hidden="true"></div>
              <div className="device-wrap agent">
                <div className="device">
                  <div className="screen">
                    <div className="status" aria-hidden="true">
                      <span>{copy.time}</span>
                      <svg viewBox="0 0 48 13" fill="currentColor">
                        <rect x="0" y="8" width="3" height="4" rx=".5" />
                        <rect x="5" y="6" width="3" height="6" rx=".5" />
                        <rect x="10" y="3" width="3" height="9" rx=".5" />
                        <rect x="15" y="0" width="3" height="12" rx=".5" />
                        <path
                          d="M21 4Q27 -1 33 4M23 7Q27 3 31 7M26 10h2"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <rect
                          x="36"
                          y="3"
                          width="10"
                          height="7"
                          rx="1"
                          fill="none"
                          stroke="currentColor"
                        />
                        <rect
                          x="37.3"
                          y="4.3"
                          width="7.4"
                          height="4.4"
                          rx=".5"
                        />
                        <rect x="47" y="5" width="1" height="3" />
                      </svg>
                    </div>
                    <div className="app-header">
                      <div className="header-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div className="title">{copy.assistant}</div>
                        <div className="subtitle">{copy.assistantLabel}</div>
                      </div>
                      <div className="header-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="5" cy="12" r="1" />
                          <circle cx="12" cy="12" r="1" />
                          <circle cx="19" cy="12" r="1" />
                        </svg>
                      </div>
                    </div>
                    <div className="progress">
                      <span>{copy.progress}</span>
                      <div className="track">
                        <i></i>
                      </div>
                      <b>{copy.percent}</b>
                    </div>
                    <div className="ai-greeting">
                      <div className="orb">
                        <svg
                          className="robot-mascot"
                          viewBox="0 0 64 64"
                          role="img"
                          aria-label="卡通 AI 小助手"
                        >
                          <defs>
                            <linearGradient
                              id="bot-shell"
                              x1="0"
                              y1="0"
                              x2=".8"
                              y2="1"
                            >
                              <stop stopColor="#fff" />
                              <stop offset="1" stopColor="#d9eeed" />
                            </linearGradient>
                            <linearGradient
                              id="bot-ear"
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="1"
                            >
                              <stop stopColor="#c6e3e0" />
                              <stop offset="1" stopColor="#91c4c0" />
                            </linearGradient>
                          </defs>
                          <ellipse
                            cx="32"
                            cy="55"
                            rx="20"
                            ry="3"
                            fill="#568f92"
                            opacity=".10"
                          />
                          <path
                            d="M32 15V8"
                            stroke="#8bbfbd"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          <circle cx="32" cy="7" r="4" fill="#a3d2cc" />
                          <rect
                            x="7"
                            y="25"
                            width="9"
                            height="17"
                            rx="4.5"
                            fill="url(#bot-ear)"
                          />
                          <rect
                            x="48"
                            y="25"
                            width="9"
                            height="17"
                            rx="4.5"
                            fill="url(#bot-ear)"
                          />
                          <rect
                            x="12"
                            y="14"
                            width="40"
                            height="39"
                            rx="15"
                            fill="url(#bot-shell)"
                            stroke="#acd0ce"
                            strokeWidth="1.3"
                          />
                          <rect
                            x="17"
                            y="23"
                            width="30"
                            height="23"
                            rx="10"
                            fill="#eaf6f4"
                          />
                          <ellipse
                            cx="25"
                            cy="32"
                            rx="2.5"
                            ry="3.8"
                            fill="#426b73"
                          />
                          <ellipse
                            cx="39"
                            cy="32"
                            rx="2.5"
                            ry="3.8"
                            fill="#426b73"
                          />
                          <ellipse
                            cx="21"
                            cy="38"
                            rx="3"
                            ry="1.8"
                            fill="#edc5c1"
                            opacity=".85"
                          />
                          <ellipse
                            cx="43"
                            cy="38"
                            rx="3"
                            ry="1.8"
                            fill="#edc5c1"
                            opacity=".85"
                          />
                          <path
                            d="M28.5 38.2Q32 42 35.5 38.2"
                            stroke="#608b8c"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            fill="none"
                          />
                          <path
                            d="M20 20q3-2 8-2"
                            fill="none"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <path
                            d="M54 9l1.4 3.6L59 14l-3.6 1.4L54 19l-1.4-3.6L49 14l3.6-1.4Z"
                            fill="#fff"
                            opacity=".9"
                          />
                        </svg>
                      </div>
                      <span>{copy.greeting}</span>
                    </div>
                    <div className="chat">
                      <div className="bubble ai">{copy.question}</div>
                      <div className="bubble me">{copy.answer}</div>
                      <div className="bubble ai">{copy.followup}</div>
                      <div className="question">
                        <strong>{copy.pace}</strong>
                        <small>{copy.multiple}</small>
                        <div className="choices">
                          <div className="choice selected">{copy.slow}</div>
                          <div className="choice">{copy.active}</div>
                          <div className="choice selected">{copy.explore}</div>
                          <div className="choice">{copy.space}</div>
                        </div>
                        <div className="confirm">{copy.confirm}</div>
                      </div>
                    </div>
                    <div className="composer">
                      <span>{copy.placeholder}</span>
                      <span className="send">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m3 11 18-8-8 18-2-8-8-2Z" />
                          <path d="m11 13 10-10" />
                        </svg>
                      </span>
                    </div>
                    <div className="safe" aria-hidden="true">
                      <i></i>
                    </div>
                  </div>
                </div>
                <div className="device-label">
                  <b>{copy.interviewNumber}</b> {copy.interview}
                </div>
              </div>
              <div className="connect" aria-hidden="true">
                <svg viewBox="0 0 30 30" fill="none">
                  <path
                    d="M3 15h23m-7-6 7 6-7 6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="device-wrap recommend">
                <div className="device">
                  <div className="screen">
                    <div className="status" aria-hidden="true">
                      <span>{copy.time}</span>
                      <svg viewBox="0 0 48 13" fill="currentColor">
                        <rect x="0" y="8" width="3" height="4" rx=".5" />
                        <rect x="5" y="6" width="3" height="6" rx=".5" />
                        <rect x="10" y="3" width="3" height="9" rx=".5" />
                        <rect x="15" y="0" width="3" height="12" rx=".5" />
                        <path
                          d="M21 4Q27 -1 33 4M23 7Q27 3 31 7M26 10h2"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <rect
                          x="36"
                          y="3"
                          width="10"
                          height="7"
                          rx="1"
                          fill="none"
                          stroke="currentColor"
                        />
                        <rect
                          x="37.3"
                          y="4.3"
                          width="7.4"
                          height="4.4"
                          rx=".5"
                        />
                        <rect x="47" y="5" width="1" height="3" />
                      </svg>
                    </div>
                    <div className="app-header rec-header">
                      <div>
                        <div className="title">
                          {copy.brand}
                          <span style={{ color: '#67958e' }}>{copy.dot}</span>
                        </div>
                        <div className="subtitle">{copy.subtitle}</div>
                      </div>
                      <div className="header-icon">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 7h16M4 17h16" />
                          <circle cx="9" cy="7" r="2" fill="#f8faf9" />
                          <circle cx="15" cy="17" r="2" fill="#f8faf9" />
                        </svg>
                      </div>
                    </div>
                    <div className="rec-top">
                      <span className="mini-orb">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path
                            d="M12 2c1.4 6.2 3.8 8.6 10 10-6.2 1.4-8.6 3.8-10 10C10.6 15.8 8.2 13.4 2 12c6.2-1.4 8.6-3.8 10-10Z"
                            fill="currentColor"
                            stroke="none"
                          />
                        </svg>
                      </span>
                      <div>
                        <strong>{copy.today}</strong>
                        <small>{copy.lead}</small>
                      </div>
                    </div>
                    <div className="profile-card">
                      <div className="profile-photo">
                        <img
                          loading="lazy"
                          src={matchScene}
                          alt={copy.matchScene}
                        />
                        <span className="photo-label">{copy.photoLabel}</span>
                        <span className="photo-caption">{copy.photoScene}</span>
                      </div>
                      <div className="profile-meta">
                        <div className="avatar">
                          <img
                            loading="lazy"
                            src={matchAvatar}
                            alt={copy.matchAvatar}
                          />
                        </div>
                        <div className="person">
                          <strong>{copy.name}</strong>
                          <small>{copy.bio}</small>
                        </div>
                        <div className="heart">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M20.8 8.6c0 4.4-8.8 9.2-8.8 9.2S3.2 13 3.2 8.6a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div className="reason">
                      <div className="match-reason">
                        <h3>
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2c1.4 6.2 3.8 8.6 10 10-6.2 1.4-8.6 3.8-10 10C10.6 15.8 8.2 13.4 2 12c6.2-1.4 8.6-3.8 10-10Z" />
                          </svg>
                          {copy.reasonTitle}
                        </h3>
                        <p>{copy.reason}</p>
                      </div>
                      <div className="about">
                        <h3>{copy.aboutTitle}</h3>
                        <p>{copy.about}</p>
                        <div className="tags">
                          <span>{copy.hobby}</span>
                          <span>{copy.walk}</span>
                          <span>{copy.cafe}</span>
                          <span>{copy.rhythm}</span>
                        </div>
                      </div>
                    </div>
                    <div className="bottom-nav">
                      <div className="active">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6" />
                        </svg>
                        {copy.tabToday}
                      </div>
                      <div>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 11.5a9 9 0 0 1-9 9 9 9 0 0 1-4-.9L3 21l1.4-4.8a9 9 0 1 1 16.6-4.7Z" />
                        </svg>
                        {copy.tabMessages}
                      </div>
                      <div>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                        </svg>
                        {copy.tabMe}
                      </div>
                    </div>
                    <div className="safe" aria-hidden="true">
                      <i></i>
                    </div>
                  </div>
                </div>
                <div className="device-label">
                  <b>{copy.recommendNumber}</b> {copy.recommendation}
                </div>
              </div>
            </div>
          </>,
          root,
        )}
    </div>
  )
}
