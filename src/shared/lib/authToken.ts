const STORAGE_KEY = 'maggu-auth-token'

/**
 * 로그인 플로우가 아직 없어 발급/갱신 로직은 없음.
 * 로그인 구현 시 토큰 발급 직후 setAuthToken을 호출해주면 이후 모든 API 요청에 자동으로 실림.
 */
export function getAuthToken(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setAuthToken(token: string) {
  localStorage.setItem(STORAGE_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(STORAGE_KEY)
}

/** 만료 직전 토큰으로 화면에 들어갔다가 곧바로 401로 튕기지 않도록 이만큼 여유를 둔다 */
const EXPIRY_MARGIN_MS = 30 * 1000

/**
 * 액세스 토큰(JWT)이 만료됐는지. 서버는 1시간짜리 토큰만 주고 재발급 API가 없어서,
 * 저장된 토큰이 남아 있어도 만료됐으면 로그인 안 된 것으로 봐야 한다.
 * JWT가 아니거나 만료 시각(exp)을 못 읽으면 만료된 것으로 보지 않는다 (서버 401 처리에 맡긴다).
 */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1]
    if (!payload) return false
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='))) as { exp?: unknown }
    return typeof exp === 'number' && exp * 1000 - EXPIRY_MARGIN_MS <= Date.now()
  } catch {
    return false
  }
}
