/**
 * 새로 배포되면 이전 배포의 코드 조각(assets/*.js)이 서버에서 사라진다.
 * 배포 전에 열어 둔 탭은 나중에 필요한 조각(예: 스티커 누끼 엔진 ort.bundle.min-*.js)을 불러올 때
 * "Failed to fetch dynamically imported module"로 실패한다. 이때 페이지를 한 번 새로고침해서 새 배포를 받게 한다.
 * 새로고침해도 계속 실패하는 진짜 오류일 때 무한 새로고침이 되지 않도록, 짧은 시간 안에는 한 번만 새로고침한다.
 */
const RELOADED_AT_KEY = 'maggu-stale-chunk-reloaded-at'
const RELOAD_GUARD_MS = 30 * 1000

const STALE_CHUNK_PATTERN =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|is not a valid JavaScript MIME type/i

export function isStaleChunkError(reason: unknown): boolean {
  const message = reason instanceof Error ? reason.message : String(reason ?? '')
  return STALE_CHUNK_PATTERN.test(message)
}

/** 직접 잡은 오류가 '이전 배포 조각' 문제면 새로고침한다. 새로고침했으면 true */
export function reloadIfStaleChunk(error: unknown): boolean {
  return isStaleChunkError(error) && reloadOnce()
}

function reloadOnce(): boolean {
  const last = Number(sessionStorage.getItem(RELOADED_AT_KEY) ?? 0)
  if (Date.now() - last < RELOAD_GUARD_MS) return false
  sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()))
  window.location.reload()
  return true
}

export function registerStaleChunkReload() {
  // Vite가 동적 import 실패를 알려 주는 이벤트
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnce()) event.preventDefault()
  })
  // 라이브러리 안에서 직접 부르는 import()처럼 위 이벤트를 거치지 않는 실패
  window.addEventListener('unhandledrejection', (event) => {
    if (isStaleChunkError(event.reason) && reloadOnce()) event.preventDefault()
  })
}
