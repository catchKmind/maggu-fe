/** 알림 종류: 내 글에 댓글 / 내 댓글에 답글 / 내 글에 공감(스티커) */
export type NotificationType = 'COMMENT' | 'REPLY' | 'REACTION'

/**
 * 알림 한 건. 알림 API가 아직 없어서 Figma(알림 목록)에 보이는 정보로 잡아둔 모양이다.
 * API가 생기면 응답 필드에 맞춰 이 타입과 useNotifications만 고치면 된다.
 */
export interface NotificationItem {
  notificationId: number
  type: NotificationType
  /** 알림을 만든 사람 닉네임 (공감이 여러 명이면 대표 1명) */
  actorNickname: string
  actorProfileImageUrl: string | null
  /** 대표 1명 외 나머지 인원 수 ("○○님 외 4명이") */
  otherActorCount: number
  /** 댓글·답글 내용 (공감은 없음) */
  content: string | null
  postId: number
  /** 알림 오른쪽에 보여줄 게시글 썸네일 */
  postImageUrl: string | null
  read: boolean
  createdAt: string
}

/** 알림 화면 상단 필터 칩 */
export type NotificationFilter = 'ALL' | 'COMMENT' | 'REACTION'

export interface NotificationSettings {
  comment: boolean
  reply: boolean
  reaction: boolean
  push: boolean
}
