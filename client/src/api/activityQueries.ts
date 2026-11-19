import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { SubmitPayload } from '../types/activity'
import { activitiesApi } from './activities'

export const activityKeys = {
  all: ['activities'] as const,
  mine: (courseId: string) => [...activityKeys.all, 'mine', courseId] as const,
  pending: (courseId: string) => [...activityKeys.all, 'pending', courseId] as const,
}

export const progressKeys = {
  all: ['progress'] as const,
  course: (courseId: string) => [...progressKeys.all, 'course', courseId] as const,
  badges: (courseId: string) => [...progressKeys.all, 'badges', courseId] as const,
}

export const useMyActivities = (courseId: string, enabled: boolean) =>
  useQuery({
    queryKey: activityKeys.mine(courseId),
    queryFn: () => activitiesApi.mine(courseId),
    enabled,
  })

export const useProgress = (courseId: string) =>
  useQuery({ queryKey: progressKeys.course(courseId), queryFn: () => activitiesApi.progress(courseId) })

export const useMyBadges = (courseId: string) =>
  useQuery({ queryKey: progressKeys.badges(courseId), queryFn: () => activitiesApi.badges(courseId) })

export const usePendingActivities = (courseId: string) =>
  useQuery({ queryKey: activityKeys.pending(courseId), queryFn: () => activitiesApi.pending(courseId) })

export function useSubmitActivity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (v: { itemId: string; payload: SubmitPayload }) =>
      activitiesApi.submit(v.itemId, v.payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: activityKeys.all })
      queryClient.invalidateQueries({ queryKey: progressKeys.all })
    },
  })
}

export function useReviewMutations(courseId: string) {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: activityKeys.pending(courseId) })

  const approve = useMutation({ mutationFn: (id: string) => activitiesApi.approve(id), onSuccess: refresh })
  const reject = useMutation({ mutationFn: (id: string) => activitiesApi.reject(id), onSuccess: refresh })

  return { approve, reject }
}