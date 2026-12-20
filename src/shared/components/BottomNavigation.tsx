import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// 네비게이션 바
const NAV_ITEMS = [
  { to: '/community', labelKey: 'nav.community', end: false },
  { to: '/', labelKey: 'nav.map', end: true },
  { to: '/my-page', labelKey: 'nav.myPage', end: false },
] as const

export function BottomNavigation() {
  const { t } = useTranslation()

  return (
    <nav className="inline-flex h-12 items-center gap-1 rounded-[14px] bg-gray-50 p-1 backdrop-blur-[4px]">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            [
              'flex h-full w-[82px] items-center justify-center rounded-lg font-condensed text-14 leading-[15.235px] font-semibold text-purple-400 transition-colors hover:bg-purple-50 hover:text-purple-500',
              isActive ? 'bg-purple-50 backdrop-blur-[4px]' : '',
            ].join(' ')
          }
        >
          {t(item.labelKey)}
        </NavLink>
      ))}
    </nav>
  )
}
