import type { Activity } from '../types/activity'

export default function ActivityResult({ activity }: { activity: Activity }) {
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