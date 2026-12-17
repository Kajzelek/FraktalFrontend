import { LogoMark } from './Logo'

export function AuthShowcase() {
  return (
    <aside className="auth-showcase">
      <LogoMark size={48} />
      <h2>Matematyka do matury, krok po kroku.</h2>
      <ul>
        <li>Lekcje wideo z omówieniem zadań maturalnych</li>
        <li>Notatki i materiały PDF do lekcji</li>
        <li>Dożywotni dostęp do kupionego kursu</li>
      </ul>
      <div className="auth-showcase-formulas" aria-hidden="true">
        <span>Δ = b² − 4ac</span>
        <span>aₙ = a₁ + (n − 1)r</span>
        <span>sin²α + cos²α = 1</span>
      </div>
    </aside>
  )
}
