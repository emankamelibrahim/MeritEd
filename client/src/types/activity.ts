export type ActivityStatus = 'Submitted' | 'Approved' | 'Rejected'
export type IdentityType = 'Scholar' | 'Challenger' | 'Contributor' | 'Mentor'

export interface Activity {
  id: string
  enrollmentId: string
  contentItemId: string
  contentItemTitle: string
  contentItemType: string
  isRecovery: boolean
  status: ActivityStatus
  xpAwarded: number | null
  submittedAt: string
  gradedAt: string | null
  studentName: string | null
  studentEmail: string | null
  correctAnswers: number | null
  totalQuestions: number | null
  submissionText: string | null
  submissionLink: string | null
}

export interface SubmitPayload {
  answers?: number[]
  submissionText?: string
  submissionLink?: string
}

export interface XPBreakdownItem {
  category: string
  totalXP: number
  percentage: number
}

export interface Progress {
  enrollmentId: string
  studentId: string
  studentName: string
  courseId: string
  totalXP: number
  identityType: IdentityType | null
  enrolledAt: string
  xpBreakdown: XPBreakdownItem[]
}

export interface EarnedBadge {
  id: string
  badgeId: string
  badgeName: string
  badgeDescription: string
  iconUrl: string | null
  xpBonus: number
  earnedAt: string
}