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
 * 커뮤니티 게시글·댓글 응답에는 작성자 프로필 사진 필드가 아직 없다(writerNickname만 있음).
 * 그래서 우선 내 글·내 댓글·커뮤니티 상단처럼 "나"인 경우만 내 계정 정보의 프로필 사진으로 채운다.
 * 닉네임은 중복될 수 없어서 닉네임이 같으면 나로 본다. 백엔드가 작성자 프로필 사진을 내려주면 avatarUrl로 넘기면 된다.
 */
export function Avatar({ name, avatarUrl, size = 32 }: AvatarProps) {
  const { data: account } = useMyAccount()
  const isMe = Boolean(name && account?.nickname === name)
  const src = avatarUrl ?? (isMe ? account?.profileImageUrl : null)
  return <ProfileAvatar size={size} src={src} />
}
