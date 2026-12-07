import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MyPageHeader } from '../features/mypage/components/MyPageHeader'
import { EmptyState } from '../features/mypage/components/EmptyState'
import { NotificationRow } from '../features/notifications/components/NotificationRow'
import { useNotifications } from '../features/notifications/hooks/useNotifications'
import type { NotificationFilter, NotificationItem } from '../features/notifications/types'
import bellIcon from '../assets/notifications/icon_bell.svg'

const FILTERS: { key: NotificationFilter; labelKey: string }[] = [
  { key: 'ALL', labelKey: 'notifications.filterAll' },
  { key: 'COMMENT', labelKey: 'notifications.filterComment' },
  { key: 'REACTION', labelKey: 'notifications.filterReaction' },
]

type Group = 'today' | 'yesterday' | 'thisWeek' | 'earlier'
const GROUP_ORDER: Group[] = ['today', 'yesterday', 'thisWeek', 'earlier']

function matchesFilter(notification: NotificationItem, filter: NotificationFilter) {
  if (filter === 'ALL') return true
  // 댓글 필터에는 답글 알림도 함께 보여준다
  if (filter === 'COMMENT') return notification.type === 'COMMENT' || notification.type === 'REPLY'
  return notification.type === 'REACTION'
}

/** 오늘 / 어제 / 이번 주(7일 이내) / 이전 으로 나눈다 */
function toGroup(isoDate: string): Group {
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const days = Math.floor((startOfToday.getTime() - new Date(isoDate).getTime()) / 86_400_000) + 1
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return 'thisWeek'
  return 'earlier'
}

function SettingsIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M10.3 3.6a1.7 1.7 0 0 1 3.4 0l.1.6a1.7 1.7 0 0 0 2.5 1.1l.5-.3a1.7 1.7 0 0 1 2.4 2.4l-.3.5a1.7 1.7 0 0 0 1.1 2.5l.6.1a1.7 1.7 0 0 1 0 3.4l-.6.1a1.7 1.7 0 0 0-1.1 2.5l.3.5a1.7 1.7 0 0 1-2.4 2.4l-.5-.3a1.7 1.7 0 0 0-2.5 1.1l-.1.6a1.7 1.7 0 0 1-3.4 0l-.1-.6a1.7 1.7 0 0 0-2.5-1.1l-.5.3a1.7 1.7 0 0 1-2.4-2.4l.3-.5a1.7 1.7 0 0 0-1.1-2.5l-.6-.1a1.7 1.7 0 0 1 0-3.4l.6-.1a1.7 1.7 0 0 0 1.1-2.5l-.3-.5a1.7 1.7 0 0 1 2.4-2.4l.5.3a1.7 1.7 0 0 0 2.5-1.1l.1-.6Z"
        stroke="var(--color-icon-strong)"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="3" stroke="var(--color-icon-strong)" strokeWidth="1.5" />
    </svg>
  )
}

/** 알림 목록 (Figma: 알림 목록 / 알림 빈 화면) */
export default function NotificationsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<NotificationFilter>('ALL')
  const { data: notifications = [], isSuccess, isError } = useNotifications()

  const groups = useMemo(() => {
    const filtered = notifications.filter((notification) => matchesFilter(notification, filter))
    const byGroup = new Map<Group, NotificationItem[]>()
    for (const notification of filtered) {
      const group = toGroup(notification.createdAt)
      byGroup.set(group, [...(byGroup.get(group) ?? []), notification])
    }
    return GROUP_ORDER.filter((group) => byGroup.has(group)).map((group) => ({ group, items: byGroup.get(group)! }))
  }, [notifications, filter])

  return (
    <div className="flex flex-1 flex-col pt-[var(--safe-top,0px)]">
      <MyPageHeader
        title={t('notifications.title')}
        action={
          <button type="button" onClick={() => navigate('/notifications/settings')} aria-label={t('notifications.settings')}>
            <SettingsIcon />
          </button>
        }
      />

      <div className="flex gap-2 px-5 pt-5 pb-2">
        {FILTERS.map(({ key, labelKey }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`h-10 rounded-[10px] border px-4 typo-body-m ${
              filter === key ? 'border-gray-800 bg-gray-800 font-semibold text-white' : 'border-gray-200 bg-white text-gray-700'
            }`}
          >
            {t(labelKey)}
          </button>
        ))}
      </div>

      {isError && <p className="px-5 py-8 text-center typo-body-m text-gray-400">{t('notifications.error')}</p>}

      {isSuccess && groups.length === 0 && (
        <EmptyState icon={bellIcon} title={t('notifications.emptyTitle')} description={t('notifications.emptyDescription')} topPadding={200} />
      )}

      {groups.map(({ group, items }) => (
        <section key={group} className="pt-4">
          <h2 className="px-5 pb-2 typo-body-m text-gray-500">{t(`notifications.${group}`)}</h2>
          {items.map((notification) => (
            <NotificationRow
              key={notification.notificationId}
              notification={notification}
              onClick={() => navigate(`/community/posts/${notification.postId}`)}
            />
          ))}
        </section>
      ))}
    </div>
  )
}
