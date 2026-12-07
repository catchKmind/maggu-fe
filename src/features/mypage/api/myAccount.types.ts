export type AuthProvider = 'GOOGLE' | 'APPLE' | 'TEST'

export interface MyAccountResponse {
  provider: AuthProvider
  email: string
  nickname: string
  /** 없으면 null */
  profileImageUrl: string | null
  /** 없으면 null. 프로필 수정 시 이미지를 안 바꾸면 이 값을 imageKey로 그대로 보낸다 */
  profileImageKey: string | null
  locale: 'KO' | 'EN'
}

export interface ProfileUpdateRequest {
  /** 앞뒤 공백을 뺀 닉네임. 다른 사용자가 쓰는 닉네임이면 409(USER-001) */
  nickname: string
  /**
   * 새 이미지: presigned-url(domain=PROFILE)로 업로드한 objectKey
   * 그대로 둘 때: 현재 profileImageKey / 기본 이미지로 되돌릴 때: null
   */
  imageKey: string | null
}
