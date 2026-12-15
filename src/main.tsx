import { matchTitles } from './MatchFrame'
import Navigation from './Navigation'
import {
  lazy,
  Suspense,
  useLayoutEffect,
  Component,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, useLocation } from 'react-router-dom'
import { Contact, s, home, about, match, xbuilder, research } from './content'
import Home from './Home'
import './style.css'
const pages = [match, xbuilder, research]
const details = [
  () => import('./generated/match.json'),
  () => import('./generated/xbuilder.json'),
  () => import('./generated/research.json'),
].map((load, i) =>
  lazy(async () => {
    const [{ default: Detail }, { default: nodes }, titles] = await Promise.all(
      [import('./Detail'), load(), i === 0 ? matchTitles() : []],
    )
    return {
      default: () => <Detail page={pages[i]} nodes={nodes} titles={titles} />,
    }
  }),
)
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <article>
        {s.errorText}
        <button onClick={() => location.reload()}>{s.retryLabel}</button>
      </article>
    ) : (
      this.props.children
    )
  }
}
function Page() {
  const loc = useLocation(),
    i = pages.findIndex((p) => loc.pathname === p.route),
    Page = details[i],
    root = loc.pathname === '/'
  useLayoutEffect(() => {
    const page = root ? home : pages[i]
    document.title = page?.pageTitle ?? s.notFoundTitle
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', page?.description ?? s.notFoundText)
    const target = document.getElementById(loc.hash.slice(1))
    if (target) {
      target.focus({ preventScroll: true })
      target.scrollIntoView({
        behavior:
          root &&
          loc.state?.heroJump &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'smooth'
            : 'instant',
      })
    } else {
      if (!root || loc.key !== 'default') scrollTo(0, 0)
      if (loc.key !== 'default')
        document.querySelector('main')?.focus({ preventScroll: true })
    }
  }, [loc, i, root])
  return root ? (
    <Home />
  ) : Page ? (
    <Page />
  ) : (
    <article>
      <h1>{s.notFoundTitle}</h1>
      <p>{s.notFoundText}</p>
      <Link to="/">{s.homeLink}</Link>
    </article>
  )
}
function App() {
  const loc = useLocation()
  return (
    <>
      <a className="skip" href="#main">
        {s.skipLink}
      </a>
      {loc.pathname !== '/' && <Navigation />}
      <main id="main" tabIndex={-1}>
        <Boundary key={loc.pathname}>
          <Suspense fallback={<progress />}>
            <Page />
          </Suspense>
        </Boundary>
      </main>
      {loc.pathname !== '/' && (
        <footer className="wrap flex justify-between items-center">
          <span>© {about.nameEn}</span>
          <Contact />
          <Link to={loc.pathname}>{s.backToTop} ↑</Link>
        </footer>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
import './home.css'
