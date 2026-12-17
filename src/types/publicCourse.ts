export type PublicCourseSummary = {
  id: string
  title: string
  description: string
  category: string
  thumbnailUrl: string | null
  price: number
  chaptersCount: number
  lessonsCount: number
  totalDurationMinutes: number
  freeLessonsCount: number
  firstFreeLessonId: string | null
}

export type PublicLesson = {
  id: string
  title: string
  description: string | null
  position: number
  free: boolean
  durationMinutes: number | null
}

export type PublicChapter = {
  id: string
  title: string
  position: number
  lessons: PublicLesson[]
}

export type PublicCourseDetail = {
  course: PublicCourseSummary
  chapters: PublicChapter[]
}
