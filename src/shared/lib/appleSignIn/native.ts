import { registerPlugin } from '@capacitor/core'
import type { AppleSignInResult } from './types'

/** iOS 앱 안에 직접 넣은 플러그인 (ios/App/App/AppleSignInPlugin.swift) */
interface AppleSignInPlugin {
  authorize(options?: { nonce?: string }): Promise<{
    identityToken: string
    authorizationCode: string
    givenName?: string
    familyName?: string
    email?: string
  }>
}

const AppleSignIn = registerPlugin<AppleSignInPlugin>('AppleSignIn')

/** 앱(iOS)용 Apple 로그인: iOS 기본 Apple 로그인 창을 띄운다 */
export async function signInWithAppleNative(): Promise<AppleSignInResult> {
  const { identityToken, authorizationCode, givenName, familyName } = await AppleSignIn.authorize()
  // 웹 SDK와 같은 순서(이름 + 성)로 합친다
  const fullName = [givenName, familyName].filter(Boolean).join(' ') || undefined
  return { identityToken, authorizationCode, fullName }
}
