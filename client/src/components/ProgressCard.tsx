import { useMyBadges, useProgress } from '../api/activityQueries'
import type { IdentityType } from '../types/activity'
import { badgeSrc, identitySrc } from '../utils/assets'
import { getErrorMessages } from '../utils/errors'
import ErrorBox from './ErrorBox'

const TAGLINES: Record<IdentityType, string> = {
  Scholar: 'You excel through assessments',
  Challenger: 'You rise stronger after setbacks',
  Contributor: 'You grow through balanced effort',
  Mentor: 'You lead by helping others',
}

const BAR_COLORS: Record<string, string> = {
  Assessment: 'bg-navy',
  Recovery: 'bg-gold',
  Badge: 'bg-success',
}

export default function ProgressCard({ courseId }: { courseId: string }) {
  const progress = useProgress(courseId)
  const badges = useMyBadges(courseId)

  if (progress.isLoading) return <p className="text-muted">Loading your progress…</p>
  if (progress.isError || !progress.data) {
    return <ErrorBox messages={getErrorMessages(progress.error)} />
  }

  const { totalXP, identityType, xpBreakdown } = progress.data
  const breakdown = [...xpBreakdown].sort((a, b) => b.totalXP - a.totalXP)
  const earned = badges.data ?? []

  return (
    <div className="mb-8 rounded-2xl bg-surface p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-6">
        {identityType && (
          <img src={identitySrc(identityType)} alt={`The ${identityType}`} className="h-24 w-auto" />
        )}
        <div>
          <p className="text-sm text-muted">Your identity</p>
          <p className="font-heading text-2xl font-extrabold text-navy">
            {identityType ? `The ${identityType}` : 'Not yet discovered'}
          </p>
          <p className="text-sm text-ink">
            {identityType
              ? TAGLINES[identityType]
              : 'Complete activities to discover your identity.'}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm text-muted">Total XP</p>
          <p className="font-heading text-4xl font-extrabold text-navy">{totalXP}</p>
        </div>
      </div>

      {breakdown.length > 0 && (
        <ul className="mt-6 space-y-3">
          {breakdown.map((b) => (
            <li key={b.category}>
              <div className="flex justify-between text-sm">
                <span className="text-ink">{b.category}</span>
                <span className="text-muted">{b.totalXP} XP · {b.percentage}%</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-gray-100">
                <div
                  className={`h-2 rounded-full ${BAR_COLORS[b.category] ?? 'bg-muted'}`}
                  style={{ width: `${b.percentage}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {earned.length > 0 && (
        <div className="mt-6">
          <h3 className="font-heading text-sm font-bold text-navy">Badges earned</h3>
          <ul className="mt-3 flex flex-wrap items-end gap-4">
            {earned.map((b) => {
              const src = badgeSrc(b.iconUrl)
              return (
                <li key={b.id} title={`${b.badgeName}: ${b.badgeDescription} (+${b.xpBonus} XP)`}>
                  {src ? (
                    <img src={src} alt={b.badgeName} className="h-20 w-auto" />
                  ) : (
                    <span className="rounded-full bg-gold/20 px-3 py-1 text-sm font-medium text-navy">
                      {b.badgeName}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}