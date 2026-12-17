import type { Course } from '../types/course'

type DashboardFocusCourseProps = {
  course: Course
  description: string
  loading: boolean
  onContinue: (course: Course) => void
}

export function DashboardFocusCourse({ course, description, loading, onContinue }: DashboardFocusCourseProps) {
  return (
    <section className="dashboard-focus">
      <div>
        <p className="eyebrow">Kontynuuj naukę</p>
        <h3>{course.title}</h3>
        <p>{description}</p>
        <div className="focus-progress">
          <div className="progress-track">
            <div style={{ width: `${Math.min(course.progressPercent, 100)}%` }} />
          </div>
          <span>{Math.round(course.progressPercent)}% ukończone</span>
        </div>
      </div>
      <button type="button" className="accent-button" disabled={loading} onClick={() => onContinue(course)}>
        Przejdź do lekcji →
      </button>
    </section>
  )
}
