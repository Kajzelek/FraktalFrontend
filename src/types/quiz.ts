export type QuizQuestionType = 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'NUMERIC' | 'SHORT_TEXT'

export type QuizOption = {
  id: string
  content: string
}

export type QuizQuestion = {
  id: string
  position: number
  type: QuizQuestionType
  prompt: string
  points: number
  options: QuizOption[]
}

export type QuizQuestionResult = {
  questionId: string
  correct: boolean
  pointsAwarded: number
  points: number
  selectedOptionIds: string[]
  value: string | null
  correctOptionIds: string[]
  correctAnswers: string[]
  explanation: string | null
}

export type QuizAttemptResult = {
  id: string
  score: number
  maxScore: number
  submittedAt: string
  questions: QuizQuestionResult[]
}

export type Quiz = {
  id: string
  lessonId: string | null
  title: string | null
  questions: QuizQuestion[]
  maxScore: number
  attemptsCount: number
  bestScore: number | null
  lastAttempt: QuizAttemptResult | null
}

export type QuizAnswer = {
  questionId: string
  optionIds?: string[]
  value?: string
}

export type AdminQuizOption = {
  id: string | null
  content: string
  correct: boolean
}

export type AdminQuizQuestion = {
  id: string | null
  type: QuizQuestionType
  prompt: string
  explanation: string | null
  points: number
  options: AdminQuizOption[]
  numericAnswer: string | null
  numericTolerance: number | null
  acceptedAnswers: string[]
}

export type AdminQuiz = {
  id: string
  lessonId: string | null
  title: string | null
  updatedAt: string | null
  questions: AdminQuizQuestion[]
}

export type AdminQuizRequest = {
  title: string | null
  questions: AdminQuizQuestion[]
}

export const QUESTION_TYPE_LABELS: Record<QuizQuestionType, string> = {
  SINGLE_CHOICE: 'Jednokrotny wybór',
  MULTIPLE_CHOICE: 'Wielokrotny wybór',
  NUMERIC: 'Odpowiedź liczbowa',
  SHORT_TEXT: 'Krótka odpowiedź',
}
