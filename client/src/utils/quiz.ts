export const MAX_QUESTIONS = 50
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 10

export interface DraftQuestion {
  key: number
  text: string
  options: string[]
  answer: number
}

let counter = 0

export function newQuestion(): DraftQuestion {
  return { key: ++counter, text: '', options: ['', ''], answer: 0 }
}

// Mirrors the server rules in QuizGradingService
export function validateQuiz(questions: DraftQuestion[]): string[] {
  if (questions.length === 0) return ['Add at least one question.']

  const errors: string[] = []
  questions.forEach((q, i) => {
    const n = i + 1
    if (!q.text.trim()) errors.push(`Question ${n} needs text.`)
    if (q.options.length < MIN_OPTIONS || q.options.some((o) => !o.trim())) {
      errors.push(`Question ${n} needs ${MIN_OPTIONS} to ${MAX_OPTIONS} non-empty options.`)
    }
    if (q.answer < 0 || q.answer >= q.options.length) {
      errors.push(`Question ${n} needs a correct answer selected.`)
    }
  })
  return errors
}

export function serializeQuiz(questions: DraftQuestion[]): string {
  return JSON.stringify(
    questions.map((q) => ({
      question: q.text.trim(),
      options: q.options.map((o) => o.trim()),
      answer: q.answer,
    })),
  )
}