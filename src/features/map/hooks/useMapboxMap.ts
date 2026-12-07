import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import i18n from '../../../shared/i18n/i18n'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

// 서울 잠실역 일대. 내 위치를 못 받았을 때(권한 거부·시간 초과 등)만 쓰는 기본 위치.
const DEFAULT_CENTER: [number, number] = [127.1001, 37.5133]
const DEFAULT_ZOOM = 15

/** 내 위치를 기다리는 최대 시간. 넘으면 기본 위치로 그린다 */
const LOCATE_TIMEOUT_MS = 5000

/** 지도 첫 화면 중심: 내 위치를 받으면 그곳, 못 받으면 fallback */
function getInitialCenter(fallback: [number, number]): Promise<[number, number]> {
  if (!('geolocation' in navigator)) return Promise.resolve(fallback)
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve([position.coords.longitude, position.coords.latitude]),
      () => resolve(fallback),
      // 최근(5분 이내)에 받은 위치가 있으면 바로 써서 지도가 빨리 뜨게 한다
      { enableHighAccuracy: false, timeout: LOCATE_TIMEOUT_MS, maximumAge: 5 * 60 * 1000 },
    )
  })
}

interface UseMapboxMapOptions {
  /** 지정하면 내 위치를 묻지 않고 이 위치로 바로 그린다 (예: 특정 장소 지도). 없으면 내 위치 → 못 받으면 잠실 */
  center?: [number, number]
  zoom?: number
  /** false면 끌기·확대 없이 보기만 하는 지도 (배경용) */
  interactive?: boolean
}

export function useMapboxMap({ center, zoom = DEFAULT_ZOOM, interactive = true }: UseMapboxMapOptions = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const [map, setMap] = useState<mapboxgl.Map | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current
    let mapInstance: mapboxgl.Map | null = null
    let cancelled = false

    // 기본 위치(잠실)를 먼저 그렸다가 내 위치로 날아가지 않도록, 내 위치를 먼저 받고 그 위치로 지도를 처음부터 그린다.
    // 권한 거부·위치 못 받음·시간 초과일 때만 기본 위치로 그린다.
    const initialCenterPromise = center ? Promise.resolve(center) : getInitialCenter(DEFAULT_CENTER)
    initialCenterPromise.then((initialCenter) => {
      if (cancelled) return
      mapInstance = new mapboxgl.Map({
        container,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: initialCenter,
        zoom,
        interactive,
        // 지도 글자(지명·도로명)를 앱 언어(ko/en)로 보여준다
        language: i18n.language,
      })
      mapRef.current = mapInstance
      const loaded = mapInstance
      loaded.on('load', () => setMap(loaded))
    })

    return () => {
      cancelled = true
      mapInstance?.remove()
      mapRef.current = null
      setMap(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 마이페이지·로그인 화면에서 앱 언어를 바꾸면 지도 글자도 바로 그 언어로 바꾼다
  useEffect(() => {
    if (!map) return
    const handleLanguageChanged = (language: string) => map.setLanguage(language)
    i18n.on('languageChanged', handleLanguageChanged)
    return () => i18n.off('languageChanged', handleLanguageChanged)
  }, [map])

  return { containerRef, mapRef, map }
}
