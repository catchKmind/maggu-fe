import { useTranslation } from 'react-i18next'
import { MyPageHeader } from '../features/mypage/components/MyPageHeader'
import { ToggleSwitch } from '../features/notifications/components/ToggleSwitch'
import { useNotificationSettings } from '../features/notifications/hooks/useNotificationSettings'

interface SettingRowProps {
  title: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  /** 전체/푸시처럼 굵은 제목 행인지 */
  isPrimary?: boolean
}

function SettingRow({ title, description, checked, onChange, isPrimary = false }: SettingRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-[14px]">
      <div className="flex flex-col gap-1">
        <span className={`typo-body-l ${isPrimary ? 'font-semibold text-gray-900' : 'text-gray-800'}`}>{title}</span>
        {description && <span className="typo-body-m text-gray-400">{description}</span>}
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} label={title} />
    </div>
  )
}

/** 알림 설정 (Figma: 알림 설정) */
export default function NotificationSettingsPage() {
  const { t } = useTranslation()
  const { settings, update } = useNotificationSettings()
  // 전체 활동 알림은 세부 알림(댓글·답글·공감)이 모두 켜져 있을 때 켜진 것으로 보고, 누르면 셋을 한꺼번에 바꾼다
  const isAllActivityOn = settings.comment && settings.reply && settings.reaction

  return (
    <div className="flex flex-1 flex-col pt-[var(--safe-top,0px)]">
      <MyPageHeader title={t('notifications.settingsTitle')} />

      <section className="pt-3 pb-4">
        <SettingRow
          title={t('notifications.allActivity')}
          description={t('notifications.allActivityDescription')}
          checked={isAllActivityOn}
          onChange={(checked) => update({ comment: checked, reply: checked, reaction: checked })}
          isPrimary
        />
        <p className="px-5 pt-3 pb-1 typo-body-m text-gray-400">{t('notifications.detailSection')}</p>
        <SettingRow title={t('notifications.detailComment')} checked={settings.comment} onChange={(comment) => update({ comment })} />
        <SettingRow title={t('notifications.detailReply')} checked={settings.reply} onChange={(reply) => update({ reply })} />
        <SettingRow title={t('notifications.detailReaction')} checked={settings.reaction} onChange={(reaction) => update({ reaction })} />
      </section>

      <div className="h-2 bg-gray-50" />

      <section className="pt-3">
        <SettingRow
          title={t('notifications.push')}
          description={t('notifications.pushDescription')}
          checked={settings.push}
          onChange={(push) => update({ push })}
          isPrimary
        />
      </section>
    </div>
  )
}
