import data from './generated/data.json'
import { createElement as h, Fragment } from 'react'
export const {
  site: s,
  home,
  model,
  about,
  match,
  xbuilder,
  research,
  m,
  x,
} = data
export type Node = {
  type: string
  depth?: number
  id?: string
  children?: Node[]
  value?: string
  ordered?: boolean
  asset?: string
  url?: string
}
export const text = (n: Node): string =>
  n.value ?? n.children?.map(text).join('') ?? ''
export const contact: { email?: string; resume?: string } = data.contact
export function Contact() {
  return (
    <>
      {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
      {contact.resume && (
        <a download href={contact.resume}>
          {s.resumeLabel}
        </a>
      )}
    </>
  )
}
export const approved: Record<string, string> = data.approved
export const assets: Record<
  string,
  { alt: string; caption: string; rows?: string[] }
> = data.assets
export function Figure({ id }: { id: string }) {
  const a = assets[id]
  return (
    <figure>
      {approved[id] ? (
        <img src={approved[id]} alt={a.alt} loading="lazy" />
      ) : (
        (
          a.rows ??
          model.variables.map(
            (v) =>
              v.label +
              '  ' +
              v.coefficient +
              ' → ' +
              model.reliabilityLabel +
              '  ' +
              model.trustCoefficient +
              ' → ' +
              model.trustLabel,
          )
        ).map((row) => (
          <div className="flow" key={row}>
            {row.split(' → ').map((t, i) => (
              <Fragment key={i}>
                {i > 0 && <span>→</span>}
                <b>{t}</b>
              </Fragment>
            ))}
          </div>
        ))
      )}
      <figcaption>{a.caption}</figcaption>
    </figure>
  )
}
export function render(nodes: Node[] = []): React.ReactNode {
  return nodes.map((n, key) => {
    const child = render(n.children)
    if (n.type === 'image') return <Figure key={key} id={n.asset!} />
    if (n.type === 'paragraph' && n.children?.[0].type === 'image')
      return <Fragment key={key}>{child}</Fragment>
    if (n.type === 'text') return n.value
    if (n.type === 'break') return <br key={key} />
    if (n.type === 'table')
      return (
        <div key={key} className="tableWrap">
          <table>
            <tbody>{child}</tbody>
          </table>
        </div>
      )
    const tags: Record<string, string> = {
      paragraph: 'p',
      heading: 'h' + n.depth,
      strong: 'strong',
      emphasis: 'em',
      link: 'a',
      list: n.ordered ? 'ol' : 'ul',
      listItem: 'li',
      tableRow: 'tr',
      tableCell: 'td',
    }
    return h(
      tags[n.type],
      { key, id: n.id, tabIndex: n.id ? -1 : undefined, href: n.url },
      child,
    )
  })
}
