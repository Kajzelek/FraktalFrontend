import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseContent } from '../api/courseApi'
import { checkoutCourse } from '../api/paymentApi'
import { getPublicCourse } from '../api/publicCourseApi'
import { useAuth } from '../auth/AuthContext'
import { CourseDetail } from '../components/CourseDetail'
import type { CourseContent } from '../types/course'
import type { PublicCourseDetail } from '../types/publicCourse'

export function CourseDetailPage() {
  const { courseId } = useParams()
  const { token, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<CourseContent | null>(null)
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => new Set())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState('')
  const guest = !isAuthenticated

  useEffect(() => {
    if (courseId && !authLoading) {
      void loadCourse(courseId)
    }
  }, [courseId, token, authLoading])

  async function loadCourse(id: string) {
    setLoading(true)
    setError('')

    try {
      const content = token ? await getCourseContent(id, token) : toCourseContent(await getPublicCourse(id))
      setCourse(content)
      setCompletedLessonIds(getCompletedLessonIds(content))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursu.')
    } finally {
      setLoading(false)
    }
  }

  async function buyCourse(id: string) {
    if (guest) {
      navigate('/login', { state: { from: { pathname: `/courses/${id}` } } })
      return
    }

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
        guest={guest}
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

function toCourseContent({ course, chapters }: PublicCourseDetail): CourseContent {
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    category: course.category,
    thumbnailUrl: course.thumbnailUrl ?? '',
    price: course.price,
    published: true,
    hasAccess: false,
    chapters: chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      position: chapter.position,
      lessons: chapter.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description ?? '',
        position: lesson.position,
        free: lesson.free,
        locked: !lesson.free,
        completed: false,
        durationMinutes: lesson.durationMinutes,
      })),
    })),
  }
}
