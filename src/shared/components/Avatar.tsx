import { ProfileAvatar } from '../../features/mypage/components/ProfileAvatar'
import { useMyAccount } from '../../features/mypage/hooks/useMyAccount'

interface AvatarProps {
  name: string
  avatarUrl?: string
  size?: number
}

/**
 * 프로필 이미지. 프로필 사진이 없으면 마이페이지와 같은 기본 이미지(실루엣)를 보여준다.
 *
 * 게시글·댓글은 응답의 작성자 프로필 사진(writerProfileImageUrl)을 avatarUrl로 받는다.
 * 닉네임이 내 닉네임과 같으면(닉네임은 중복 불가) avatarUrl 대신 내 계정의 프로필 사진을 쓴다.
 * 커뮤니티 상단처럼 avatarUrl이 없는 곳도 채우고, 내 사진을 바꾼 직후 목록을 다시 불러오기 전에도 새 사진이 보이게 하려는 것이다.
 */
export function Avatar({ name, avatarUrl, size = 32 }: AvatarProps) {
  const { data: account } = useMyAccount()
  const isMe = Boolean(name && account?.nickname === name)
  const src = isMe ? (account?.profileImageUrl ?? null) : (avatarUrl ?? null)
  return <ProfileAvatar size={size} src={src} />
}
