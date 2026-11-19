import { useMemo } from 'react'
import { useMyActivities } from '../api/activityQueries'
import { useSectionItems } from '../api/courseQueries'
import type { Activity } from '../types/activity'
import type { Section } from '../types/course'
import { getErrorMessages } from '../utils/errors'
import ContentItemRow from './ContentItemRow'
import ErrorBox from './ErrorBox'
import SubmissionPanel from './SubmissionPanel'

interface Props {
  section: Section
  courseId: string
  canViewContent: boolean
  submittable: boolean
  lockedMessage?: string
}

export default function SectionCard({
  section, courseId, canViewContent, submittable, lockedMessage,
}: Props) {
  const items = useSectionItems(section.id, canViewContent)
  const activities = useMyActivities(courseId, submittable)

  // Newest first from the API, so the first row per item is the latest attempt
  const latestByItem = useMemo(() => {
    const map = new Map<string, Activity>()
    for (const a of activities.data ?? []) {
      if (!map.has(a.contentItemId)) map.set(a.contentItemId, a)
    }
    return map
  }, [activities.data])

  return (
    <section className="rounded-2xl bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-bold text-navy">{section.title}</h3>
        {!section.isPublished && (
          <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            Draft
          </span>
        )}
      </div>

      {!canViewContent && (
        <p className="mt-2 text-sm text-muted">
          {section.contentItemCount} item(s)
          {lockedMessage && ` · ${lockedMessage}`}
        </p>
      )}

      {canViewContent && items.isLoading && <p className="mt-2 text-sm text-muted">Loading…</p>}
      {canViewContent && items.isError && (
        <div className="mt-2"><ErrorBox messages={getErrorMessages(items.error)} /></div>
      )}
      {canViewContent && items.data?.length === 0 && (
        <p className="mt-2 text-sm text-muted">No content in this section yet.</p>
      )}
      {canViewContent && items.data && items.data.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-100">
          {items.data.map((item) => (
            <ContentItemRow
              key={item.id}
              item={item}
              footer={
                submittable && (item.type === 'Assignment' || item.type === 'Quiz') ? (
                  <SubmissionPanel item={item} latest={latestByItem.get(item.id)} />
                ) : undefined
              }
            />
          ))}
        </ul>
      )}
    </section>
  )
}