import { useQuery } from '@tanstack/react-query'
import { getMapSpot } from '../api/mapSpots'
import { ApiError } from '../../../shared/lib/api'

/** 일시적인 실패(관광공사 API 오류·과부하·한도 초과 등)일 때 자동으로 다시 불러오는 횟수 */
const MAX_RETRIES = 2

/**
 * 장소 상세. 서버가 매번 관광공사 TourAPI를 실시간으로 불러서 가끔 일시적으로 실패한다(MAP-001·003·004).
 * 그래서 잠깐 기다렸다가 다시 불러온다. 없는 장소(404, MAP-002)는 다시 불러도 같으니 바로 실패로 둔다.
 */
export function useMapSpot(contentId: string | null) {
  return useQuery({
    queryKey: ['mapSpot', contentId],
    queryFn: () => getMapSpot(contentId as string),
    enabled: contentId !== null,
    retry: (failureCount, error) => !(error instanceof ApiError && error.status === 404) && failureCount < MAX_RETRIES,
    retryDelay: (attempt) => 800 * 2 ** attempt,
  })
}
