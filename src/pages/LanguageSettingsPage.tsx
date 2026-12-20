import { useTranslation } from 'react-i18next'
import { MyPageHeader } from '../features/mypage/components/MyPageHeader'
import { setLocale, type Locale } from '../shared/i18n/i18n'

/** 언어 이름은 화면 언어와 상관없이 고정 (원어 이름 + 다른 언어 이름) */
const LANGUAGES: { locale: Locale; name: string; subName: string }[] = [
  { locale: 'ko', name: '한국어', subName: 'Korean' },
  { locale: 'en', name: 'English', subName: '영어' },
]

/** 마이페이지 > 앱 설정 > 언어 설정 (Figma: 언어 설정) */
export default function LanguageSettingsPage() {
  const { t, i18n } = useTranslation()

  return (
    <div className="flex flex-1 flex-col pt-[var(--safe-top,0px)]">
      <MyPageHeader title={t('myPage.languageTitle')} />

      <p className="px-5 pt-6 pb-4 typo-body-m text-gray-500">{t('myPage.languageDescription')}</p>

      <ul className="flex flex-col gap-3 px-5">
        {LANGUAGES.map(({ locale, name, subName }) => {
          const isSelected = i18n.language === locale
          return (
            <li key={locale}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setLocale(locale)}
                className="flex w-full items-center justify-between rounded-[16px] border border-gray-100 bg-white px-5 py-4 text-left shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
              >
                <span className="flex flex-col gap-1">
                  <span className={`typo-body-l ${isSelected ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{name}</span>
                  <span className="typo-body-m text-gray-500">{subName}</span>
                </span>
                {isSelected && (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-gray-600">
                    <path d="M4.5 12.5L9.5 17.5L19.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
