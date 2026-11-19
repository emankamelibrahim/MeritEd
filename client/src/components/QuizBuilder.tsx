import {
  MAX_OPTIONS, MAX_QUESTIONS, MIN_OPTIONS, newQuestion, type DraftQuestion,
} from '../utils/quiz'
import { inputClass, smallButton } from './styles'

interface Props {
  questions: DraftQuestion[]
  onChange: (questions: DraftQuestion[]) => void
}

export default function QuizBuilder({ questions, onChange }: Props) {
  const patch = (index: number, change: Partial<DraftQuestion>) =>
    onChange(questions.map((q, i) => (i === index ? { ...q, ...change } : q)))

  const setOption = (qi: number, oi: number, value: string) =>
    patch(qi, { options: questions[qi].options.map((o, i) => (i === oi ? value : o)) })

  const addOption = (qi: number) =>
    patch(qi, { options: [...questions[qi].options, ''] })

  function removeOption(qi: number, oi: number) {
    const q = questions[qi]
    // keep the correct answer pointing at the same option after a removal
    const answer = oi < q.answer ? q.answer - 1 : oi === q.answer ? 0 : q.answer
    patch(qi, { options: q.options.filter((_, i) => i !== oi), answer })
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Select the circle next to the correct answer for each question.
      </p>

      {questions.map((q, qi) => (
        <div key={q.key} className="rounded-xl border border-gray-200 bg-surface p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-navy">Question {qi + 1}</span>
            <button type="button" className={`${smallButton} text-danger`}
              disabled={questions.length === 1}
              onClick={() => onChange(questions.filter((_, i) => i !== qi))}>
              Remove
            </button>
          </div>

          <input className={`${inputClass} mt-2`} placeholder="Question text" value={q.text}
            onChange={(e) => patch(qi, { text: e.target.value })} />

          <div className="mt-3 space-y-2">
            {q.options.map((option, oi) => (
              <div key={oi} className="flex items-center gap-2">
                <input type="radio" name={`correct-${q.key}`} checked={q.answer === oi}
                  aria-label={`Option ${oi + 1} is correct`}
                  onChange={() => patch(qi, { answer: oi })} />
                <input className={inputClass} placeholder={`Option ${oi + 1}`} value={option}
                  onChange={(e) => setOption(qi, oi, e.target.value)} />
                <button type="button" className={smallButton} aria-label={`Remove option ${oi + 1}`}
                  disabled={q.options.length <= MIN_OPTIONS}
                  onClick={() => removeOption(qi, oi)}>
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button type="button" className={`${smallButton} mt-2`}
            disabled={q.options.length >= MAX_OPTIONS} onClick={() => addOption(qi)}>
            + Add option
          </button>
        </div>
      ))}

      <button type="button" className={smallButton}
        disabled={questions.length >= MAX_QUESTIONS}
        onClick={() => onChange([...questions, newQuestion()])}>
        + Add question
      </button>
    </div>
  )
}