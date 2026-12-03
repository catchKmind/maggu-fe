export interface StickerResponse {
  stickerId: number
  imageUrl: string
}

export interface StickerCreateRequest {
  imageUrl: string
}

/** GIPHY 스티커 저장 요청. GIPHY 호출은 FE가 하고, BE는 고른 GIF의 id와 이미지 URL만 저장한다. */
export interface GiphyStickerCreateRequest {
  giphyId: string
  imageUrl: string
}

/** 다중 삭제 요청. 한 번에 최대 20개까지 보낼 수 있다. */
export interface StickersDeleteRequest {
  stickerIds: number[]
}

/** 다중 삭제 응답. 없거나 이미 삭제된 ID도 요청한 그대로 포함된다. */
export interface StickersDeleteResponse {
  stickerIds: number[]
}
