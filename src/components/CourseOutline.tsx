import { Link } from 'react-router-dom'
import type { CourseContent } from '../types/course'

type CourseOutlineProps = {
  course: CourseContent
  currentLessonId: string
  completedLessonIds: Set<string>
}

export function CourseOutline({ course, currentLessonId, completedLessonIds }: CourseOutlineProps) {
  const lessons = course.chapters.flatMap((chapter) => chapter.lessons)
  const completedCount = lessons.filter((lesson) => completedLessonIds.has(lesson.id)).length
  const percent = lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100)

  return (
    <aside className="course-outline" aria-label="Spis lekcji">
      <div className="course-outline-header">
        <Link to={`/courses/${course.id}`} className="course-outline-title">
          {course.title}
        </Link>
        <div className="progress-row">
          <span>
            {completedCount} z {lessons.length} lekcji
          </span>
          <strong>{percent}%</strong>
        </div>
        <div className="progress-track">
          <div style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="course-outline-body">
        {course.chapters.map((chapter) => {
          const containsCurrent = chapter.lessons.some((lesson) => lesson.id === currentLessonId)

          return (
            <details className="outline-chapter" key={chapter.id} open={containsCurrent || undefined}>
              <summary>
                <span className="outline-chapter-number">{chapter.position + 1}</span>
                <span className="outline-chapter-title">{chapter.title}</span>
              </summary>

              <ol className="outline-lessons">
                {chapter.lessons.map((lesson) => {
                  const current = lesson.id === currentLessonId
                  const done = completedLessonIds.has(lesson.id)
                  const className = [
                    'outline-lesson',
                    current ? 'current' : '',
                    done ? 'done' : '',
                    lesson.locked ? 'locked' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')
                  const content = (
                    <>
                      <span className="outline-lesson-icon" aria-hidden="true">
                        {done ? '✓' : lesson.locked ? '🔒' : current ? '▶' : ''}
                      </span>
                      <span className="outline-lesson-title">{lesson.title}</span>
                      {lesson.durationMinutes ? (
                        <span className="outline-lesson-duration">{lesson.durationMinutes} min</span>
                      ) : null}
                    </>
                  )

                  return (
                    <li key={lesson.id}>
                      {lesson.locked ? (
                        <span className={className} title="Dostępna po zakupie kursu">
                          {content}
                        </span>
                      ) : (
                        <Link
                          to={`/lessons/${lesson.id}`}
                          className={className}
                          aria-current={current ? 'page' : undefined}
                        >
                          {content}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ol>
            </details>
          )
        })}
      </div>
    </aside>
  )
}
