export interface PlaceFolderResponse {
  placeFolderId: number
  name: string
  icon: string
  isDefault: boolean
}

/** 리스트(폴더) 다중 삭제. 기본 폴더가 하나라도 있으면 403(PLACE-005)이고 아무것도 안 지워진다. 최대 100개 */
export interface PlaceFoldersDeleteRequest {
  placeFolderIds: number[]
}

/** 다중 삭제 결과 (리스트·장소 공통). 실제로 지워진 ID만 담긴다 */
export interface PlaceDeleteResponse {
  deletedIds: number[]
}

export interface PlaceFolderCreateRequest {
  name: string
  icon: string
}

export interface PlaceFolderCreateResponse {
  placeFolderId: number
  name: string
  icon: string
}
