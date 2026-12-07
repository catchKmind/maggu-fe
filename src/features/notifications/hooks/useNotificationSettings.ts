import { useCallback, useState } from 'react'
import type { NotificationSettings } from '../types'

const STORAGE_KEY = 'maggu-notification-settings'

const DEFAULT_SETTINGS: NotificationSettings = { comment: true, reply: true, reaction: true, push: true }

function read(): NotificationSettings {
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<NotificationSettings>) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

/**
 * 알림 설정.
 * TODO: 알림 설정 API가 아직 없어서 이 기기(브라우저)에만 저장한다. API가 생기면 이 훅만 서버 연동으로 바꾼다.
 * 실제 푸시 알림 수신은 앱(네이티브)에 푸시 플러그인을 붙인 뒤에 동작한다.
 */
export function useNotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>(read)

  const update = useCallback((patch: Partial<NotificationSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // 저장소를 못 쓰는 환경이면 이번 화면에서만 바뀐다
      }
      return next
    })
  }, [])

  return { settings, update }
}
