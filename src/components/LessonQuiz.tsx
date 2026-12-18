import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getLessonQuiz, submitQuizAttempt } from '../api/quizApi'
import { MathText } from './MathText'
import { QUESTION_TYPE_LABELS } from '../types/quiz'
import type { Quiz, QuizAnswer, QuizAttemptResult, QuizQuestion, QuizQuestionResult } from '../types/quiz'

type LessonQuizProps = {
  lessonId: string
  token: string
}

type Answers = Record<string, { optionIds: string[]; value: string }>

/** Zadania pod lekcją. Odpowiedzi sprawdza serwer; poprawne i rozwiązania widać dopiero po wysłaniu. */
export function LessonQuiz({ lessonId, token }: LessonQuizProps) {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Answers>({})
  const [result, setResult] = useState<QuizAttemptResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    setQuiz(null)
    setResult(null)
    setAnswers({})

    getLessonQuiz(lessonId, token)
      .then((data) => {
        if (!cancelled) {
          setQuiz(data)
          // Po powrocie do lekcji pokazujemy ostatnie podejście, żeby uczeń widział swoje błędy.
          setResult(data.lastAttempt)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Nie udało się pobrać zadań.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [lessonId, token])

  if (loading) {
    return (
      <section className="lesson-quiz" id="zadania">
        <p className="muted">Ładowanie zadań...</p>
      </section>
    )
  }

  if (!quiz) {
    return error ? (
      <section className="lesson-quiz" id="zadania">
        <div className="alert">{error}</div>
      </section>
    ) : null
  }

  const unanswered = quiz.questions.filter((question) => !isAnswered(question, answers[question.id])).length

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!quiz) {
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const payload: QuizAnswer[] = quiz.questions
        .filter((question) => isAnswered(question, answers[question.id]))
        .map((question) => {
          const answer = answers[question.id]
          return isChoice(question)
            ? { questionId: question.id, optionIds: answer.optionIds }
            : { questionId: question.id, value: answer.value }
        })
      const attempt = await submitQuizAttempt(quiz.id, payload, token)
      setResult(attempt)
      setQuiz({
        ...quiz,
        attemptsCount: quiz.attemptsCount + 1,
        bestScore: Math.max(quiz.bestScore ?? 0, attempt.score),
        lastAttempt: attempt,
      })
      document.getElementById('zadania')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się wysłać odpowiedzi.')
    } finally {
      setSubmitting(false)
    }
  }

  function retry() {
    setResult(null)
    setAnswers({})
    setError('')
  }

  function setOption(question: QuizQuestion, optionId: string, checked: boolean) {
    setAnswers((current) => {
      const previous = current[question.id]?.optionIds ?? []
      const optionIds =
        question.type === 'SINGLE_CHOICE'
          ? [optionId]
          : checked
            ? [...previous, optionId]
            : previous.filter((id) => id !== optionId)
      return { ...current, [question.id]: { optionIds, value: '' } }
    })
  }

  function setValue(question: QuizQuestion, value: string) {
    setAnswers((current) => ({ ...current, [question.id]: { optionIds: [], value } }))
  }

  return (
    <section className="lesson-quiz" id="zadania">
      <header className="quiz-header">
        <div>
          <p className="eyebrow">Sprawdź się</p>
          <h2>{quiz.title ?? 'Zadania do lekcji'}</h2>
          <p className="muted">
            {quiz.questions.length} {pluralTasks(quiz.questions.length)} · {quiz.maxScore} pkt
            {quiz.attemptsCount > 0 && quiz.bestScore !== null
              ? ` · najlepszy wynik ${quiz.bestScore}/${quiz.maxScore} · podejścia: ${quiz.attemptsCount}`
              : ''}
          </p>
        </div>
      </header>

      {result && <QuizScore result={result} onRetry={retry} />}

      {error && <div className="alert">{error}</div>}

      <form className="quiz-questions" onSubmit={(event) => void handleSubmit(event)}>
        {quiz.questions.map((question, index) => {
          const review = result?.questions.find((item) => item.questionId === question.id) ?? null
          return (
            <QuestionCard
              key={question.id}
              question={question}
              index={index}
              answer={answers[question.id]}
              review={review}
              onOption={(optionId, checked) => setOption(question, optionId, checked)}
              onValue={(value) => setValue(question, value)}
            />
          )
        })}

        {!result && (
          <div className="quiz-submit-row">
            <span className="muted">
              {unanswered > 0 ? `Bez odpowiedzi: ${unanswered} ${pluralTasks(unanswered)}` : 'Wszystkie zadania mają odpowiedź.'}
            </span>
            <button type="submit" className="accent-button" disabled={submitting}>
              {submitting ? 'Sprawdzanie...' : 'Sprawdź odpowiedzi'}
            </button>
          </div>
        )}
      </form>
    </section>
  )
}

function QuizScore({ result, onRetry }: { result: QuizAttemptResult; onRetry: () => void }) {
  const percent = result.maxScore > 0 ? Math.round((result.score / result.maxScore) * 100) : 0
  const tone = percent >= 80 ? 'good' : percent >= 50 ? 'ok' : 'low'

  return (
    <div className={`quiz-score ${tone}`}>
      <div className="quiz-score-value">
        <strong>
          {result.score}/{result.maxScore}
        </strong>
        <span>pkt · {percent}%</span>
      </div>
      <div className="quiz-score-body">
        <p>{scoreMessage(percent)}</p>
        <div className="quiz-score-bar" aria-hidden="true">
          <span style={{ width: `${percent}%` }} />
        </div>
      </div>
      <button type="button" className="secondary-button" onClick={onRetry}>
        Rozwiąż jeszcze raz
      </button>
    </div>
  )
}

type QuestionCardProps = {
  question: QuizQuestion
  index: number
  answer: Answers[string] | undefined
  review: QuizQuestionResult | null
  onOption: (optionId: string, checked: boolean) => void
  onValue: (value: string) => void
}

function QuestionCard({ question, index, answer, review, onOption, onValue }: QuestionCardProps) {
  const reviewing = review !== null
  const stateClass = reviewing ? (review.correct ? ' correct' : ' wrong') : ''

  return (
    <fieldset className={`quiz-question${stateClass}`} disabled={reviewing}>
      <legend className="quiz-question-meta">
        <span className="quiz-question-number">Zadanie {index + 1}</span>
        <span>{QUESTION_TYPE_LABELS[question.type]}</span>
        <span>
          {reviewing ? `${review.pointsAwarded}/${question.points}` : question.points} pkt
        </span>
        {reviewing && (
          <span className={review.correct ? 'quiz-verdict correct' : 'quiz-verdict wrong'}>
            {review.correct ? '✓ Dobrze' : '✗ Źle'}
          </span>
        )}
      </legend>

      <MathText text={question.prompt} as="div" className="quiz-prompt" />

      {isChoice(question) ? (
        <div className="quiz-options">
          {question.type === 'MULTIPLE_CHOICE' && !reviewing && (
            <span className="field-hint">Zaznacz wszystkie poprawne odpowiedzi.</span>
          )}
          {question.options.map((option, optionIndex) => {
            const selected = reviewing
              ? review.selectedOptionIds.includes(option.id)
              : (answer?.optionIds ?? []).includes(option.id)
            const isCorrect = reviewing && review.correctOptionIds.includes(option.id)
            const optionState = reviewing
              ? isCorrect
                ? selected
                  ? ' right'
                  : ' missed'
                : selected
                  ? ' mistaken'
                  : ''
              : selected
                ? ' selected'
                : ''

            return (
              <label className={`quiz-option${optionState}`} key={option.id}>
                <input
                  type={question.type === 'SINGLE_CHOICE' ? 'radio' : 'checkbox'}
                  name={question.id}
                  checked={selected}
                  onChange={(event) => onOption(option.id, event.target.checked)}
                />
                <span className="quiz-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                <MathText text={option.content} as="span" className="quiz-option-text" />
                {reviewing && isCorrect && <span className="quiz-option-tag">poprawna</span>}
              </label>
            )
          })}
        </div>
      ) : (
        <div className="quiz-input">
          {reviewing ? (
            <div className="quiz-answer-review">
              <p>
                Twoja odpowiedź: <strong>{review.value?.trim() ? review.value : 'brak'}</strong>
              </p>
              {!review.correct && (
                <p>
                  Poprawna odpowiedź: <strong>{review.correctAnswers[0]}</strong>
                  {review.correctAnswers.length > 1 && (
                    <span className="muted"> (akceptujemy też: {review.correctAnswers.slice(1).join(', ')})</span>
                  )}
                </p>
              )}
            </div>
          ) : (
            <label>
              <span className="sr-only">Twoja odpowiedź</span>
              <input
                value={answer?.value ?? ''}
                inputMode={question.type === 'NUMERIC' ? 'decimal' : 'text'}
                autoComplete="off"
                placeholder={question.type === 'NUMERIC' ? 'np. 2,5 albo 3/4' : 'Twoja odpowiedź'}
                onChange={(event) => onValue(event.target.value)}
              />
              {question.type === 'NUMERIC' && (
                <span className="field-hint">Wpisz liczbę. Możesz użyć przecinka albo ułamka, np. -1,5 lub 3/4.</span>
              )}
            </label>
          )}
        </div>
      )}

      {reviewing && review.explanation && (
        <div className="quiz-explanation">
          <span className="eyebrow">Rozwiązanie</span>
          <MathText text={review.explanation} as="div" />
        </div>
      )}
    </fieldset>
  )
}

function isChoice(question: QuizQuestion) {
  return question.type === 'SINGLE_CHOICE' || question.type === 'MULTIPLE_CHOICE'
}

function isAnswered(question: QuizQuestion, answer: Answers[string] | undefined) {
  if (!answer) {
    return false
  }
  return isChoice(question) ? answer.optionIds.length > 0 : answer.value.trim() !== ''
}

function pluralTasks(count: number) {
  if (count === 1) {
    return 'zadanie'
  }
  const lastDigit = count % 10
  const lastTwo = count % 100
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'zadania' : 'zadań'
}

function scoreMessage(percent: number) {
  if (percent === 100) {
    return 'Komplet punktów! Możesz iść dalej.'
  }
  if (percent >= 80) {
    return 'Bardzo dobrze. Przejrzyj rozwiązania zadań, w których coś poszło nie tak.'
  }
  if (percent >= 50) {
    return 'Nieźle. Przeczytaj rozwiązania poniżej i spróbuj jeszcze raz.'
  }
  return 'Warto wrócić do lekcji. Rozwiązania poniżej pokazują, jak dojść do wyniku.'
}
