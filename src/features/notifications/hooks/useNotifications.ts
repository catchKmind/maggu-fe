import { useQuery } from '@tanstack/react-query'
import type { NotificationItem } from '../types'

/**
 * 내 알림 목록.
 * TODO: 알림 API가 아직 없어서 빈 목록을 돌려준다. API가 생기면 queryFn만 실제 호출로 바꾼다.
 */
export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async (): Promise<NotificationItem[]> => [],
  })
}
