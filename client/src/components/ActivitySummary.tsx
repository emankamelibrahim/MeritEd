import { Link } from 'react-router-dom'
import type { Activity } from '../types/activity'
import type { ContentItem } from '../types/course'
import { isPastDue } from '../utils/format'
import ActivityResult from './ActivityResult'

interface Props {
  item: ContentItem
  latest?: Activity
}

export default function ActivitySummary({ item, latest }: Props) {
  const to = `/items/${item.id}`

  if (latest && latest.status !== 'Rejected') {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <ActivityResult activity={latest} />
        <Link to={to} className="text-sm font-medium text-navy underline">View</Link>
      </div>
    )
  }

  const pastDue = isPastDue(item.dueDate)
  if (pastDue && !item.allowsRecovery) {
    return <p className="text-sm text-muted">The deadline has passed.</p>
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {latest?.status === 'Rejected' && (
        <span className="text-sm text-danger">Rejected · you can submit again</span>
      )}
      {pastDue && <span className="text-sm text-amber-700">Late · counts as recovery</span>}
      <Link to={to}
        className="rounded-lg bg-navy px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90">
        {item.type === 'Quiz' ? 'Take quiz' : 'Submit work'}
      </Link>
    </div>
  )
}