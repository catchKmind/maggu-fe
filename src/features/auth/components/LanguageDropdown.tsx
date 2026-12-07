import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { setLocale, type Locale } from '../../../shared/i18n/i18n'

/** 언어 이름은 어느 언어로 보고 있든 그 언어 자체의 표기로 보여준다 (번역하지 않음) */
const LANGUAGES: { locale: Locale; label: string }[] = [
  { locale: 'ko', label: '한국어' },
  { locale: 'en', label: 'English' },
]

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.3" stroke="var(--color-icon-strong)" strokeWidth="1.3" />
      <path d="M1.7 8h12.6M8 1.7c1.7 1.8 2.5 3.9 2.5 6.3S9.7 12.5 8 14.3C6.3 12.5 5.5 10.4 5.5 8S6.3 3.5 8 1.7Z" stroke="var(--color-icon-strong)" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 5.5 7 9l3.5-3.5" stroke="var(--color-icon-strong)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="var(--color-icon-strong)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 로그인 화면 오른쪽 위 언어 선택 (Figma: 로그인 - 언어 드롭다운) */
export function LanguageDropdown() {
  const { i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const current = LANGUAGES.find((language) => language.locale === i18n.language) ?? LANGUAGES[0]

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handleClickOutside)
    return () => document.removeEventListener('pointerdown', handleClickOutside)
  }, [isOpen])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex h-8 items-center gap-1 rounded-full bg-white/80 px-3 text-14 font-semibold text-gray-900 backdrop-blur-[4px]"
      >
        <GlobeIcon />
        {current.label}
        <ChevronDownIcon />
      </button>
      {isOpen && (
        <ul
          role="listbox"
          className="absolute top-[calc(100%+6px)] right-0 w-[142px] rounded-xl bg-white p-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
        >
          {LANGUAGES.map(({ locale, label }) => {
            const isSelected = locale === current.locale
            return (
              <li key={locale} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    setLocale(locale)
                    setIsOpen(false)
                  }}
                  className={`flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-14 ${
                    isSelected ? 'bg-gray-50 text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {label}
                  {isSelected && <CheckIcon />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
