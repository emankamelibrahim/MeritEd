import { Link, Navigate, useParams } from 'react-router-dom'
import { usePendingActivities, useReviewMutations } from '../api/activityQueries'
import { useCourse } from '../api/courseQueries'
import { useAuth } from '../auth/useAuth'
import ErrorBox from '../components/ErrorBox'
import { smallButton } from '../components/styles'
import { getErrorMessages } from '../utils/errors'
import { formatDateTime, safeUrl } from '../utils/format'

export default function SubmissionsPage() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const courseQuery = useCourse(id)
  const pending = usePendingActivities(id)
  const { approve, reject } = useReviewMutations(id)

  if (courseQuery.isLoading) return <p className="text-muted">Loading…</p>
  if (courseQuery.isError || !courseQuery.data || !user) {
    return <ErrorBox messages={getErrorMessages(courseQuery.error)} />
  }

  const course = courseQuery.data
  if (user.userId !== course.instructorId) return <Navigate to={`/courses/${id}`} replace />

  const reviewError = approve.error ?? reject.error

  function handleReject(activityId: string) {
    if (window.confirm('Reject this submission? The student can submit again.')) {
      reject.mutate(activityId)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-extrabold text-navy">
          Submissions to review
        </h1>
        <Link to={`/instructor/courses/${id}/manage`} className={smallButton}>
          Back to {course.title}
        </Link>
      </div>

      <div className="mt-6 max-w-3xl space-y-4">
        {pending.isLoading && <p className="text-muted">Loading…</p>}
        {pending.isError && <ErrorBox messages={getErrorMessages(pending.error)} />}
        {reviewError && <ErrorBox messages={getErrorMessages(reviewError)} />}
        {pending.data?.length === 0 && (
          <p className="text-muted">Nothing is waiting for review.</p>
        )}

        {pending.data?.map((a) => {
          const link = safeUrl(a.submissionLink)
          const busy =
            (approve.isPending && approve.variables === a.id) ||
            (reject.isPending && reject.variables === a.id)

          return (
            <div key={a.id} className="rounded-2xl bg-surface p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">{a.studentName}</p>
                  <p className="text-sm text-muted">{a.studentEmail}</p>
                </div>
                <p className="text-sm text-muted">{formatDateTime(a.submittedAt)}</p>
              </div>

              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-md bg-gold/20 px-2 py-0.5 text-xs font-semibold text-navy">
                  {a.contentItemType}
                </span>
                <span className="font-medium text-ink">{a.contentItemTitle}</span>
                {a.isRecovery && (
                  <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-amber-700">
                    Recovery · reduced XP
                  </span>
                )}
              </p>

              {a.submissionText && (
                <p className="mt-3 whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-ink">
                  {a.submissionText}
                </p>
              )}
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer"
                  className="mt-3 block break-all text-sm font-medium text-navy underline">
                  {link}
                </a>
              )}
              {!a.submissionText && !link && (
                <p className="mt-3 text-sm text-muted">No content attached.</p>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => approve.mutate(a.id)}
                  disabled={busy}
                  className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(a.id)}
                  disabled={busy}
                  className="rounded-lg border border-danger px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/5 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}