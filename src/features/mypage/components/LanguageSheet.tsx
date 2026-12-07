import { useTranslation } from 'react-i18next'
import { useSlideSheet } from '../../../shared/hooks/useSlideSheet'
import { setLocale, type Locale } from '../../../shared/i18n/i18n'
import checkIcon from '../../../assets/mypage/icon_check.svg'

const LANGUAGES: { locale: Locale; labelKey: string }[] = [
  { locale: 'ko', labelKey: 'myPage.languageKo' },
  { locale: 'en', labelKey: 'myPage.languageEn' },
]

interface LanguageSheetProps {
  isOpen: boolean
  onClose: () => void
}

/** 마이페이지 > 앱 설정 > 언어 변경 바텀시트 */
export function LanguageSheet({ isOpen, onClose }: LanguageSheetProps) {
  const { t, i18n } = useTranslation()
  const { shouldRender, isVisible } = useSlideSheet(isOpen)

  if (!shouldRender) return null

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label={t('bottomSheet.close')}
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto w-full max-w-[430px] rounded-t-[24px] bg-white pb-[calc(var(--safe-bottom,0px)+24px)] transition-transform duration-300 ease-out ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex justify-center pt-3 pb-3">
          <div className="h-1 w-10 rounded-full bg-gray-200" />
        </div>
        <div className="border-b border-gray-100 pb-3 text-center text-14 font-semibold text-gray-800">
          {t('myPage.language')}
        </div>
        <ul className="px-4 pt-2">
          {LANGUAGES.map(({ locale, labelKey }) => (
            <li key={locale}>
              <button
                type="button"
                onClick={() => {
                  setLocale(locale)
                  onClose()
                }}
                className="flex w-full items-center justify-between px-2 py-4 text-left typo-body-l text-gray-800"
              >
                {t(labelKey)}
                {i18n.language === locale && <img src={checkIcon} alt="" className="size-5" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
