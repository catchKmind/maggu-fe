import { useEffect } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppleLogin } from '../features/auth/hooks/useAppleLogin'
import { useGuestLogin } from '../features/auth/hooks/useGuestLogin'
import { loadAppleSdk } from '../shared/lib/appleSignIn'
import { getRedirectTarget } from '../shared/lib/authRedirect'
import bgImage from '../assets/main/img_bgd.png'
import { MapZoomIntro, MAP_ZOOM_MS } from '../features/auth/components/MapZoomIntro'
import { StickerLogo } from '../features/auth/components/StickerLogo'
import { LanguageDropdown } from '../features/auth/components/LanguageDropdown'

function AppleIcon() {
  return (
    <svg width="15" height="18" viewBox="4 31 366 450" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.167 6.656 3.58 9 3.58z"
      />
    </svg>
  )
}

interface LoginPageProps {
  onAppleLogin?: () => void
  onGoogleLogin?: () => void
  onGuestLogin?: () => void
}

/** 지도 줌인이 끝난 뒤 그라데이션이 덮이는 시간 (index.css의 login-intro-gradient와 같게) */
const GRADIENT_MS = 600

export default function LoginPage({ onAppleLogin, onGoogleLogin, onGuestLogin }: LoginPageProps) {
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const location = useLocation()
  // 공유 링크 등으로 들어와 로그인 화면에 온 경우, 로그인 후 원래 페이지로 돌려보낸다
  const redirectTo = getRedirectTarget(location.search)
  const appleLogin = useAppleLogin()
  const guestLogin = useGuestLogin()

  // 이 페이지가 Apple 로그인 팝업의 리다이렉트 대상으로 열렸을 수도 있어서,
  // 버튼을 누르기 전에도 SDK가 미리 로드되어 있어야 팝업 쪽에서 핸드셰이크가 끝남.
  useEffect(() => {
    loadAppleSdk().catch(() => {
      // 팝업이 아닌 일반 방문인데 스크립트 로드가 실패해도 페이지 자체는 정상 동작해야 하므로 무시
    })
  }, [])

  const handleAppleLogin = () => {
    appleLogin.mutate(undefined, {
      onSuccess: () => {
        onAppleLogin?.()
        navigate(redirectTo, { replace: true })
      },
    })
  }

  const handleGuestLogin = () => {
    guestLogin.mutate(undefined, {
      onSuccess: () => {
        onGuestLogin?.()
        navigate(redirectTo, { replace: true })
      },
    })
  }

  return (
    <div className="relative flex flex-1 flex-col items-center overflow-hidden bg-white">
      {/* 인트로: 먼 지도에서 줌인 → 그라데이션이 90%로 덮임 → 로고가 날아와 붙음 → 버튼 */}
      <MapZoomIntro still={reduceMotion} />
      <div
        className="login-intro-gradient pointer-events-none absolute inset-0 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})`, animationDelay: `${MAP_ZOOM_MS}ms` }}
        aria-hidden="true"
      >
        <div className="login-swirl" />
      </div>
      {/* 언어 선택은 인트로 애니메이션과 상관없이 처음부터 보인다 */}
      <div className="absolute top-[calc(var(--safe-top,0px)+20px)] right-4 z-20">
        <LanguageDropdown />
      </div>
      <div className="relative flex flex-1 flex-col items-center pt-[214px]">
        <StickerLogo text={t('title')} className="-m-[28px]" delay={reduceMotion ? 0 : MAP_ZOOM_MS + GRADIENT_MS} />
      </div>

      <div
        className="login-intro-actions relative flex w-full flex-col gap-3 px-4 pb-[calc(var(--safe-bottom)+100px)]"
        style={{ animationDelay: `${MAP_ZOOM_MS + GRADIENT_MS + 500}ms` }}
      >
        {appleLogin.isError && <p className="text-center text-13 text-error">{t('appleLoginError')}</p>}
        {guestLogin.isError && <p className="text-center text-13 text-error">{t('guestLoginError')}</p>}
        <button
          type="button"
          onClick={handleAppleLogin}
          disabled={appleLogin.isPending}
          className="flex h-[51px] items-center justify-center gap-2 rounded-full bg-gray-1000 text-16 leading-6 font-semibold tracking-[-0.1px] text-white disabled:opacity-60"
        >
          <span className="flex min-w-[152px] items-center gap-2">
            <span className="flex size-5 shrink-0 items-center justify-center">
              <AppleIcon />
            </span>
            {appleLogin.isPending ? t('signingIn') : t('appleLogin')}
          </span>
        </button>
        <button
          type="button"
          onClick={onGoogleLogin}
          className="flex h-[51px] items-center justify-center gap-2 rounded-full bg-gray-100 text-16 leading-6 font-semibold tracking-[-0.1px] text-gray-900"
        >
          <span className="flex min-w-[152px] items-center gap-2">
            <span className="flex size-5 shrink-0 items-center justify-center">
              <GoogleIcon />
            </span>
            {t('googleLogin')}
          </span>
        </button>
        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={guestLogin.isPending}
          className="flex h-[51px] items-center justify-center rounded-full bg-white text-16 leading-6 font-semibold tracking-[-0.1px] text-gray-1000 disabled:opacity-60"
        >
          {guestLogin.isPending ? t('signingIn') : t('guestLogin')}
        </button>
        <p className="text-center text-11 leading-4 text-gray-500"><Trans
            t={t}
            i18nKey="termsAgreement"
            components={{
              terms: <Link to="/terms" className="font-semibold underline-offset-2 hover:underline" />,
              privacy: <Link to="/privacy" className="font-semibold underline-offset-2 hover:underline" />,
            }}
          /></p>
      </div>
    </div>
  )
}
