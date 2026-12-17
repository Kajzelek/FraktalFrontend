import { Link } from 'react-router-dom'

type LogoProps = {
  to?: string
  inverted?: boolean
}

export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--color-navy-900)" />
      <g fill="var(--color-teal-400)">
        <path d="M32 12 42 29.3H22z" />
        <path d="M22 29.3 32 46.6H12z" />
        <path d="M42 29.3 52 46.6H32z" />
      </g>
    </svg>
  )
}

export function Logo({ to = '/', inverted = false }: LogoProps) {
  return (
    <Link to={to} className={inverted ? 'logo logo-inverted' : 'logo'} aria-label="Fraktal – strona główna">
      <LogoMark />
      <span className="logo-text">
        Fraktal
        <small>kursy matematyki</small>
      </span>
    </Link>
  )
}
