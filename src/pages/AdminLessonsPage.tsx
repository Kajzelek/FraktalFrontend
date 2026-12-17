import { MathText } from '../components/MathText'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseChapters } from '../api/chapterApi'
import { getCourse } from '../api/courseApi'
import { createLesson, deleteLesson, getChapterLessons, updateLesson } from '../api/lessonApi'
import { useAuth } from '../auth/AuthContext'
import { AdminBreadcrumbs } from '../components/AdminBreadcrumbs'
import { AdminLessonForm } from '../components/AdminLessonForm'
import type { Chapter } from '../types/chapter'
import type { AdminCourse } from '../types/course'
import type { AdminLesson, LessonFormRequest } from '../types/lesson'

const emptyLesson: LessonFormRequest = {
  title: '',
  description: '',
  position: 0,
  videoUrl: '',
  pdfUrl: '',
  free: false,
  durationMinutes: null,
}

export function AdminLessonsPage() {
  const { courseId, chapterId } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<AdminCourse | null>(null)
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [lessons, setLessons] = useState<AdminLesson[]>([])
  const [form, setForm] = useState<LessonFormRequest>(emptyLesson)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (courseId && chapterId) {
      void loadData(courseId, chapterId)
    }
  }, [courseId, chapterId, token])

  async function loadData(selectedCourseId: string, selectedChapterId: string) {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const [courseData, chapterList, lessonList] = await Promise.all([
        getCourse(selectedCourseId, token),
        getCourseChapters(selectedCourseId, token),
        getChapterLessons(selectedChapterId, token),
      ])

      setCourse(courseData)
      setChapter(chapterList.find((item) => item.id === selectedChapterId) ?? null)
      setLessons(sortLessons(lessonList))
      setForm({ ...emptyLesson, position: lessonList.length })
      setEditingLessonId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać lekcji.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!chapterId) {
      setError('Brak identyfikatora rozdziału.')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const request = normalizeRequest(form)
      const editing = Boolean(editingLessonId)
      const saved = editingLessonId
        ? await updateLesson(editingLessonId, request, token)
        : await createLesson(chapterId, request, token)
      const nextLessons = editingLessonId
        ? lessons.map((lesson) => (lesson.id === saved.id ? saved : lesson))
        : [...lessons, saved]

      setLessons(sortLessons(nextLessons))
      resetForm(nextLessons.length)
      setSuccess(editing ? 'Lekcja została zapisana.' : 'Lekcja została dodana.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać lekcji.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(lesson: AdminLesson) {
    const confirmed = window.confirm(
      `Czy na pewno chcesz usunąć lekcję "${lesson.title}"? Tej operacji nie da się cofnąć.`,
    )

    if (!confirmed) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await deleteLesson(lesson.id, token)
      const nextLessons = lessons.filter((item) => item.id !== lesson.id)

      setLessons(nextLessons)
      if (editingLessonId === lesson.id) {
        resetForm(nextLessons.length)
      }
      setSuccess('Lekcja została usunięta.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się usunąć lekcji.')
    } finally {
      setLoading(false)
    }
  }

  function startEdit(lesson: AdminLesson) {
    setSuccess('')
    setEditingLessonId(lesson.id)
    setForm({
      title: lesson.title,
      description: lesson.description ?? '',
      position: lesson.position,
      videoUrl: lesson.videoUrl ?? '',
      pdfUrl: lesson.pdfUrl ?? '',
      free: lesson.free,
      durationMinutes: lesson.durationMinutes,
    })
  }

  function resetForm(nextPosition = lessons.length) {
    setEditingLessonId(null)
    setForm({ ...emptyLesson, position: Math.max(nextPosition, 0) })
  }

  if (!courseId || !chapterId) {
    return <div className="alert">Brak identyfikatora kursu lub rozdziału.</div>
  }

  return (
    <section className="admin-page">
      <AdminBreadcrumbs
        items={[
          { label: 'Kursy', to: '/admin/courses' },
          { label: course?.title ?? 'Rozdziały', to: `/admin/courses/${courseId}/chapters` },
          { label: chapter?.title ?? 'Lekcje' },
        ]}
      />

      <div className="admin-heading-row">
        <div className="section-heading">
          <p className="eyebrow">Admin</p>
          <h2>Lekcje</h2>
          <p className="muted">
            {[course?.title, chapter?.title].filter(Boolean).join(' / ') || 'Wybrany rozdział'}
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={() => navigate(`/admin/courses/${courseId}/chapters`)}
        >
          Wróć do rozdziałów
        </button>
      </div>

      {error && <div className="alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      <AdminLessonForm
        value={form}
        loading={loading}
        submitLabel={editingLessonId ? 'Zapisz lekcję' : 'Dodaj lekcję'}
        onChange={setForm}
        onSubmit={(event) => void handleSubmit(event)}
        onCancel={editingLessonId ? resetForm : undefined}
      />

      {loading && lessons.length === 0 ? (
        <p className="muted">Ładowanie lekcji...</p>
      ) : lessons.length === 0 ? (
        <p className="muted">Ten rozdział nie ma jeszcze lekcji.</p>
      ) : (
        <div className="admin-table">
          {sortLessons(lessons).map((lesson) => (
            <article className="admin-course-row" key={lesson.id}>
              <div>
                <div className="lesson-title-line">
                  <h3>{lesson.title}</h3>
                  <span className="status free">Pozycja {lesson.position}</span>
                  <span className={lesson.free ? 'status done' : 'status locked'}>
                    {lesson.free ? 'Darmowa' : 'Płatna'}
                  </span>
                </div>
                <MathText text={lesson.description} />
                <div className="course-meta">
                  <span>{lesson.durationMinutes ?? 0} min</span>
                  <span>{lesson.videoUrl ? 'Wideo' : 'Brak wideo'}</span>
                  <span>{lesson.pdfUrl ? 'PDF' : 'Brak PDF'}</span>
                </div>
              </div>

              <div className="admin-row-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() =>
                    navigate(`/admin/courses/${courseId}/chapters/${chapterId}/lessons/${lesson.id}/materials`)
                  }
                >
                  Materiały
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => navigate(`/lessons/${lesson.id}`)}
                >
                  Podgląd
                </button>
                <button type="button" className="secondary-button" disabled={loading} onClick={() => startEdit(lesson)}>
                  Edytuj
                </button>
                <button type="button" disabled={loading} onClick={() => void handleDelete(lesson)}>
                  Usuń
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function normalizeRequest(request: LessonFormRequest) {
  return {
    ...request,
    title: request.title.trim(),
    description: request.description.trim(),
    videoUrl: request.videoUrl.trim(),
    pdfUrl: request.pdfUrl.trim(),
  }
}

function sortLessons(lessons: AdminLesson[]) {
  return [...lessons].sort((a, b) => a.position - b.position)
}
