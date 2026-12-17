import { formatCoursePrice } from '../utils/format'
import { CourseCover } from './CourseCover'
import type { CourseContent } from '../types/course'

type CourseDetailProps = {
  course: CourseContent
  loading: boolean
  buying: boolean
  completedLessonIds: Set<string>
  onBack: () => void
  onBuy: () => void
  onOpenLesson: (lessonId: string) => void
}

export function CourseDetail({ course, loading, buying, completedLessonIds, onBack, onBuy, onOpenLesson }: CourseDetailProps) {
  const chapterCount = course.chapters.length
  const lessons = course.chapters.flatMap((chapter) => chapter.lessons)
  const lessonCount = lessons.length
  const totalMinutes = lessons.reduce((sum, lesson) => sum + (lesson.durationMinutes ?? 0), 0)

  return (
    <section className="course-detail">
      <button type="button" className="back-link" onClick={onBack}>
        ← Wszystkie kursy
      </button>

      <div className="course-detail-hero">
        <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
        <div className="course-detail-info">
          <p className="eyebrow">{course.category}</p>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="detail-stats">
            <span>{chapterCount} {pluralize(chapterCount, 'rozdział', 'rozdziały', 'rozdziałów')}</span>
            <span>{lessonCount} {pluralize(lessonCount, 'lekcja', 'lekcje', 'lekcji')}</span>
            {totalMinutes > 0 && <span>{formatDuration(totalMinutes)}</span>}
          </div>

          {course.hasAccess ? (
            <div className="access-badge">Masz dożywotni dostęp do tego kursu</div>
          ) : (
            <div className="buy-box">
              <div>
                <span className="buy-box-label">Cena kursu</span>
                <strong className="buy-box-price">{formatCoursePrice(course.price)}</strong>
                <span className="buy-box-note">Jednorazowa płatność, dostęp na zawsze</span>
              </div>
              {course.price > 0 && (
                <button type="button" className="accent-button" disabled={buying} onClick={onBuy}>
                  {buying ? 'Przekierowuję do płatności...' : 'Kup kurs'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <p className="muted">Ładowanie kursu...</p>
      ) : course.chapters.length === 0 ? (
        <p className="muted">Ten kurs nie ma jeszcze rozdziałów.</p>
      ) : (
        <div className="chapter-list">
          {course.chapters.map((chapter) => (
            <section className="chapter-section" key={chapter.id}>
              <div className="chapter-heading">
                <span>Rozdział {chapter.position + 1}</span>
                <h3>{chapter.title}</h3>
              </div>

              <div className="lesson-list">
                {chapter.lessons.map((lesson) => (
                  <article className="lesson-row" key={lesson.id}>
                    <div>
                      <div className="lesson-title-line">
                        <h4>{lesson.title}</h4>
                        {(lesson.completed || completedLessonIds.has(lesson.id)) && (
                          <span className="status done">Ukończona</span>
                        )}
                        {lesson.locked && <span className="status locked">Po zakupie</span>}
                        {lesson.free && !lesson.locked && <span className="status free">Darmowa</span>}
                      </div>
                      <p>{lesson.description}</p>
                    </div>

                    <div className="lesson-actions">
                      <span>{lesson.durationMinutes ?? '-'} min</span>
                      <button
                        type="button"
                        className={lesson.locked ? 'secondary-button' : undefined}
                        disabled={lesson.locked || loading}
                        onClick={() => onOpenLesson(lesson.id)}
                      >
                        {lesson.locked ? 'Zablokowana' : 'Otwórz lekcję'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  )
}

function pluralize(count: number, one: string, few: string, many: string) {
  if (count === 1) {
    return one
  }

  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    return few
  }

  return many
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours === 0) {
    return `${rest} min materiału`
  }

  return rest === 0 ? `${hours} h materiału` : `${hours} h ${rest} min materiału`
}
