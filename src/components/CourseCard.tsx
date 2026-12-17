import { formatCoursePrice } from '../utils/format'
import { CourseCover } from './CourseCover'
import type { Course } from '../types/course'

type CourseCardProps = {
  course: Course
  onOpen: (courseId: string) => void
  onBuy: (courseId: string) => void
}

export function CourseCard({ course, onOpen, onBuy }: CourseCardProps) {
  const canOpen = course.hasAccess || course.freePreviewAvailable
  const canBuy = !course.hasAccess && course.price > 0

  return (
    <article className="course-card">
      <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
      <div className="course-body">
        <div className="course-meta">
          <span>{course.category}</span>
          <span className="course-price">{course.hasAccess ? 'Kupiony' : formatCoursePrice(course.price)}</span>
        </div>

        <h3>{course.title}</h3>
        <p>{course.description}</p>

        <div className="progress-row">
          <span>
            Postęp ({course.completedLessons}/{course.lessonsCount})
          </span>
          <strong>{Math.round(course.progressPercent)}%</strong>
        </div>
        <div className="progress-track">
          <div style={{ width: `${Math.min(course.progressPercent, 100)}%` }} />
        </div>

        <div className="course-actions">
          {canOpen && (
            <button type="button" className={canBuy ? 'secondary-button' : undefined} onClick={() => onOpen(course.id)}>
              {course.hasAccess ? 'Kontynuuj' : 'Podgląd'}
            </button>
          )}

          {canBuy && (
            <button type="button" className="accent-button" onClick={() => onBuy(course.id)}>
              Kup kurs
            </button>
          )}

          {!canOpen && !canBuy && (
            <button type="button" disabled>
              Brak dostępu
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
