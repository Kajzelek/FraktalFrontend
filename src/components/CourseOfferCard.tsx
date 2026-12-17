import { Link } from 'react-router-dom'
import type { PublicChapter, PublicCourseSummary } from '../types/publicCourse'
import { formatCoursePrice, formatDuration, pluralize } from '../utils/format'
import { CourseCover } from './CourseCover'

type CourseOfferCardProps = {
  course: PublicCourseSummary
  chapters?: PublicChapter[]
}

const PROGRAM_PREVIEW_LIMIT = 6

export function CourseOfferCard({ course, chapters }: CourseOfferCardProps) {
  const previewChapters = chapters?.slice(0, PROGRAM_PREVIEW_LIMIT) ?? []
  const hiddenChapters = (chapters?.length ?? 0) - previewChapters.length

  return (
    <article className="offer-card">
      <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />

      <div className="offer-body">
        <div>
          <p className="eyebrow">{course.category}</p>
          <h3>{course.title}</h3>
          <p className="offer-description">{course.description}</p>
        </div>

        <ul className="offer-stats">
          <li>
            <strong>{course.chaptersCount}</strong> {pluralize(course.chaptersCount, 'rozdział', 'rozdziały', 'rozdziałów')}
          </li>
          <li>
            <strong>{course.lessonsCount}</strong> {pluralize(course.lessonsCount, 'lekcja', 'lekcje', 'lekcji')}
          </li>
          {course.totalDurationMinutes > 0 && (
            <li>
              <strong>{formatDuration(course.totalDurationMinutes)}</strong> wideo
            </li>
          )}
        </ul>

        {previewChapters.length > 0 && (
          <div className="offer-program">
            <span className="offer-program-label">Program kursu</span>
            <ol>
              {previewChapters.map((chapter) => (
                <li key={chapter.id}>{chapter.title}</li>
              ))}
            </ol>
            {hiddenChapters > 0 && (
              <span className="muted">
                i {hiddenChapters} {pluralize(hiddenChapters, 'kolejny rozdział', 'kolejne rozdziały', 'kolejnych rozdziałów')}
              </span>
            )}
          </div>
        )}

        <div className="offer-footer">
          <div className="offer-price">
            <strong>{formatCoursePrice(course.price)}</strong>
            <span>jednorazowo, dostęp na zawsze</span>
          </div>
          <div className="offer-actions">
            <Link to={`/courses/${course.id}`} className="button-link accent-link">
              Zobacz kurs
            </Link>
            {course.firstFreeLessonId && (
              <Link to={`/lessons/${course.firstFreeLessonId}`} className="button-link secondary-link">
                Darmowa lekcja
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
