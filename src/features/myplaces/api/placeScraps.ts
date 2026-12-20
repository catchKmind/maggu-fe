import { api, type ApiResponse } from '../../../shared/lib/api'
import type { PlaceDeleteResponse } from './placeFolders.types'
import type { PlaceScrapCreateRequest, PlaceScrapCreateResponse, PlaceScrapsDeleteRequest } from './placeScraps.types'

const PLACE_SCRAP_PATH = '/api/v1/my-places/scrap'

export function createPlaceScrap(body: PlaceScrapCreateRequest) {
  return api.post<ApiResponse<PlaceScrapCreateResponse>>(PLACE_SCRAP_PATH, body).then((res) => res.data)
}

// 한 리스트(폴더)에 담긴 장소 여러 개 삭제. 그 폴더에 없는 ID는 무시된다
export function deletePlaceScraps(body: PlaceScrapsDeleteRequest) {
  return api.post<ApiResponse<PlaceDeleteResponse>>('/api/v1/my-places/scraps/bulk-delete', body).then((res) => res.data)
}
