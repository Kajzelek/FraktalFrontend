import { formatCoursePrice } from '../utils/format'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteCourse, getAdminCourses, publishCourse, unpublishCourse } from '../api/courseApi'
import { useAuth } from '../auth/AuthContext'
import type { AdminCourse } from '../types/course'

export function AdminCoursesPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    void loadCourses()
  }, [token])

  async function loadCourses() {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      setCourses(await getAdminCourses(token))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać kursów admina.')
    } finally {
      setLoading(false)
    }
  }

  async function togglePublish(course: AdminCourse) {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const updated = course.published
        ? await unpublishCourse(course.id, token)
        : await publishCourse(course.id, token)

      setCourses((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      setSuccess(updated.published ? 'Kurs został opublikowany.' : 'Kurs został ukryty.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zmienić publikacji kursu.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(course: AdminCourse) {
    const confirmed = window.confirm(
      `Czy na pewno chcesz usunąć kurs "${course.title}"? Tej operacji nie da się cofnąć.`,
    )

    if (!confirmed) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await deleteCourse(course.id, token)
      setCourses((current) => current.filter((item) => item.id !== course.id))
      setSuccess('Kurs został usunięty.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się usunąć kursu.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-heading-row">
        <div className="section-heading">
          <p className="eyebrow">Admin</p>
          <h2>Kursy</h2>
        </div>
        <Link className="button-link" to="/admin/courses/new">
          Dodaj kurs
        </Link>
      </div>

      {error && <div className="alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      {loading && courses.length === 0 ? (
        <p className="muted">Ładowanie kursów...</p>
      ) : courses.length === 0 ? (
        <p className="muted">Nie ma jeszcze kursów.</p>
      ) : (
        <div className="admin-table">
          {courses.map((course) => (
            <article className="admin-course-row" key={course.id}>
              <div>
                <div className="lesson-title-line">
                  <h3>{course.title}</h3>
                  <span className={course.published ? 'status done' : 'status locked'}>
                    {course.published ? 'Opublikowany' : 'Ukryty'}
                  </span>
                </div>
                <p>{course.description}</p>
                <div className="course-meta">
                  <span>{course.category}</span>
                  <span>{formatCoursePrice(course.price)}</span>
                </div>
              </div>

              <div className="admin-row-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => navigate(`/courses/${course.id}`)}
                >
                  Podgląd
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => navigate(`/admin/courses/${course.id}/chapters`)}
                >
                  Rozdziały
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => navigate(`/admin/courses/${course.id}/edit`)}
                >
                  Edytuj
                </button>
                <button type="button" disabled={loading} onClick={() => void togglePublish(course)}>
                  {course.published ? 'Ukryj' : 'Opublikuj'}
                </button>
                <button type="button" disabled={loading} onClick={() => void handleDelete(course)}>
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
