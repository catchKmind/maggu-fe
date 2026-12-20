import { api, type ApiResponse } from '../../../shared/lib/api'
import type {
  PlaceDeleteResponse,
  PlaceFolderCreateRequest,
  PlaceFolderCreateResponse,
  PlaceFolderResponse,
  PlaceFoldersDeleteRequest,
} from './placeFolders.types'

const PLACE_FOLDERS_PATH = '/api/v1/my-places/folders'

export function getPlaceFolders() {
  return api.get<ApiResponse<PlaceFolderResponse[]>>(PLACE_FOLDERS_PATH).then((res) => res.data)
}

export function createPlaceFolder(body: PlaceFolderCreateRequest) {
  return api.post<ApiResponse<PlaceFolderCreateResponse>>(PLACE_FOLDERS_PATH, body).then((res) => res.data)
}

// 리스트(폴더) 여러 개를 안에 담긴 장소와 함께 삭제
export function deletePlaceFolders(body: PlaceFoldersDeleteRequest) {
  return api.post<ApiResponse<PlaceDeleteResponse>>(`${PLACE_FOLDERS_PATH}/bulk-delete`, body).then((res) => res.data)
}
