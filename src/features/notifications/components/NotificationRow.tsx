import { useTranslation } from 'react-i18next'
import { ProfileAvatar } from '../../mypage/components/ProfileAvatar'
import { formatRelativeTime } from '../../../shared/lib/formatRelativeTime'
import { toImageUrl } from '../../../shared/lib/imageUrl'
import type { NotificationItem, NotificationType } from '../types'

/** 아바타 오른쪽 아래 작은 배지 (댓글: 말풍선 / 답글: 화살표 / 공감: 하트) */
function TypeBadge({ type }: { type: NotificationType }) {
  if (type === 'REACTION') {
    return (
      <span className="absolute -right-0.5 -bottom-0.5 flex size-[18px] items-center justify-center rounded-full border-2 border-white bg-[#f0506e]">
        <svg width="9" height="9" viewBox="0 0 10 10" fill="white" aria-hidden="true">
          <path d="M5 8.8S1 6.4 1 3.8A1.9 1.9 0 0 1 5 3.1a1.9 1.9 0 0 1 4 .7C9 6.4 5 8.8 5 8.8Z" />
        </svg>
      </span>
    )
  }
  return (
    <span className="absolute -right-0.5 -bottom-0.5 flex size-[18px] items-center justify-center rounded-full border-2 border-white bg-gray-800">
      {type === 'COMMENT' ? (
        <svg width="9" height="9" viewBox="0 0 10 10" fill="white" aria-hidden="true">
          <path d="M1 5c0-2 1.8-3.6 4-3.6S9 3 9 5s-1.8 3.6-4 3.6c-.5 0-.9-.1-1.3-.2L1.6 9l.5-1.7C1.4 6.7 1 5.9 1 5Z" />
        </svg>
      ) : (
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M4 2 1.5 4.5 4 7M1.5 4.5H6a2.5 2.5 0 0 1 2.5 2.5v1" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )
}

interface NotificationRowProps {
  notification: NotificationItem
  onClick: () => void
}

/** 알림 목록 한 줄 (Figma: 알림 목록). 안 읽은 알림은 회색 배경 */
export function NotificationRow({ notification, onClick }: NotificationRowProps) {
  const { t } = useTranslation()
  const { type, actorNickname, otherActorCount, content, postImageUrl, read, createdAt } = notification
  const actor =
    otherActorCount > 0
      ? t('notifications.actorWithOthers', { name: actorNickname, count: otherActorCount })
      : t('notifications.actor', { name: actorNickname })
  const message = t(type === 'COMMENT' ? 'notifications.comment' : type === 'REPLY' ? 'notifications.reply' : 'notifications.reaction')

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 px-5 py-4 text-left ${read ? 'bg-white' : 'bg-gray-50'}`}
    >
      <span className="relative shrink-0">
        <ProfileAvatar size={44} src={notification.actorProfileImageUrl} />
        <TypeBadge type={type} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col pt-0.5">
        <span className="typo-body-m font-medium text-gray-900">{actor}</span>
        <span className="typo-body-m text-gray-800">{message}</span>
        <span className="mt-0.5 flex min-w-0 items-baseline gap-1">
          {content && <span className="truncate typo-body-m text-gray-500">“{content}”</span>}
          <span className="shrink-0 text-12 text-gray-400">{formatRelativeTime(createdAt)}</span>
        </span>
      </span>
      {postImageUrl && (
        <img src={toImageUrl(postImageUrl)} alt="" className="size-[60px] shrink-0 rounded-lg object-cover" />
      )}
    </button>
  )
}
