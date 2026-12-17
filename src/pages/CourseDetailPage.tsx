import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseContent } from '../api/courseApi'
import { checkoutCourse } from '../api/paymentApi'
import { useAuth } from '../auth/AuthContext'
import { CourseDetail } from '../components/CourseDetail'
import type { CourseContent } from '../types/course'

export function CourseDetailPage() {
  const { courseId } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<CourseContent | null>(null)
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => new Set())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState('')

  useEffect(() => {
    if (courseId) {
      void loadCourse(courseId)
    }
  }, [courseId, token])

  async function loadCourse(id: string) {
    setLoading(true)
    setError('')

    try {
      const content = await getCourseContent(id, token)
      setCourse(content)
      setCompletedLessonIds(getCompletedLessonIds(content))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursu.')
    } finally {
      setLoading(false)
    }
  }

  async function buyCourse(id: string) {
    setBuying(true)
    setBuyError('')

    try {
      const payment = await checkoutCourse(id, token)
      window.location.assign(payment.paymentUrl)
    } catch (err) {
      setBuyError(err instanceof Error ? err.message : 'Nie udało się rozpocząć płatności.')
      setBuying(false)
    }
  }

  if (!courseId) {
    return <div className="alert">Brak identyfikatora kursu.</div>
  }

  if (error) {
    return <div className="alert">{error}</div>
  }

  if (!course) {
    return <p className="muted">Ładowanie kursu...</p>
  }

  return (
    <>
      {buyError && <div className="alert">{buyError}</div>}
      <CourseDetail
        course={course}
        loading={loading}
        buying={buying}
        completedLessonIds={completedLessonIds}
        onBack={() => navigate('/courses')}
        onBuy={() => void buyCourse(course.id)}
        onOpenLesson={(lessonId) => navigate(`/lessons/${lessonId}`)}
      />
    </>
  )
}

function getCompletedLessonIds(course: CourseContent) {
  return new Set(
    course.chapters.flatMap((chapter) =>
      chapter.lessons.filter((lesson) => lesson.completed).map((lesson) => lesson.id),
    ),
  )
}
