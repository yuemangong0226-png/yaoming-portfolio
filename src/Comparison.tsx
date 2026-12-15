import { useState, useId } from 'react'
import { assets, s, approved, Figure } from './content'
const labels = s.caseStudy

// Each layer is rendered at the same size. Only the clipping boundary moves.
export function Landscape({
  sketch = false,
  warm = false,
}: {
  sketch?: boolean
  warm?: boolean
}) {
  const key = useId()
  const fill = (id: string) => 'url(#' + key + id + ')'
  const palette = warm
    ? [
        '#737bc8',
        '#ffad99',
        '#ffdfad',
        '#98678d',
        '#633d73',
        '#39295d',
        '#181e42',
      ]
    : [
        '#13396d',
        '#52b6d7',
        '#ffdfa9',
        '#658db9',
        '#326787',
        '#154761',
        '#072f45',
      ]
  return (
    <svg
      viewBox="0 0 600 400"
      aria-hidden="true"
      className={sketch ? 'draft' : ''}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={key + 'sky'} x2="0" y2="1">
          {palette.slice(0, 3).map((c, i) => (
            <stop key={c} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={key + 'lake'} x2="0" y2="1">
          <stop stopColor={palette[2]} />
          <stop offset="1" stopColor={palette[1]} />
        </linearGradient>
        <pattern
          id={key + 'grid'}
          width="25"
          height="25"
          patternUnits="userSpaceOnUse"
        >
          <path fill="none" stroke="#a7c9db" strokeWidth=".65" d="M0 25V0H25" />
        </pattern>
      </defs>
      <rect
        width="600"
        height="400"
        fill={sketch ? fill('grid') : fill('sky')}
      />
      <g>
        {!sketch &&
          Array.from({ length: 44 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 171) % 600}
              cy={(i * i * 13) % 110}
              r={i % 3 === 0 ? 1.6 : 0.8}
              fill="white"
              opacity=".7"
            />
          ))}
        <circle cx="398" cy="117" r="53" fill="#fff4c2" />
        <path
          fill={palette[3]}
          d="M0 128 83 36 162 151 221 99 295 181 339 146 375 169 504 61 600 155V256H0Z"
        />
        <path
          fill="#e9f8ff"
          d="M34 90 83 36 136 114 93 78 81 97 65 72ZM448 108 504 61 559 115 514 94 497 119 492 89Z"
        />
        <path
          fill={palette[4]}
          d="M0 76 92 149 154 122 247 219 315 194 360 221 461 154 513 166 600 91V258H0Z"
        />
        <path
          fill={palette[5]}
          d="M0 169Q190 162 288 254Q531 165 600 190V320H0Z"
        />
        <path fill={fill('lake')} d="M0 245H600V400H0Z" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            strokeWidth="3"
            stroke="#fff4ce"
            opacity=".7"
            d={
              'M' +
              (370 + Math.cos(i * 3) * 25) +
              ' ' +
              (250 + i * 8) +
              'h' +
              (22 + i * 5)
            }
          />
        ))}
        <path
          fill={palette[6]}
          d="M0 212Q157 229 310 294L173 313Q317 329 343 366L600 262V400H0Z"
        />
        {[0, 27, 73, 132, 161, 185, 476, 505, 566, 592].map((x, i) => (
          <path
            key={i}
            transform={
              'translate(' +
              x +
              ' ' +
              (x > 400 ? 311 : 250 + x * 0.2) +
              ') scale(' +
              (1.25 - Math.sin(i * 2) * 0.51) +
              ')'
            }
            fill={palette[6]}
            d="M-4 3V-18H-33L-14 -48H-25L-10 -78H-18L0 -122 18 -78H10L25 -48H14L33 -18H4V3Z"
          />
        ))}
        {!warm && (
          <g>
            <path fill="#cd5736" d="M93 329 151 224 247 208 309 305 204 343Z" />
            <path fill="#ffb638" d="M93 329 151 224 204 343Z" />
            <path fill="#ffc965" d="M151 224 247 208 309 305 204 343Z" />
            <path fill="#803f2a" d="M114 332 151 254 178 339Z" />
            <path
              fill="none"
              stroke="#fce7a1"
              strokeWidth="2"
              d="M61 342 151 224 233 353M247 208 346 323"
            />
          </g>
        )}
        <path
          fill={palette[6]}
          d="M0 370 91 353 184 386 323 366 477 315 600 306V400H0Z"
        />
        {!sketch &&
          Array.from({ length: 55 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 67) % 600}
              cy={370 + ((i * 17) % 29)}
              r={(i % 4) + 1}
              fill={i % 2 ? '#fb967c' : '#ffda7d'}
            />
          ))}
      </g>
    </svg>
  )
}
function InterviewArt({
  profile,
  expand,
}: {
  profile: boolean
  expand: number
}) {
  const key = useId()
  return (
    <svg viewBox="0 0 600 400" aria-hidden="true">
      <defs>
        <linearGradient id={key + 'bg'} x2=".9" y2="1">
          <stop stopColor={profile ? '#e6dfed' : '#fbdcca'} />
          <stop offset="1" stopColor={profile ? '#a69dde' : '#eb8797'} />
        </linearGradient>
        <linearGradient id={key + 'shell'} x2=".2" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".65" stopColor="#e7edf4" />
          <stop offset="1" stopColor="#a9a8bc" />
        </linearGradient>
        <radialGradient id={key + 'lens'} cx=".3" cy=".3" r=".77">
          <stop stopColor="#6bb8d1" />
          <stop offset=".5" stopColor="#3d447b" />
          <stop offset="1" stopColor="#19132d" />
        </radialGradient>
      </defs>
      <rect width="600" height="400" fill={'url(#' + key + 'bg)'} />
      {profile ? (
        <g
          transform={
            'translate(' +
            (450 - 282 * expand) +
            ' ' +
            (153 + 47 * expand ** 3) +
            ') scale(' +
            (0.69 + 0.31 * expand) +
            ') translate(-168 -200)'
          }
        >
          {[0, 1, 2].map((n) => (
            <circle
              key={n}
              cx="168"
              cy="200"
              r={103 + 56 * n}
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              opacity=".65"
            />
          ))}
          <path
            d="M168 200Q302 200 371 169M168 200Q292 200 371 236"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
          />
          {[
            [168, 200, 75],
            [63, 81, 24],
            [70, 322, 31],
            [276, 318, 21],
          ].map(([cx, cy, r], i) => (
            <g
              key={i}
              transform={
                'translate(' + cx + ' ' + cy + ') scale(' + r / 75 + ')'
              }
            >
              <circle
                r="75"
                fill={['#6456ac', '#596299', '#ec8691', '#51457a'][i]}
                stroke="#fff"
                strokeWidth="5"
              />
              <circle cy="-16" r="23" fill="#fff4e9" />
              <path d="M-43 40Q0 -23 43 40Q0 74 -43 40" fill="#fff4e9" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <circle cx="463" cy="117" r="88" fill="#fff2d4" opacity=".8" />
          <path
            d="M0 320Q190 250 313 300T600 281V400H0"
            fill="#d57488"
            opacity=".35"
          />
          <g
            transform={
              'translate(' +
              (150 + 294 * expand) +
              ' ' +
              (158 + 56 * expand ** 3) +
              ') scale(' +
              (0.8 + 0.2 * expand) +
              ') rotate(9)'
            }
          >
            <rect
              x="-115"
              y="-73"
              width="230"
              height="166"
              rx="23"
              fill="#a44a65"
              opacity=".35"
            />
            <rect
              x="-96"
              y="-94"
              width="45"
              height="22"
              rx="9"
              fill="#292944"
            />
            <rect
              x="-115"
              y="-80"
              width="230"
              height="162"
              rx="22"
              fill={'url(#' + key + 'shell)'}
            />
            <path d="M-115 -20H115V56H-115Z" fill="#373655" />
            <rect x="53" y="-64" width="44" height="27" rx="6" fill="#60576f" />
            <rect x="59" y="-60" width="32" height="19" rx="4" fill="#fff1d0" />
            <circle cx="-86" cy="-47" r="9" fill="#ee6a63" />
            <circle
              cy="4"
              r="68"
              fill="#191931"
              stroke="#9aa2b9"
              strokeWidth="6"
            />
            <circle
              cy="4"
              r="51"
              fill={'url(#' + key + 'lens)'}
              stroke="#4b4a66"
              strokeWidth="5"
            />
            <circle cy="4" r="24" fill="#141a37" />
            <circle cx="-18" cy="-17" r="13" fill="#fff" opacity=".75" />
          </g>
        </g>
      )}
    </svg>
  )
}

export default function Comparison({ id }: { id: string }) {
  const [value, set] = useState(50)
  const match = id === 'cover-match'
  const expand = Math.min(1, Math.max(0, (Math.abs(value - 50) - 1) / 44))
  const names = match
    ? [labels.chat, labels.portrait]
    : [labels.draft, labels.scene]
  const row = assets['match-interview'].rows![0].split(' → ')
  if (approved[id]) return <Figure id={id} />
  return (
    <figure className="comparison">
      <div className="wipe">
        {[0, 1].map((i) => (
          <div
            key={i}
            className={'pane pane' + i}
            style={i ? { clipPath: 'inset(0 0 0 ' + value + '%)' } : undefined}
          >
            {match ? (
              <InterviewArt
                profile={!!i}
                expand={(i === 1) === value < 50 ? expand : 0}
              />
            ) : (
              <Landscape sketch={i === 0} />
            )}
            <span>{names[i]}</span>
            {match &&
              (i ? (
                <div
                  className="extract"
                  style={{
                    top:
                      65 -
                      (value < 50
                        ? 28 * Math.max(0, (expand - 0.62) / 0.38)
                        : 0) +
                      '%',
                  }}
                >
                  {row.slice(1).map((t) => (
                    <b key={t}>{t}</b>
                  ))}
                </div>
              ) : (
                <div
                  className="quote"
                  style={{
                    top:
                      65 -
                      (value > 50
                        ? 28 * Math.max(0, (expand - 0.62) / 0.38)
                        : 0) +
                      '%',
                  }}
                >
                  {row[0]}
                </div>
              ))}
          </div>
        ))}
        <i style={{ left: value + '%' }} aria-hidden="true">
          <b>↔</b>
        </i>
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => set(+e.target.value)}
          aria-label={labels.drag + ' · ' + names.join(' / ')}
          aria-valuetext={
            names[0] +
            ' ' +
            value +
            '% · ' +
            names[1] +
            ' ' +
            (100 - value) +
            '%'
          }
        />
      </div>
      <figcaption>
        <strong>{labels.drag}</strong>
        <span>{assets[id].caption}</span>
      </figcaption>
      {match && <span className="sr-only">{row.join(' → ')}</span>}
    </figure>
  )
}
