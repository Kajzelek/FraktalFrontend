import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourseChapters } from '../api/chapterApi'
import { ApiError } from '../api/client'
import { getCourse } from '../api/courseApi'
import { getChapterLessons } from '../api/lessonApi'
import { deleteAdminLessonQuiz, getAdminLessonQuiz, saveAdminLessonQuiz } from '../api/quizApi'
import { useAuth } from '../auth/AuthContext'
import { AdminBreadcrumbs } from '../components/AdminBreadcrumbs'
import { MathText } from '../components/MathText'
import type { Chapter } from '../types/chapter'
import type { AdminCourse } from '../types/course'
import type { AdminLesson } from '../types/lesson'
import { QUESTION_TYPE_LABELS } from '../types/quiz'
import type { AdminQuiz, AdminQuizQuestion, AdminQuizRequest, QuizQuestionType } from '../types/quiz'

/** Pytanie w edytorze: key tylko dla Reacta, id z serwera zachowujemy, żeby nie gubić historii podejść. */
type DraftOption = { key: string; id: string | null; content: string; correct: boolean }
type DraftQuestion = {
  key: string
  id: string | null
  type: QuizQuestionType
  prompt: string
  explanation: string
  points: number
  options: DraftOption[]
  numericAnswer: string
  numericTolerance: string
  acceptedAnswers: string
}

let keyCounter = 0
const nextKey = () => `draft-${++keyCounter}`

export function AdminLessonQuizPage() {
  const { courseId, chapterId, lessonId } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<AdminCourse | null>(null)
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [lesson, setLesson] = useState<AdminLesson | null>(null)
  const [quizExists, setQuizExists] = useState(false)
  const [title, setTitle] = useState('')
  const [questions, setQuestions] = useState<DraftQuestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (courseId && chapterId && lessonId) {
      void loadData(courseId, chapterId, lessonId)
    }
  }, [courseId, chapterId, lessonId, token])

  async function loadData(selectedCourseId: string, selectedChapterId: string, selectedLessonId: string) {
    setLoading(true)
    setError('')

    try {
      const [courseData, chapterList, lessonList] = await Promise.all([
        getCourse(selectedCourseId, token),
        getCourseChapters(selectedCourseId, token),
        getChapterLessons(selectedChapterId, token),
      ])
      setCourse(courseData)
      setChapter(chapterList.find((item) => item.id === selectedChapterId) ?? null)
      setLesson(lessonList.find((item) => item.id === selectedLessonId) ?? null)

      try {
        applyQuiz(await getAdminLessonQuiz(selectedLessonId, token))
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setQuizExists(false)
          setTitle('')
          setQuestions([emptyQuestion('SINGLE_CHOICE')])
        } else {
          throw err
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać quizu.')
    } finally {
      setLoading(false)
    }
  }

  function applyQuiz(quiz: AdminQuiz) {
    setQuizExists(true)
    setTitle(quiz.title ?? '')
    setQuestions(quiz.questions.map(toDraft))
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!lessonId) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const saved = await saveAdminLessonQuiz(lessonId, toRequest(title, questions), token)
      applyQuiz(saved)
      setSuccess('Quiz zapisany. Uczniowie zobaczą go pod lekcją.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać quizu.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteQuiz() {
    if (!lessonId || !window.confirm('Usunąć cały quiz razem z wynikami uczniów?')) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await deleteAdminLessonQuiz(lessonId, token)
      setQuizExists(false)
      setTitle('')
      setQuestions([emptyQuestion('SINGLE_CHOICE')])
      setSuccess('Quiz usunięty.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się usunąć quizu.')
    } finally {
      setLoading(false)
    }
  }

  function updateQuestion(key: string, change: Partial<DraftQuestion>) {
    setQuestions((current) => current.map((question) => (question.key === key ? { ...question, ...change } : question)))
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    setQuestions((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) {
        return current
      }
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  if (!courseId || !chapterId || !lessonId) {
    return <div className="alert">Brak identyfikatora lekcji.</div>
  }

  const lessonsPath = `/admin/courses/${courseId}/chapters/${chapterId}/lessons`

  return (
    <section className="admin-page">
      <AdminBreadcrumbs
        items={[
          { label: 'Kursy', to: '/admin/courses' },
          { label: course?.title ?? 'Rozdziały', to: `/admin/courses/${courseId}/chapters` },
          { label: chapter?.title ?? 'Lekcje', to: lessonsPath },
          { label: lesson?.title ?? 'Quiz' },
        ]}
      />

      <div className="admin-heading-row">
        <div className="section-heading">
          <p className="eyebrow">Admin</p>
          <h2>Quiz do lekcji</h2>
          <p className="muted">{lesson?.title ?? 'Wybrana lekcja'}</p>
        </div>
        <div className="admin-row-actions">
          <button type="button" className="secondary-button" onClick={() => navigate(`/lessons/${lessonId}`)}>
            Podgląd lekcji
          </button>
          <button type="button" className="secondary-button" onClick={() => navigate(lessonsPath)}>
            Wróć do lekcji
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      <form className="quiz-editor" onSubmit={(event) => void handleSave(event)}>
        <div className="admin-form quiz-editor-intro">
          <label>
            Tytuł sekcji (opcjonalnie)
            <input value={title} placeholder="Zadania do lekcji" onChange={(event) => setTitle(event.target.value)} />
          </label>
          <span className="field-hint">
            Wzory wpisuj w LaTeX: w tekście <code>{'$x^2 + 1$'}</code>, w osobnej linii <code>{'$$\\frac{a}{b}$$'}</code>.
            Odpowiedzi sprawdza serwer; uczeń zobaczy poprawne odpowiedzi i rozwiązanie dopiero po wysłaniu.
          </span>
        </div>

        {questions.map((question, index) => (
          <QuestionEditor
            key={question.key}
            question={question}
            index={index}
            total={questions.length}
            onChange={(change) => updateQuestion(question.key, change)}
            onMove={(direction) => moveQuestion(index, direction)}
            onRemove={() => setQuestions((current) => current.filter((item) => item.key !== question.key))}
          />
        ))}

        <div className="quiz-add-row">
          <span className="muted">Dodaj zadanie:</span>
          {(Object.keys(QUESTION_TYPE_LABELS) as QuizQuestionType[]).map((type) => (
            <button
              type="button"
              className="secondary-button"
              key={type}
              onClick={() => setQuestions((current) => [...current, emptyQuestion(type)])}
            >
              + {QUESTION_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        <div className="quiz-editor-actions">
          {quizExists && (
            <button type="button" className="danger-link" disabled={loading} onClick={() => void handleDeleteQuiz()}>
              Usuń quiz
            </button>
          )}
          <button type="submit" className="accent-button" disabled={loading || questions.length === 0}>
            {loading ? 'Zapisywanie...' : 'Zapisz quiz'}
          </button>
        </div>
      </form>
    </section>
  )
}

type QuestionEditorProps = {
  question: DraftQuestion
  index: number
  total: number
  onChange: (change: Partial<DraftQuestion>) => void
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
}

function QuestionEditor({ question, index, total, onChange, onMove, onRemove }: QuestionEditorProps) {
  const choice = question.type === 'SINGLE_CHOICE' || question.type === 'MULTIPLE_CHOICE'

  function changeType(type: QuizQuestionType) {
    const change: Partial<DraftQuestion> = { type }
    if ((type === 'SINGLE_CHOICE' || type === 'MULTIPLE_CHOICE') && question.options.length < 2) {
      change.options = [emptyOption(), emptyOption()]
    }
    if (type === 'SINGLE_CHOICE') {
      // Przy zmianie na jednokrotny wybór zostawiamy tylko pierwszą zaznaczoną odpowiedź.
      const firstCorrect = question.options.findIndex((option) => option.correct)
      change.options = (change.options ?? question.options).map((option, optionIndex) => ({
        ...option,
        correct: optionIndex === firstCorrect,
      }))
    }
    onChange(change)
  }

  function updateOption(key: string, optionChange: Partial<DraftOption>) {
    onChange({
      options: question.options.map((option) => {
        if (option.key === key) {
          return { ...option, ...optionChange }
        }
        // Jednokrotny wybór: zaznaczenie jednej odpowiedzi odznacza pozostałe.
        if (question.type === 'SINGLE_CHOICE' && optionChange.correct) {
          return { ...option, correct: false }
        }
        return option
      }),
    })
  }

  return (
    <article className="admin-form quiz-question-editor">
      <header className="quiz-question-editor-header">
        <h3>Zadanie {index + 1}</h3>
        <div className="admin-row-actions">
          <button type="button" className="icon-button" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Przesuń wyżej">
            ↑
          </button>
          <button
            type="button"
            className="icon-button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Przesuń niżej"
          >
            ↓
          </button>
          <button type="button" className="danger-link" onClick={onRemove}>
            Usuń zadanie
          </button>
        </div>
      </header>

      <div className="quiz-question-editor-grid">
        <label>
          Typ zadania
          <select value={question.type} onChange={(event) => changeType(event.target.value as QuizQuestionType)}>
            {(Object.keys(QUESTION_TYPE_LABELS) as QuizQuestionType[]).map((type) => (
              <option value={type} key={type}>
                {QUESTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Punkty
          <input
            type="number"
            min="1"
            value={question.points}
            onChange={(event) => onChange({ points: Math.max(1, Number(event.target.value) || 1) })}
            required
          />
        </label>
      </div>

      <label>
        Treść zadania
        <textarea rows={3} value={question.prompt} onChange={(event) => onChange({ prompt: event.target.value })} required />
      </label>
      {question.prompt.trim() && (
        <div className="math-preview">
          <span className="field-hint">Podgląd</span>
          <MathText text={question.prompt} as="div" />
        </div>
      )}

      {choice && (
        <div className="quiz-option-editor">
          <span className="field-label">
            Odpowiedzi{' '}
            <span className="field-hint">
              {question.type === 'SINGLE_CHOICE' ? '(zaznacz jedną poprawną)' : '(zaznacz wszystkie poprawne)'}
            </span>
          </span>
          {question.options.map((option, optionIndex) => (
            <div className={option.correct ? 'quiz-option-row correct' : 'quiz-option-row'} key={option.key}>
              <label className="quiz-option-correct" title="Poprawna odpowiedź">
                <input
                  type={question.type === 'SINGLE_CHOICE' ? 'radio' : 'checkbox'}
                  name={`correct-${question.key}`}
                  checked={option.correct}
                  onChange={(event) => updateOption(option.key, { correct: event.target.checked })}
                />
                {String.fromCharCode(65 + optionIndex)}
              </label>
              <input
                value={option.content}
                placeholder="np. $\frac{1}{2}$"
                onChange={(event) => updateOption(option.key, { content: event.target.value })}
                required
              />
              <span className="quiz-option-preview">
                <MathText text={option.content} as="span" />
              </span>
              <button
                type="button"
                className="icon-button"
                disabled={question.options.length <= 2}
                aria-label="Usuń odpowiedź"
                onClick={() => onChange({ options: question.options.filter((item) => item.key !== option.key) })}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="secondary-button quiz-add-option"
            disabled={question.options.length >= 12}
            onClick={() => onChange({ options: [...question.options, emptyOption()] })}
          >
            + Dodaj odpowiedź
          </button>
        </div>
      )}

      {question.type === 'NUMERIC' && (
        <div className="quiz-question-editor-grid">
          <label>
            Poprawna odpowiedź
            <input
              value={question.numericAnswer}
              placeholder="np. 2,5 albo 1/3"
              onChange={(event) => onChange({ numericAnswer: event.target.value })}
              required
            />
            <span className="field-hint">Uczeń może wpisać ją w dowolnej postaci: 0,5 = 1/2 = 2/4.</span>
          </label>
          <label>
            Tolerancja (opcjonalnie)
            <input
              value={question.numericTolerance}
              inputMode="decimal"
              placeholder="np. 0,01"
              onChange={(event) => onChange({ numericTolerance: event.target.value })}
            />
            <span className="field-hint">Dla wyników przybliżonych. Puste = dokładnie ta wartość.</span>
          </label>
        </div>
      )}

      {question.type === 'SHORT_TEXT' && (
        <label>
          Akceptowane odpowiedzi (każda w osobnej linii)
          <textarea
            rows={3}
            value={question.acceptedAnswers}
            placeholder={'sqrt(3)+1\n1+sqrt(3)'}
            onChange={(event) => onChange({ acceptedAnswers: event.target.value })}
            required
          />
          <span className="field-hint">Porównujemy bez wielkości liter, spacji i znaków $. Podaj kilka wariantów zapisu.</span>
        </label>
      )}

      <label>
        Rozwiązanie (pokazywane po wysłaniu)
        <textarea
          rows={3}
          value={question.explanation}
          onChange={(event) => onChange({ explanation: event.target.value })}
        />
      </label>
      {question.explanation.trim() && (
        <div className="math-preview">
          <span className="field-hint">Podgląd rozwiązania</span>
          <MathText text={question.explanation} as="div" />
        </div>
      )}
    </article>
  )
}

function emptyOption(): DraftOption {
  return { key: nextKey(), id: null, content: '', correct: false }
}

function emptyQuestion(type: QuizQuestionType): DraftQuestion {
  const choice = type === 'SINGLE_CHOICE' || type === 'MULTIPLE_CHOICE'
  return {
    key: nextKey(),
    id: null,
    type,
    prompt: '',
    explanation: '',
    points: 1,
    options: choice ? [emptyOption(), emptyOption(), emptyOption(), emptyOption()] : [],
    numericAnswer: '',
    numericTolerance: '',
    acceptedAnswers: '',
  }
}

function toDraft(question: AdminQuizQuestion): DraftQuestion {
  return {
    key: nextKey(),
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    explanation: question.explanation ?? '',
    points: question.points,
    options: question.options.map((option) => ({ key: nextKey(), ...option })),
    numericAnswer: question.numericAnswer ?? '',
    numericTolerance: question.numericTolerance !== null ? String(question.numericTolerance).replace('.', ',') : '',
    acceptedAnswers: question.acceptedAnswers.join('\n'),
  }
}

function toRequest(title: string, questions: DraftQuestion[]): AdminQuizRequest {
  return {
    title: title.trim() || null,
    questions: questions.map((question) => {
      const choice = question.type === 'SINGLE_CHOICE' || question.type === 'MULTIPLE_CHOICE'
      const tolerance = question.numericTolerance.trim().replace(',', '.')
      return {
        id: question.id,
        type: question.type,
        prompt: question.prompt.trim(),
        explanation: question.explanation.trim() || null,
        points: question.points,
        options: choice
          ? question.options.map((option) => ({ id: option.id, content: option.content.trim(), correct: option.correct }))
          : [],
        numericAnswer: question.type === 'NUMERIC' ? question.numericAnswer.trim() : null,
        numericTolerance: question.type === 'NUMERIC' && tolerance && !Number.isNaN(Number(tolerance)) ? Number(tolerance) : null,
        acceptedAnswers:
          question.type === 'SHORT_TEXT'
            ? question.acceptedAnswers
                .split('\n')
                .map((answer) => answer.trim())
                .filter(Boolean)
            : [],
      }
    }),
  }
}
