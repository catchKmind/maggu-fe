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
