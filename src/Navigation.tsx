import { Link } from 'react-router-dom'
import { s } from './content'
export default function Navigation() {
  return (
    <header className="siteNav wrap flex items-center justify-between">
      <Link to="/" aria-label={s.homeLink}>
        <svg
          width="36"
          height="36"
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        >
          <ellipse
            cx="20"
            cy="20"
            rx="8"
            ry="18"
            transform="rotate(40 20 20)"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="8"
            ry="18"
            transform="rotate(-40 20 20)"
          />
        </svg>
      </Link>
      <nav className="flex">
        {s.navigation.map((n) => (
          <Link to={n.href} state={{ heroJump: true }} key={n.href}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
