import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Logo inverted />
          <p>Kursy wideo z matematyki, które prowadzą krok po kroku do matury podstawowej i rozszerzonej.</p>
        </div>

        <nav className="footer-links" aria-label="Informacje">
          <Link to="/regulamin">Regulamin</Link>
          <Link to="/polityka-prywatnosci">Polityka prywatności</Link>
          <Link to="/kontakt">Kontakt</Link>
        </nav>
      </div>
      <div className="site-footer-bottom">© {year} Fraktal. Wszystkie prawa zastrzeżone.</div>
    </footer>
  )
}
