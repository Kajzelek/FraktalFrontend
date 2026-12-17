import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getPublicCourse, getPublicCourses } from '../api/publicCourseApi'
import { useAuth } from '../auth/AuthContext'
import { CourseOfferCard } from '../components/CourseOfferCard'
import type { PublicChapter, PublicCourseSummary } from '../types/publicCourse'

const features = [
  {
    icon: '▶',
    title: 'Lekcje wideo',
    text: 'Każdy temat wytłumaczony od podstaw, a potem przećwiczony na zadaniach maturalnych.',
  },
  {
    icon: '✎',
    title: 'Notatki PDF',
    text: 'Wzory, schematy i zadania do samodzielnego rozwiązania, gotowe do wydruku.',
  },
  {
    icon: '∞',
    title: 'Dostęp na zawsze',
    text: 'Płacisz raz i wracasz do lekcji, kiedy chcesz, aż do samej matury i dłużej.',
  },
  {
    icon: '✓',
    title: 'Postęp pod kontrolą',
    text: 'Oznaczasz ukończone lekcje i od razu widzisz, ile materiału zostało.',
  },
]

const steps = [
  {
    title: 'Załóż darmowe konto',
    text: 'Rejestracja zajmuje chwilę i do niczego nie zobowiązuje.',
  },
  {
    title: 'Obejrzyj darmową lekcję',
    text: 'Sprawdź, czy taki sposób tłumaczenia Ci odpowiada, zanim cokolwiek kupisz.',
  },
  {
    title: 'Kup kurs i ucz się we własnym tempie',
    text: 'Płacisz BLIK-iem, Przelewy24 albo kartą. Dostęp otrzymujesz od razu po płatności.',
  },
]

const faq = [
  {
    question: 'Który kurs wybrać: podstawowy czy rozszerzony?',
    answer:
      'Wybierz kurs odpowiadający poziomowi, na którym zdajesz maturę z matematyki. Kurs rozszerzony obejmuje dodatkowe działy, które pojawiają się tylko na maturze rozszerzonej.',
  },
  {
    question: 'Jak długo mam dostęp do kursu?',
    answer: 'Na zawsze. Płacisz jednorazowo, bez abonamentu, i możesz wracać do lekcji w dowolnym momencie.',
  },
  {
    question: 'Czy mogę obejrzeć coś przed zakupem?',
    answer:
      'Tak. Wybrane lekcje są dostępne za darmo. Wystarczy założyć konto, żeby je obejrzeć i sprawdzić, czy kurs jest dla Ciebie.',
  },
  {
    question: 'Jak mogę zapłacić?',
    answer:
      'BLIK-iem, szybkim przelewem Przelewy24 albo kartą płatniczą. Płatności obsługuje Stripe, a dostęp do kursu włącza się automatycznie po zaksięgowaniu płatności.',
  },
  {
    question: 'Czy mogę uczyć się na telefonie?',
    answer: 'Tak. Platforma działa w przeglądarce na komputerze, tablecie i telefonie, bez instalowania aplikacji.',
  },
]

export function HomePage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [courses, setCourses] = useState<PublicCourseSummary[]>([])
  const [programs, setPrograms] = useState<Record<string, PublicChapter[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void loadCourses()
  }, [])

  useEffect(() => {
    if (!location.hash) {
      return
    }

    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [location.hash, loading])

  async function loadCourses() {
    setLoading(true)
    setError('')

    try {
      const list = await getPublicCourses()
      setCourses(list)

      const details = await Promise.all(list.map((course) => getPublicCourse(course.id)))
      setPrograms(Object.fromEntries(details.map((detail) => [detail.course.id, detail.chapters])))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursów.')
    } finally {
      setLoading(false)
    }
  }

  const freeLessonId = courses.find((course) => course.firstFreeLessonId)?.firstFreeLessonId ?? null

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-badge">Matura z matematyki · poziom podstawowy i rozszerzony</p>
          <h1>
            Zrozum matematykę. <span>Zdaj maturę</span> spokojnie.
          </h1>
          <p className="hero-lead">
            Kursy wideo, które prowadzą Cię krok po kroku przez cały materiał: od podstaw, przez typowe zadania, aż po
            arkusze maturalne.
          </p>
          <div className="hero-actions">
            <a href="#kursy" className="button-link accent-link hero-button">
              Zobacz kursy
            </a>
            {freeLessonId ? (
              <Link to={`/lessons/${freeLessonId}`} className="button-link secondary-link hero-button">
                Obejrzyj darmową lekcję
              </Link>
            ) : (
              !isAuthenticated && (
                <Link to="/register" className="button-link secondary-link hero-button">
                  Załóż darmowe konto
                </Link>
              )
            )}
          </div>
          <ul className="hero-points">
            <li>Jednorazowa płatność</li>
            <li>Dostęp na zawsze</li>
            <li>BLIK, Przelewy24, karta</li>
          </ul>
        </div>

        <HeroIllustration />
      </section>

      <section className="feature-grid" aria-label="Co dostajesz">
        {features.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <span className="feature-icon" aria-hidden="true">
              {feature.icon}
            </span>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </section>

      <section className="home-section" id="kursy">
        <div className="home-section-heading">
          <p className="eyebrow">Kursy</p>
          <h2>Wybierz swój poziom matury</h2>
          <p className="muted">Każdy kurs kupujesz w całości: wszystkie rozdziały, lekcje i materiały.</p>
        </div>

        {error && <div className="alert">{error}</div>}

        {loading ? (
          <p className="muted">Ładowanie kursów...</p>
        ) : courses.length === 0 ? (
          !error && <p className="muted">Kursy pojawią się tu wkrótce.</p>
        ) : (
          <div className="offer-grid">
            {courses.map((course) => (
              <CourseOfferCard course={course} chapters={programs[course.id]} key={course.id} />
            ))}
          </div>
        )}
      </section>

      <section className="home-section" id="jak-to-dziala">
        <div className="home-section-heading">
          <p className="eyebrow">Jak to działa</p>
          <h2>Trzy kroki do nauki</h2>
        </div>

        <ol className="steps">
          {steps.map((step, index) => (
            <li className="step" key={step.title}>
              <span className="step-number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section" id="faq">
        <div className="home-section-heading">
          <p className="eyebrow">FAQ</p>
          <h2>Najczęstsze pytania</h2>
        </div>

        <div className="faq-list">
          {faq.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2>Zacznij od darmowej lekcji</h2>
          <p>Załóż konto i sprawdź, jak wygląda nauka na Fraktalu. Kurs kupisz, kiedy zechcesz.</p>
        </div>
        <Link to={isAuthenticated ? '/courses' : '/register'} className="button-link accent-link hero-button">
          {isAuthenticated ? 'Przejdź do kursów' : 'Załóż darmowe konto'}
        </Link>
      </section>
    </div>
  )
}

function HeroIllustration() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-board">
        <svg viewBox="0 0 360 260" className="hero-graph">
          <defs>
            <linearGradient id="curve" x1="0" x2="1">
              <stop offset="0" stopColor="#2dd4bf" />
              <stop offset="1" stopColor="#5eead4" />
            </linearGradient>
          </defs>
          <g stroke="rgba(255,255,255,0.08)">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} x1={i * 36} y1="0" x2={i * 36} y2="260" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 36 + 4} x2="360" y2={i * 36 + 4} />
            ))}
          </g>
          <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.5">
            <line x1="0" y1="184" x2="360" y2="184" />
            <line x1="144" y1="0" x2="144" y2="260" />
          </g>
          <path
            d="M36 4 Q 180 440 324 4"
            fill="none"
            stroke="url(#curve)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="120" cy="184" r="6" fill="#ffffff" />
          <circle cx="240" cy="184" r="6" fill="#ffffff" />
          <circle cx="180" cy="222" r="7" fill="#2dd4bf" stroke="#ffffff" strokeWidth="2" />
        </svg>
        <span className="hero-formula hero-formula-main">f(x) = ax² + bx + c</span>
        <span className="hero-formula hero-formula-side">Δ = b² − 4ac</span>
      </div>

      <div className="hero-progress-card">
        <span className="hero-progress-label">Twój postęp</span>
        <strong>Funkcja kwadratowa</strong>
        <div className="progress-track">
          <div style={{ width: '72%' }} />
        </div>
        <span className="hero-progress-meta">8 z 11 lekcji ukończonych</span>
      </div>
    </div>
  )
}
