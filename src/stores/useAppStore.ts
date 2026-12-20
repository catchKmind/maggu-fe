import { create } from 'zustand'
import { clearAuthToken, getAuthToken, isTokenExpired, setAuthToken } from '../shared/lib/authToken'

const GUEST_KEY = 'maggu-guest'
/**
 * 게스트는 "이 탭을 열어 둔 동안"만 유지한다 (sessionStorage: 새로고침은 유지, 새 탭·브라우저 재시작이면 사라짐).
 * 게스트 상태가 계속 남으면 다음에 들어와도 로그인 화면이 아니라 지도로 바로 가 버려서다.
 */
const GUEST_SESSION_KEY = 'maggu-guest-session'

/**
 * 회원 상태.
 * - anonymous: 토큰 없음(로그인 전·로그아웃·토큰 만료)
 * - guest: "게스트로 시작하기"로 들어온 사용자. 둘러보기만 가능하고 쓰기 요청은 막는다
 * - member: 애플 등 실제 계정으로 로그인한 사용자
 */
export type AuthStatus = 'anonymous' | 'guest' | 'member'

function readGuest(): boolean {
  try {
    return localStorage.getItem(GUEST_KEY) === '1'
  } catch {
    return false
  }
}

function hasGuestSession(): boolean {
  try {
    return sessionStorage.getItem(GUEST_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function writeGuest(isGuest: boolean) {
  try {
    if (isGuest) {
      localStorage.setItem(GUEST_KEY, '1')
      sessionStorage.setItem(GUEST_SESSION_KEY, '1')
    } else {
      localStorage.removeItem(GUEST_KEY)
      sessionStorage.removeItem(GUEST_SESSION_KEY)
    }
  } catch {
    // 저장소를 못 쓰는 환경이면 이번 실행 동안만 게스트로 취급한다
  }
}

/**
 * 앱을 열 때 저장된 토큰·게스트 표시로 로그인 상태를 정한다. 이 값으로 첫 화면이 갈린다
 * (로그인 상태면 지도, 아니면 로그인 화면 — routeGuards).
 * - 토큰이 없거나 만료됐으면 로그인 안 된 상태 (만료 토큰으로 지도에 들어갔다가 401로 튕기지 않게)
 * - 게스트인데 이번 탭에서 시작한 게 아니면 로그인 안 된 상태 (새로 들어오면 로그인 화면부터)
 */
function readInitialStatus(): AuthStatus {
  const token = getAuthToken()
  const isGuest = readGuest()
  if (!token || isTokenExpired(token) || (isGuest && !hasGuestSession())) {
    clearAuthToken()
    writeGuest(false)
    return 'anonymous'
  }
  return isGuest ? 'guest' : 'member'
}

interface AppState {
  status: AuthStatus
  /** 게스트가 쓰기 기능을 눌렀을 때 띄우는 안내 팝업 */
  isGuestNoticeOpen: boolean
  /** 토큰 저장과 상태 전환을 한 번에 처리한다. 로그인 성공 시 이것만 호출하면 된다 */
  signIn: (accessToken: string, as: Exclude<AuthStatus, 'anonymous'>) => void
  /** 토큰·게스트 표시를 지우고 anonymous로 되돌린다 (로그아웃·탈퇴·토큰 만료 공통) */
  signOut: () => void
  openGuestNotice: () => void
  closeGuestNotice: () => void
}

export const useAppStore = create<AppState>((set) => ({
  status: readInitialStatus(),
  isGuestNoticeOpen: false,
  signIn: (accessToken, as) => {
    setAuthToken(accessToken)
    writeGuest(as === 'guest')
    set({ status: as })
  },
  signOut: () => {
    clearAuthToken()
    writeGuest(false)
    set({ status: 'anonymous', isGuestNoticeOpen: false })
  },
  openGuestNotice: () => set({ isGuestNoticeOpen: true }),
  closeGuestNotice: () => set({ isGuestNoticeOpen: false }),
}))

export const selectIsLoggedIn = (s: AppState) => s.status !== 'anonymous'
export const selectIsGuest = (s: AppState) => s.status === 'guest'

/**
 * 앱을 켜 둔 채 토큰이 만료되면(1시간), 다른 앱에 갔다가 돌아오거나 창을 다시 볼 때 로그아웃시켜 로그인 화면으로 보낸다.
 * (그대로 두면 다음 API 요청이 401로 실패할 때까지 로그인된 화면이 남는다)
 */
function signOutIfTokenExpired() {
  if (document.visibilityState !== 'visible') return
  const { status, signOut } = useAppStore.getState()
  const token = getAuthToken()
  if (status !== 'anonymous' && (!token || isTokenExpired(token))) signOut()
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', signOutIfTokenExpired)
  window.addEventListener('focus', signOutIfTokenExpired)
}
