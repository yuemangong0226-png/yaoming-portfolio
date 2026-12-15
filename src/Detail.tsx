import MatchFrame from './MatchFrame'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { s, render, text, type Node, match, research } from './content'
import Comparison from './Comparison'
import CaseVisual from './CaseVisual'
import './detail.css'

const l = s.caseStudy
export default function Detail({
  titles,
  page,
  nodes,
}: {
  titles: string[]
  page: typeof match | typeof research
  nodes: Node[]
}) {
  const work = 'company' in page
  const article = useRef<HTMLElement>(null)
  const lab = page.route === '/work/xbuilder'
  useEffect(() => {
    if (!lab) return
    let dispose: (() => void) | undefined
    let cancelled = false
    import('./lab.js').then(({ mount }) => {
      if (!cancelled && article.current) {
        dispose = mount(article.current)
        const anchor = document.getElementById(location.hash.slice(1))
        if (anchor && document.activeElement === anchor)
          anchor.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [lab])
  const tabs = useRef<HTMLElement>(null)
  useEffect(() => {
    const bar = tabs.current
    if (!work || !bar) return
    const links = Array.from(bar.querySelectorAll('a'))
    const sections = links.map((link) =>
      document.getElementById(link.hash.slice(1)),
    )
    let active = -1
    function update() {
      if (!bar) return
      const threshold = Math.max(145, innerHeight * 0.25)
      const last =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      let next = 0
      sections.forEach((section, i) => {
        if (
          section &&
          (last || section.getBoundingClientRect().top <= threshold)
        )
          next = i
      })
      if (active === next) return
      links[active]?.removeAttribute('aria-current')
      active = next
      const link = links[next]
      link.setAttribute('aria-current', 'location')
      bar.scrollLeft =
        link.offsetLeft + (link.offsetWidth - bar.clientWidth) / 2
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [nodes, work])
  const back = (
    <Link className="action" to={page.returnTo}>
      ← {work ? s.returnWork : s.returnResearch}
    </Link>
  )
  const headings = nodes.filter((n) => n.id)
  const toc = (
    <nav ref={tabs} className="toc" aria-label={s.sectionIndex}>
      <strong>{s.sectionIndex}</strong>
      {headings.map((n) => (
        <Link key={n.id} to={'#' + n.id}>
          {work ? text(n).split('：')[0] : text(n)}
        </Link>
      ))}
    </nav>
  )
  const start = nodes.indexOf(headings[0])
  if (!work)
    return (
      <article>
        {back}
        <p className="eyebrow">{page.eyebrow}</p>
        {render(nodes.slice(0, 1))}
        <b>{page.subtitle}</b>
        <p>{page.meta}</p>
        {render(nodes.slice(1, start))}
        {toc}
        {render(nodes.slice(start))}
        {back}
      </article>
    )
  const at = (i: number) => nodes.indexOf(headings[i])
  return (
    <article ref={article} className="studyPage">
      <div className="caseIntro" id="case-top" tabIndex={-1}>
        <div>
          <div className="kicker">{page.eyebrow}</div>
          <h1>{page.company}</h1>
          <div className="proposition">{text(nodes[0])}</div>
          <p>{page.intro}</p>
        </div>
        {titles.length ? (
          <MatchFrame index={0} title={titles[0]} />
        ) : lab ? (
          <div className="lab" />
        ) : (
          <Comparison id={page.coverId} />
        )}
      </div>
      <dl className="roleStrip">
        <div>
          <dt>{l.role}</dt>
          <dd>{page.role}</dd>
        </div>
        <div>
          <dt>{l.scope}</dt>
          <dd>{page.scope}</dd>
        </div>
      </dl>
      <div className="summaryRow">
        <div>
          <div className="kicker">{l.overview}</div>
          {render(nodes.slice(start, start + 1))}
        </div>
        <div>{render(nodes.slice(start + 1, at(1)))}</div>
      </div>
      {toc}
      <h2 className="projectsTitle">{l.projects}</h2>
      {headings.slice(1, -1).map((heading, i) => {
        const body = nodes.slice(at(i + 1) + 1, at(i + 2))
        const picture = body.find((n) => n.children?.some((c) => c.asset))
        const id = picture?.children?.find((c) => c.asset)?.asset
        const sections = body.filter((n) => n.depth === 3)
        const [title, ...rest] = text(heading).split('：')
        return (
          <section
            key={heading.id}
            id={heading.id}
            tabIndex={-1}
            className="caseRow"
          >
            <div className="caseHeading">
              <div className="kicker">
                0{i + 1} ／ {title}
              </div>
              <h2>{rest.length ? rest.join('：') : title}</h2>
            </div>
            <div className="caseSide">
              {titles.length ? (
                <MatchFrame index={i + 1} title={titles[i + 1]} />
              ) : lab ? (
                <div className="lab" />
              ) : (
                id && <CaseVisual id={id} />
              )}
            </div>
            <div className="caseBody">
              {render(
                body
                  .slice(0, body.indexOf(sections[0]))
                  .filter((n) => n !== picture),
              )}
              {sections.map((n, j) => (
                <div key={j} className={'part part' + j}>
                  {render(
                    body
                      .slice(
                        body.indexOf(n),
                        sections[j + 1]
                          ? body.indexOf(sections[j + 1])
                          : undefined,
                      )
                      .filter((item) => item !== picture),
                  )}
                </div>
              ))}
            </div>
          </section>
        )
      })}
      <div className="closing">
        <div className="kicker">{l.reflection}</div>
        {render(nodes.slice(at(headings.length - 1)))}
        {back}
      </div>
      <div className="quick">
        <Link to="#case-top" aria-label={s.backToTop} title={s.backToTop}>
          ↑
        </Link>
        <Link to={page.returnTo} aria-label={s.returnWork} title={s.returnWork}>
          ←
        </Link>
      </div>
    </article>
  )
}
