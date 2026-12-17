import type { CourseContent } from '../types/course'
import type { LessonPlayer } from '../types/lesson'
import { CourseOutline } from './CourseOutline'
import { MathText } from './MathText'

type LessonPlayerViewProps = {
  lesson: LessonPlayer
  course: CourseContent | null
  completedLessonIds: Set<string>
  loading: boolean
  completed: boolean
  canTrackProgress: boolean
  onBack: () => void
  onComplete: () => void
  onOpenLesson: (lessonId: string | null) => void
}

export function LessonPlayerView({
  lesson,
  course,
  completedLessonIds,
  loading,
  completed,
  canTrackProgress,
  onBack,
  onComplete,
  onOpenLesson,
}: LessonPlayerViewProps) {
  const chapter = course?.chapters.find((item) => item.id === lesson.chapterId)
  const extraMaterials = lesson.materials.filter((material) => material.type !== 'VIDEO' && material.type !== 'PDF')
  const pdfUrl = lesson.primaryPdf?.url ?? lesson.pdfUrl

  return (
    <section className="lesson-player">
      <button type="button" className="back-link" onClick={onBack}>
        ← {course?.title ?? 'Wróć do kursu'}
      </button>

      <div className="player-layout">
        <div className="player-main">
          <div className="video-panel">{renderVideo(lesson)}</div>

          <article className="lesson-info">
            <div className="lesson-info-header">
              <div>
                <p className="eyebrow">
                  {chapter ? `Rozdział ${chapter.position + 1} · ${chapter.title}` : 'Lekcja'}
                </p>
                <h1 className="lesson-title">{lesson.title}</h1>
                <div className="detail-stats">
                  {lesson.free && <span>Darmowa lekcja</span>}
                  {lesson.durationMinutes ? <span>{lesson.durationMinutes} min</span> : null}
                </div>
              </div>

              {canTrackProgress && (
                <button
                  type="button"
                  className={completed ? 'completed-button' : 'accent-button'}
                  onClick={onComplete}
                  disabled={loading || completed}
                >
                  {completed ? '✓ Lekcja ukończona' : 'Oznacz jako ukończoną'}
                </button>
              )}
            </div>

            <MathText text={lesson.description} as="div" className="lesson-description" />

            {(pdfUrl || extraMaterials.length > 0) && (
              <div className="lesson-materials">
                <h3>Materiały do lekcji</h3>
                {pdfUrl && (
                  <a className="material-link" href={pdfUrl} target="_blank" rel="noreferrer">
                    {lesson.primaryPdf?.title ?? 'Notatki PDF'}
                  </a>
                )}
                {extraMaterials.map((material) => (
                  <a className="material-link" href={material.url ?? '#'} key={material.id} target="_blank" rel="noreferrer">
                    {material.title}
                  </a>
                ))}
              </div>
            )}

            <div className="player-navigation">
              <button
                type="button"
                className="secondary-button"
                disabled={!lesson.previousLessonId || loading}
                onClick={() => onOpenLesson(lesson.previousLessonId)}
              >
                ← Poprzednia lekcja
              </button>
              <button
                type="button"
                disabled={!lesson.nextLessonId || loading}
                onClick={() => onOpenLesson(lesson.nextLessonId)}
              >
                Następna lekcja →
              </button>
            </div>
          </article>
        </div>

        {course && (
          <CourseOutline course={course} currentLessonId={lesson.lessonId} completedLessonIds={completedLessonIds} />
        )}
      </div>
    </section>
  )
}

function renderVideo(lesson: LessonPlayer) {
  if (lesson.primaryVideo?.status === 'READY' && lesson.primaryVideo.url) {
    if (lesson.primaryVideo.provider === 'EXTERNAL_URL') {
      return (
        <video controls poster={lesson.primaryVideo.thumbnailUrl ?? undefined}>
          <source src={lesson.primaryVideo.url} />
        </video>
      )
    }

    return <div className="video-placeholder">Cloudflare Stream będzie podpięte w kolejnym kroku.</div>
  }

  if (lesson.primaryVideo?.status === 'PROCESSING') {
    return <div className="video-placeholder">Wideo jeszcze się przetwarza.</div>
  }

  if (lesson.primaryVideo?.status === 'FAILED') {
    return <div className="video-placeholder error-state">Nie udało się przetworzyć wideo.</div>
  }

  if (lesson.videoUrl) {
    return (
      <video controls>
        <source src={lesson.videoUrl} />
      </video>
    )
  }

  return <div className="video-placeholder">Ta lekcja nie ma jeszcze wideo.</div>
}
