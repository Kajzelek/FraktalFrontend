import { apiRequest } from './client'
import type { AdminQuiz, AdminQuizRequest, Quiz, QuizAnswer, QuizAttemptResult } from '../types/quiz'

export function getLessonQuiz(lessonId: string, token: string) {
  return apiRequest<Quiz>(`/api/lessons/${lessonId}/quiz`, token)
}

export function submitQuizAttempt(quizId: string, answers: QuizAnswer[], token: string) {
  return apiRequest<QuizAttemptResult>(`/api/quizzes/${quizId}/attempts`, token, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  })
}

export function getAdminLessonQuiz(lessonId: string, token: string) {
  return apiRequest<AdminQuiz>(`/api/admin/lessons/${lessonId}/quiz`, token)
}

export function saveAdminLessonQuiz(lessonId: string, request: AdminQuizRequest, token: string) {
  return apiRequest<AdminQuiz>(`/api/admin/lessons/${lessonId}/quiz`, token, {
    method: 'PUT',
    body: JSON.stringify(request),
  })
}

export function deleteAdminLessonQuiz(lessonId: string, token: string) {
  return apiRequest<void>(`/api/admin/lessons/${lessonId}/quiz`, token, {
    method: 'DELETE',
  })
}
