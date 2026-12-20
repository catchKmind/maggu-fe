export interface PlaceScrapCreateRequest {
  tourismContentId: string
  stickerId: number
  placeFolderId: number
}

export interface PlaceScrapCreateResponse {
  placeScrapId: number
  tourismContentId: string
  stickerId: number
  placeFolderId: number
}

/** 장소 다중 삭제 (최대 100개) */
export interface PlaceScrapsDeleteRequest {
  placeFolderId: number
  placeScrapIds: number[]
}
