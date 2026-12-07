import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BottomNavigation } from '../shared/components/BottomNavigation'
import { useMyAccount } from '../features/mypage/hooks/useMyAccount'
import { useSignOut, useWithdraw } from '../features/mypage/hooks/useSignOut'
import { ProfileAvatar } from '../features/mypage/components/ProfileAvatar'
import { SettingRow } from '../features/mypage/components/SettingRow'
import { ConfirmDialog } from '../features/mypage/components/ConfirmDialog'
import { LanguageSheet } from '../features/mypage/components/LanguageSheet'
import { maskEmail } from '../features/mypage/maskEmail'
import pencilIcon from '../assets/mypage/icon_pencil.svg'

type AccountDialog = 'logout' | 'withdraw' | null

function SectionTitle({ children }: { children: string }) {
  return <p className="typo-body-m text-gray-500">{children}</p>
}

function BellIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 10a6 6 0 1 1 12 0v3.6l1.6 2.7a.8.8 0 0 1-.7 1.2H5.1a.8.8 0 0 1-.7-1.2L6 13.6V10Z"
        stroke="var(--color-icon-strong)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9.5 20.5a2.5 2.5 0 0 0 5 0" stroke="var(--color-icon-strong)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function MyPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { data: account } = useMyAccount()
  const signOut = useSignOut()
  const withdraw = useWithdraw()
  const [dialog, setDialog] = useState<AccountDialog>(null)
  const [isLanguageSheetOpen, setIsLanguageSheetOpen] = useState(false)

  return (
    <div className="relative flex flex-1 flex-col pt-[var(--safe-top,0px)] pb-[140px]">
      <div className="flex h-14 items-center justify-between px-4">
        <h1 className="typo-title-l text-gray-800">{t('myPage.title')}</h1>
        {/* TODO: 알림 API가 생기면 안 읽은 알림이 있을 때 빨간 점을 표시한다 */}
        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label={t('myPage.notifications')}
          className="flex items-center justify-center p-1"
        >
          <BellIcon />
        </button>
      </div>
      <div className="flex items-center justify-between px-4 py-[18px]">
        <div className="flex items-center gap-3">
          <ProfileAvatar src={account?.profileImageUrl} />
          <span className="typo-body-l text-gray-800">
            {account?.nickname}
          </span>
        </div>
        <button
          type="button"
          aria-label={t('myPage.editProfile')}
          onClick={() => navigate('/my-page/profile')}
          className="flex items-center justify-center rounded-full bg-gray-50 p-2"
        >
          <img src={pencilIcon} alt="" className="size-4" />
        </button>
      </div>
      <div className="h-[2px] bg-gray-100" />

      <section className="flex flex-col gap-3 px-4 pt-7 pb-2">
        <SectionTitle>{t('myPage.activitySection')}</SectionTitle>
        <div className="flex flex-col gap-2">
          <SettingRow label={t('myPage.myPosts')} onClick={() => navigate('/my-page/activity?tab=posts')} />
          <SettingRow label={t('myPage.myComments')} onClick={() => navigate('/my-page/activity?tab=comments')} />
          {/* TODO: 내 스크랩 화면이 생기면 이동을 연결한다 */}
          <SettingRow label={t('myPage.myScraps')} />
        </div>
      </section>

      <section className="flex flex-col gap-3 px-4 pt-[18px] pb-2">
        <SectionTitle>{t('myPage.storage')}</SectionTitle>
        <div className="flex flex-col gap-2">
          <SettingRow label={t('myPage.myStickers')} onClick={() => navigate('/my-page/stickers')} />
          <SettingRow label={t('myPage.myLists')} onClick={() => navigate('/my-page/lists')} />
        </div>
      </section>

      <section className="flex flex-col gap-3 px-4 pt-[18px] pb-2">
        <SectionTitle>{t('myPage.account')}</SectionTitle>
        <SettingRow label={t('myPage.linkedAccount')} value={account ? maskEmail(account.email) : ''} radiusClassName="rounded-[18px]" />
      </section>

      <section className="flex flex-col gap-3 px-4 pt-[18px] pb-2">
        <SectionTitle>{t('myPage.appSettings')}</SectionTitle>
        <SettingRow
          label={t('myPage.language')}
          value={t(i18n.language === 'en' ? 'myPage.languageEn' : 'myPage.languageKo')}
          showChevron
          onClick={() => setIsLanguageSheetOpen(true)}
        />
      </section>

      <div className="flex items-center justify-center gap-3 pt-12 text-14 leading-[19px] tracking-[-0.48px] text-gray-400">
        <button type="button" onClick={() => setDialog('logout')}>
          {t('myPage.logout')}
        </button>
        <span className="h-3 w-px bg-gray-200" />
        <button type="button" onClick={() => setDialog('withdraw')}>
          {t('myPage.withdraw')}
        </button>
      </div>
      <div className="flex items-center justify-center gap-3 pt-4 text-12 leading-[18px] tracking-[-0.48px] text-gray-400">
        <button type="button" onClick={() => navigate('/terms')}>
          {t('myPage.termsOfService')}
        </button>
        <span className="h-3 w-px bg-gray-200" />
        <button type="button" onClick={() => navigate('/privacy')}>
          {t('myPage.privacyPolicy')}
        </button>
      </div>

      <LanguageSheet isOpen={isLanguageSheetOpen} onClose={() => setIsLanguageSheetOpen(false)} />
      <ConfirmDialog
        isOpen={dialog === 'logout'}
        title={t('myPage.logoutConfirm')}
        cancelLabel={t('myPage.cancel')}
        confirmLabel={t('myPage.logout')}
        onCancel={() => setDialog(null)}
        onConfirm={() => signOut()}
      />
      <ConfirmDialog
        isOpen={dialog === 'withdraw'}
        title={t('myPage.withdrawConfirm')}
        description={t('myPage.withdrawDescription')}
        cancelLabel={t('myPage.cancel')}
        confirmLabel={t('myPage.withdrawAction')}
        onCancel={() => setDialog(null)}
        onConfirm={() => withdraw.mutate()}
        isPending={withdraw.isPending}
      />

      {/* 하단바는 스크롤과 상관없이 화면 아래에 떠 있어야 해서 fixed (커뮤니티와 같게) */}
      <div className="fixed inset-x-0 bottom-[35px] z-20 mx-auto flex w-full max-w-[430px] justify-center">
        <BottomNavigation />
      </div>
    </div>
  )
}
