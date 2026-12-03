import { api, type ApiResponse } from '../../../shared/lib/api'
import type {
  GiphyStickerCreateRequest,
  StickerCreateRequest,
  StickerResponse,
  StickersDeleteRequest,
  StickersDeleteResponse,
} from './stickers.types'

const STICKERS_PATH = '/api/v1/stickers'

export function getMyStickers() {
  return api.get<ApiResponse<StickerResponse[]>>(STICKERS_PATH).then((res) => res.data)
}

export function createMySticker(body: StickerCreateRequest) {
  return api.post<ApiResponse<StickerResponse>>(STICKERS_PATH, body).then((res) => res.data)
}

export function createGiphySticker(body: GiphyStickerCreateRequest) {
  return api.post<ApiResponse<StickerResponse>>(`${STICKERS_PATH}/giphy`, body).then((res) => res.data)
}

/** 서버가 한 번에 받는 최대 개수 */
const BULK_DELETE_LIMIT = 20

export function deleteMyStickers(stickerIds: number[]) {
  const chunks: number[][] = []
  for (let i = 0; i < stickerIds.length; i += BULK_DELETE_LIMIT) {
    chunks.push(stickerIds.slice(i, i + BULK_DELETE_LIMIT))
  }
  return Promise.all(
    chunks.map((ids) =>
      api
        .post<ApiResponse<StickersDeleteResponse>>(`${STICKERS_PATH}/bulk-delete`, {
          stickerIds: ids,
        } satisfies StickersDeleteRequest)
        .then((res) => res.data),
    ),
  )
}
