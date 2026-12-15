import Navigation from './Navigation'
import { Link } from 'react-router-dom'
import { s, home, match, xbuilder } from './content'
import Match from './Match'
import Builder from './Builder'
import Hero from './Hero'
import About from './About'
import Research from './Research'
function Work({ page }: { page: typeof match }) {
  const first = page.id === 'match'
  return (
    <div className={'show ' + page.id}>
      <div className="copy">
        <p className="company">
          {page.company}　<span>{page.role}</span>
        </p>
        <h3>{page.cardTitle}</h3>
        <p>{page.cardDescription}</p>
        <p className="scope">{page.scope}</p>
        <Link className="action" to={page.route}>
          {s.workCta} ↗
        </Link>
      </div>
      <div className="device">
        {first ? <Match /> : <Builder />}
      </div>
    </div>
  )
}
export default function Home() {
  return (
    <>
      <Hero />
      <div className="homeSurface">
        <Navigation />
        <section className="wrap work">
          <h2 className="eyebrow" id="work" tabIndex={-1}>
            {home.workHeading}
          </h2>
          {home.workOrder.map((id) => (
            <Work key={id} page={id === 'match' ? match : xbuilder} />
          ))}
        </section>
        <Research />
        <About />
      </div>
    </>
  )
}
