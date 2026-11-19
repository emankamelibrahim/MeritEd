import { api } from './client'
import type { Activity, EarnedBadge, Progress, SubmitPayload } from '../types/activity'

export const activitiesApi = {
  mine: (courseId: string) =>
    api.get<Activity[]>(`/api/courses/${courseId}/my-activities`).then((r) => r.data),
  submit: (itemId: string, payload: SubmitPayload) =>
    api.post<Activity>(`/api/items/${itemId}/submit`, payload).then((r) => r.data),
  progress: (courseId: string) =>
    api.get<Progress>(`/api/courses/${courseId}/my-progress`).then((r) => r.data),
  badges: (courseId: string) =>
    api.get<EarnedBadge[]>(`/api/badges/courses/${courseId}/my-badges`).then((r) => r.data),

  pending: (courseId: string) =>
    api
      .get<Activity[]>(`/api/courses/${courseId}/activities`, { params: { status: 'Submitted' } })
      .then((r) => r.data),
  approve: (id: string) => api.put(`/api/activities/${id}/approve`),
  reject: (id: string) => api.put(`/api/activities/${id}/reject`),
}