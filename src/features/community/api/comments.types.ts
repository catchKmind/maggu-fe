import type { StickerReactionItem } from './posts.types'

//커뮤니티 내 댓글
export interface CommentResponse {
  commentId: number
  writerNickname: string
  /** 작성자 프로필 이미지 URL, 없으면 null */
  writerProfileImageUrl: string | null
  content: string
  likeCount: number
  likedByMe: boolean
  createdAt: string
  replies: CommentResponse[]
  postWriter: boolean
}

export interface CommentCreateRequest {
  content: string
  parentCommentId?: number
}

export interface CommentCreateResponse {
  commentId: number
  parentCommentId?: number
}

export interface CommentDeleteResponse {
  commentId: number
  deleted: boolean
}

export interface CommentLikeResponse {
  commentId: number
  liked: boolean
}

export interface StickerReactionRequest {
  stickerId: number
}

export interface StickerReactionResponse {
  postId: number
  /** 방금 단 스티커. 취소했으면 null */
  toggledStickerId: number | null
  /** 이 글에 내가 단 스티커들 (여러 개 가능) */
  myReactionStickerIds: number[]
  stickerReactions: StickerReactionItem[]
}
