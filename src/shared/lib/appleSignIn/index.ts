import { isNativeApp } from '../platform'
import { signInWithAppleNative } from './native'
import { loadAppleSdk as loadAppleWebSdk, signInWithAppleWeb } from './web'
import type { AppleSignInResult } from './types'

export type { AppleSignInResult } from './types'

/** Apple 로그인: 앱에서는 iOS 기본 로그인 창, 웹에서는 Apple JS SDK 팝업 */
export function signInWithApple(): Promise<AppleSignInResult> {
  return isNativeApp() ? signInWithAppleNative() : signInWithAppleWeb()
}

/** 웹 팝업 로그인용 SDK 미리 불러오기. 앱에서는 필요 없어서 아무것도 하지 않는다 */
export function loadAppleSdk(): Promise<void> {
  return isNativeApp() ? Promise.resolve() : loadAppleWebSdk()
}

/** 사용자가 로그인 창을 직접 닫은 경우 (오류 문구를 띄우지 않기 위해) */
export function isAppleSignInCanceled(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  // 앱: 플러그인이 code 'CANCELED'로 거절 / 웹: SDK가 { error: 'popup_closed_by_user' }로 거절
  const { code, error: webError } = error as { code?: unknown; error?: unknown }
  return code === 'CANCELED' || webError === 'popup_closed_by_user'
}
