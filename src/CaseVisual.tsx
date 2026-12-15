import { useState } from 'react'
import { s, assets, approved, Figure, x } from './content'
import { Landscape } from './Comparison'
const l = s.caseStudy
const choices: Record<string, string[]> = {
  'match-interview': [l.original, l.corrected],
  'match-recommend': [l.both, l.one, l.reject],
  'match-lifecycle': [l.social, l.benefit],
  'xb-asset': [l.prompt, l.context],
  'xb-course': [l.guided, l.free],
  'xb-community': assets['xb-community'].rows![0].split(' → '),
}
function Explorer({ version }: { version: number }) {
  const [failed, set] = useState(false)
  const id = x.costumes[version ? 1 : 0].assetId
  const src = approved[id] || (import.meta.env.DEV ? '/art/' + id : undefined)
  if (version !== 2 && src && !failed)
    return <img loading="lazy" src={src} alt="" onError={() => set(true)} />
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      <path fill="#273956" d="M28 77H72L74 113H55L50 93 45 113H26Z" />
      <path
        fill={version ? '#517aa4' : '#de893d'}
        d="M27 53H73L87 84 68 90H32L13 84Z"
      />
      <circle cx="50" cy="32" r="25" fill="#f5c09b" />
      <path
        fill={version === 2 ? '#952e3d' : '#485968'}
        d={
          version === 2
            ? 'M20 53Q10 0 50 4Q95 2 79 54L65 22Q52 38 31 36Z'
            : 'M19 28Q50 -18 81 28Z'
        }
      />
      <circle cx="41" cy="36" r="3" />
      <circle cx="59" cy="36" r="3" />
    </svg>
  )
}
export default function CaseVisual({ id }: { id: string }) {
  const [index, set] = useState(0)
  const asset = assets[id],
    rows = asset.rows
  if (!rows || !choices[id] || approved[id]) return <Figure id={id} />
  const parts = rows[index]?.split(' → ')
  const community = id === 'xb-community'
  return (
    <figure className={'evidence ' + id}>
      <div className="visualName">{asset.alt}</div>
      <div className="switches">
        {choices[id].map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="example" aria-live="polite">
        {id === 'match-interview' && (
          <>
            <div className="speech">{parts[0]}</div>
            <div className="facts">
              {parts.slice(1).map((v, i) => (
                <div key={i}>
                  <small>{i ? s.need : s.self}</small>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          </>
        )}
        {id === 'match-recommend' && (
          <>
            <div className="pair" aria-hidden="true">
              <b>A</b>
              <span>{['↔', '←', '×'][index]}</span>
              <b>{['B', 'C', 'D'][index]}</b>
            </div>
            <strong>{parts[0]}</strong>
            <small>{parts[1]}</small>
          </>
        )}
        {id === 'match-lifecycle' && (
          <div className="steps">
            {parts.map((v, i) => (
              <div key={v}>
                <b>0{i + 1}</b>
                {v}
              </div>
            ))}
          </div>
        )}
        {id === 'xb-asset' && (
          <>
            <div className="pair">
              <div>
                <Explorer version={0} />
                <small>{l.source}</small>
              </div>
              →
              <div>
                <Explorer version={index ? 1 : 2} />
                <small>{l.out}</small>
              </div>
            </div>
            <strong>{parts.at(-1)}</strong>
            <small>
              {parts[0]} · {l.agency}
            </small>
          </>
        )}
        {id === 'xb-course' && (
          <>
            <div className="task">
              <Explorer version={index} />
              <div>{index ? x.scriptLines[0].text : x.costumes[0].label}</div>
            </div>
            <strong>{parts[0]}</strong>
            <small>{parts.slice(1).join(' → ')}</small>
          </>
        )}
        {community && (
          <>
            <div className={'version v' + index}>
              <Landscape sketch={index === 0} warm={index === 2} />
            </div>
            <strong>{rows[1].split(' → ')[index]}</strong>
            <small>{rows[0]}</small>
          </>
        )}
      </div>
      {id === 'xb-asset' && <small className="assetPath">{rows[2]}</small>}
      <figcaption>{asset.caption}</figcaption>
    </figure>
  )
}
