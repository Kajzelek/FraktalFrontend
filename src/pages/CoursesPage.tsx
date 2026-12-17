import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCourseCatalog } from '../api/courseApi'
import { checkoutCourse } from '../api/paymentApi'
import { getPublicCourses } from '../api/publicCourseApi'
import { useAuth } from '../auth/AuthContext'
import { CourseList } from '../components/CourseList'
import { CourseOfferCard } from '../components/CourseOfferCard'
import type { Course } from '../types/course'
import type { PublicCourseSummary } from '../types/publicCourse'

export function CoursesPage() {
  const { token, isAuthenticated, loading: authLoading } = useAuth()

  if (authLoading) {
    return <p className="muted">Ładowanie kursów...</p>
  }

  return isAuthenticated ? <StudentCourses token={token} /> : <PublicCourses />
}

function StudentCourses({ token }: { token: string }) {
  const navigate = useNavigate()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void loadCourses()
  }, [token])

  async function loadCourses() {
    setLoading(true)
    setError('')

    try {
      setCourses(await getCourseCatalog(token))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursów.')
    } finally {
      setLoading(false)
    }
  }

  async function buyCourse(courseId: string) {
    setLoading(true)
    setError('')

    try {
      const payment = await checkoutCourse(courseId, token)
      window.location.assign(payment.paymentUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się rozpocząć płatności.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {error && <div className="alert">{error}</div>}
      <CourseList
        courses={courses}
        loading={loading}
        onBuyCourse={(courseId) => void buyCourse(courseId)}
        onOpenCourse={(courseId) => navigate(`/courses/${courseId}`)}
      />
    </>
  )
}

function PublicCourses() {
  const [courses, setCourses] = useState<PublicCourseSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void loadCourses()
  }, [])

  async function loadCourses() {
    setLoading(true)
    setError('')

    try {
      setCourses(await getPublicCourses())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursów.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="content-grid">
      <div className="section-heading">
        <p className="eyebrow">Kursy</p>
        <h2>Wszystkie kursy</h2>
        <p className="muted">Wybierz poziom matury. Każdy kurs kupujesz w całości, z dostępem na zawsze.</p>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <p className="muted">Ładowanie kursów...</p>
      ) : courses.length === 0 ? (
        !error && <p className="muted">Kursy pojawią się tu wkrótce.</p>
      ) : (
        <div className="offer-grid">
          {courses.map((course) => (
            <CourseOfferCard course={course} key={course.id} />
          ))}
        </div>
      )}
    </section>
  )
}
