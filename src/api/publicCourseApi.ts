import { apiRequest } from './client'
import type { PublicCourseDetail, PublicCourseSummary } from '../types/publicCourse'

export function getPublicCourses() {
  return apiRequest<PublicCourseSummary[]>('/api/public/courses', '')
}

export function getPublicCourse(courseId: string) {
  return apiRequest<PublicCourseDetail>(`/api/public/courses/${courseId}`, '')
}
