import { useState, type FormEvent } from 'react'
import { useSubmitActivity } from '../api/activityQueries'
import type { Activity } from '../types/activity'
import type { ContentItem } from '../types/course'
import { getErrorMessages } from '../utils/errors'
import { isPastDue, safeUrl } from '../utils/format'
import ErrorBox from './ErrorBox'
import FormField from './FormField'
import { inputClass, primaryButton } from './styles'

interface Question {
  question: string
  options: string[]
}

function parseQuestions(raw: string | null): Question[] | null {
  if (!raw) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return null
    const result: Question[] = []
    for (const q of data) {
      if (typeof q?.question !== 'string' || !Array.isArray(q.options)) return null
      result.push({ question: q.question, options: q.options.map(String) })
    }
    return result.length > 0 ? result : null
  } catch {
    return null
  }
}

function QuizForm({ item }: { item: ContentItem }) {
  const submit = useSubmitActivity()
  const questions = parseQuestions(item.questions)
  const [answers, setAnswers] = useState<Record<number, number>>({})

  if (!questions) return <p className="text-sm text-muted">This quiz has no questions yet.</p>

  const complete = questions.every((_, i) => answers[i] !== undefined)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!questions) return
    if (!window.confirm('Submit your answers? You can only submit once.')) return
    submit.mutate({ itemId: item.id, payload: { answers: questions.map((_, i) => answers[i]) } })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {questions.map((q, qi) => (
        <fieldset key={qi}>
          <legend className="text-sm font-medium text-ink">
            {qi + 1}. {q.question}
          </legend>
          <div className="mt-1 space-y-1">
            {q.options.map((option, oi) => (
              <label key={oi} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="radio"
                  name={`q-${item.id}-${qi}`}
                  checked={answers[qi] === oi}
                  onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {submit.error && <ErrorBox messages={getErrorMessages(submit.error)} />}
      <button type="submit" disabled={!complete || submit.isPending} className={primaryButton}>
        {submit.isPending ? 'Submitting…' : 'Submit answers'}
      </button>
    </form>
  )
}

function AssignmentForm({ item }: { item: ContentItem }) {
  const submit = useSubmitActivity()
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [localErrors, setLocalErrors] = useState<string[]>([])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const t = text.trim()
    const l = link.trim()
    const problems: string[] = []
    if (!t && !l) problems.push('Add some text or a link.')
    if (l && !safeUrl(l)) problems.push('Enter a valid http(s) link.')
    setLocalErrors(problems)
    if (problems.length > 0) return

    submit.mutate({
      itemId: item.id,
      payload: { submissionText: t || undefined, submissionLink: l || undefined },
    })
  }

  const errors = [...localErrors, ...(submit.error ? getErrorMessages(submit.error) : [])]

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-ink">Your answer</span>
        <textarea rows={5} maxLength={5000} className={inputClass} value={text}
          onChange={(e) => setText(e.target.value)} />
      </label>
      <FormField label="Link (optional)" type="url" placeholder="https://" value={link}
        onChange={(e) => setLink(e.target.value)} />
      {errors.length > 0 && <ErrorBox messages={errors} />}
      <button type="submit" disabled={submit.isPending} className={primaryButton}>
        {submit.isPending ? 'Submitting…' : 'Submit'}
      </button>
    </form>
  )
}

function Result({ activity }: { activity: Activity }) {
  const recovery = activity.isRecovery && (
    <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-medium text-navy">
      Recovery
    </span>
  )

  if (activity.status === 'Submitted') {
    return (
      <p className="text-sm text-muted">
        Submitted · waiting for review{recovery}
      </p>
    )
  }

  const score = activity.totalQuestions
    ? `Score ${activity.correctAnswers}/${activity.totalQuestions} · `
    : ''

  return (
    <p className="text-sm font-medium text-emerald-700">
      Approved · {score}+{activity.xpAwarded ?? 0} XP{recovery}
    </p>
  )
}

interface Props {
  item: ContentItem
  latest?: Activity
}

export default function SubmissionPanel({ item, latest }: Props) {
  const isQuiz = item.type === 'Quiz'
  const pastDue = isPastDue(item.dueDate)

  if (latest && latest.status !== 'Rejected') return <Result activity={latest} />

  if (pastDue && !item.allowsRecovery) {
    return <p className="text-sm text-muted">The deadline has passed.</p>
  }

  return (
    <div>
      {latest?.status === 'Rejected' && (
        <p className="mb-2 text-sm text-danger">
          Your last submission was rejected. You can submit again.
        </p>
      )}
      {pastDue && (
        <p className="mb-2 text-sm text-amber-700">
          This is past the deadline. Late work counts as recovery and earns reduced XP.
        </p>
      )}
      <details>
        <summary className="cursor-pointer text-sm font-medium text-navy">
          {isQuiz ? 'Take quiz' : 'Submit work'}
        </summary>
        <div className="mt-3">{isQuiz ? <QuizForm item={item} /> : <AssignmentForm item={item} />}</div>
      </details>
    </div>
  )
}