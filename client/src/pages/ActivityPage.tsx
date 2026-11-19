import { Link, useParams } from 'react-router-dom'
import { useMyActivities } from '../api/activityQueries'
import { useItem } from '../api/courseQueries'
import ErrorBox from '../components/ErrorBox'
import SubmissionPanel from '../components/SubmissionPanel'
import { getErrorMessages } from '../utils/errors'
import { formatDate, safeUrl } from '../utils/format'

export default function ActivityPage() {
  const { itemId = '' } = useParams()
  const itemQuery = useItem(itemId)
  const courseId = itemQuery.data?.courseId ?? ''
  const activities = useMyActivities(courseId, courseId !== '')

  if (itemQuery.isLoading || (courseId !== '' && activities.isLoading)) {
    return <p className="text-muted">Loading…</p>
  }
  if (itemQuery.isError || !itemQuery.data) {
    return <ErrorBox messages={getErrorMessages(itemQuery.error)} />
  }

  const item = itemQuery.data
  const backTo = `/courses/${item.courseId}`
  const submittable = item.type === 'Assignment' || item.type === 'Quiz'

  // newest first from the API, so the first match is the latest attempt
  const latest = activities.data?.find((a) => a.contentItemId === item.id)
  const link = safeUrl(latest?.submissionLink ?? null)

  return (
    <div className="max-w-2xl">
      <Link to={backTo} className="text-sm font-medium text-navy underline">
        ← Back to course
      </Link>

      <div className="mt-4 rounded-2xl bg-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-gold/20 px-2 py-0.5 text-xs font-semibold text-navy">
            {item.type}
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-navy">{item.title}</h1>
        </div>

        {submittable && (
          <p className="mt-1 text-sm text-muted">
            {item.baseXP} XP{item.dueDate && ` · due ${formatDate(item.dueDate)}`}
          </p>
        )}
        {item.description && (
          <p className="mt-4 whitespace-pre-wrap text-ink">{item.description}</p>
        )}

        <div className="mt-6 border-t border-gray-100 pt-6">
          {submittable ? (
            <SubmissionPanel item={item} latest={latest} />
          ) : (
            <p className="text-sm text-muted">This item can't be submitted.</p>
          )}
        </div>

        {latest && latest.status !== 'Rejected' && (latest.submissionText || link) && (
          <div className="mt-6 border-t border-gray-100 pt-6">
            <h2 className="font-heading text-sm font-bold text-navy">Your submission</h2>
            {latest.submissionText && (
              <p className="mt-2 whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-ink">
                {latest.submissionText}
              </p>
            )}
            {link && (
              <a href={link} target="_blank" rel="noopener noreferrer"
                className="mt-2 block break-all text-sm font-medium text-navy underline">
                {link}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}