import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseContent } from '../api/courseApi'
import { completeLesson, getLessonPlayer } from '../api/lessonApi'
import { useAuth } from '../auth/AuthContext'
import { LessonPlayerView } from '../components/LessonPlayerView'
import type { CourseContent } from '../types/course'
import type { LessonPlayer } from '../types/lesson'
import { ApiError } from '../api/client'

export function LessonPage() {
  const { lessonId } = useParams()
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [lesson, setLesson] = useState<LessonPlayer | null>(null)
  const [completed, setCompleted] = useState(false)
  const [course, setCourse] = useState<CourseContent | null>(null)
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => new Set())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (lessonId) {
      void loadLesson(lessonId)
    }
  }, [lessonId, token])

  async function loadLesson(id: string) {
    setLoading(true)
    setError('')

    try {
      const player = await getLessonPlayer(id, token)
      setLesson(player)
      setCompleted(player.completed)
      void loadCourse(player.courseId)
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setError('Ta lekcja jest dostępna po zakupie kursu. Darmowe lekcje podglądowe znajdziesz na stronie kursu.')
      } else {
        setError(err instanceof Error ? err.message : 'Nie udało się pobrać lekcji.')
      }
    } finally {
      setLoading(false)
    }
  }

  async function loadCourse(courseId: string) {
    if (course?.id === courseId) {
      return
    }

    try {
      const content = await getCourseContent(courseId, token)
      setCourse(content)
      setCompletedLessonIds(
        new Set(content.chapters.flatMap((chapter) => chapter.lessons.filter((item) => item.completed).map((item) => item.id))),
      )
    } catch {
      // Spis lekcji jest dodatkiem: bez niego lekcja nadal działa.
      setCourse(null)
    }
  }

  async function handleComplete() {
    if (!lesson) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const progress = await completeLesson(lesson.lessonId, token)
      setCompleted(progress.completed)
      if (progress.completed) {
        setCompletedLessonIds((ids) => new Set(ids).add(lesson.lessonId))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać postępu.')
    } finally {
      setLoading(false)
    }
  }

  if (!lessonId) {
    return <div className="alert">Brak identyfikatora lekcji.</div>
  }

  if (error) {
    return <div className="alert">{error}</div>
  }

  if (!lesson) {
    return <p className="muted">Ładowanie lekcji...</p>
  }

  return (
    <LessonPlayerView
      lesson={lesson}
      token={token}
      course={course}
      completedLessonIds={completedLessonIds}
      loading={loading}
      completed={completed}
      canTrackProgress={user?.role === 'ROLE_STUDENT'}
      onBack={() => navigate(`/courses/${lesson.courseId}`)}
      onComplete={() => void handleComplete()}
      onOpenLesson={(nextLessonId) => {
        if (nextLessonId) {
          navigate(`/lessons/${nextLessonId}`)
        }
      }}
    />
  )
}
