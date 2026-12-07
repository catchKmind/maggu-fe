export interface FolderResponse {
  folderId: number
  name: string
  /** 기본 폴더 여부. 스크랩할 때 폴더를 안 고르면 여기에 저장된다 */
  isDefault: boolean
}

export interface FolderCreateRequest {
  name: string
}

export interface FolderCreateResponse {
  folderId: number
  name: string
}

export interface GetFolderScrapsParams {
  page?: number
  size?: number
}
