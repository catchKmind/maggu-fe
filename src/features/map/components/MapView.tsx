import 'mapbox-gl/dist/mapbox-gl.css'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMapboxMap } from '../hooks/useMapboxMap'
import { useMapViewport } from '../hooks/useMapViewport'
import { useMapPosts } from '../hooks/useMapPosts'
import { usePostMarkers } from '../hooks/usePostMarkers'
import { useCurrentLocation } from '../hooks/useCurrentLocation'
import { createClusterIndex, getMarkerItems, groupPostsIntoPlaces } from '../mappers/toMapMarkers'
import { isOutOfServiceArea } from '../serviceArea'
import { OutOfServiceNotice } from './OutOfServiceNotice'
import type { MapPostCategory } from '../api/mapPosts.types'
import type { PhotoSpot } from '../types'

/** 현재 위치 아이콘 (Lucide LocateFixed와 같은 모양, 의존성을 늘리지 않으려고 직접 그린다) */
function LocateFixedIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="2" x2="5" y1="12" y2="12" />
      <line x1="19" x2="22" y1="12" y2="12" />
      <line x1="12" x2="12" y1="2" y2="5" />
      <line x1="12" x2="12" y1="19" y2="22" />
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

/**
 * 이 줌보다 멀어지면 마커를 그리지 않는다.
 * 전국으로 서비스를 넓혀서, 나라 전체가 보이는 정도(5)까지 사진을 보여준다. 가까운 사진은 묶음으로 합쳐 보여주므로
 * 멀리서도 화면이 뒤덮이지 않는다. 게시글이 많아져 응답이 무거워지면 다시 올린다 (이전 값: 경상도 7, 그 전 14).
 */
const MIN_MARKER_ZOOM = 5

interface MapViewProps {
  onSpotClick?: (spot: PhotoSpot) => void
  category?: MapPostCategory
}

export function MapView({ onSpotClick, category }: MapViewProps) {
  const { t } = useTranslation('map')
  const { containerRef, map } = useMapboxMap()
  const { bounds, zoom } = useMapViewport(map)

  const isZoomedIn = zoom !== null && zoom >= MIN_MARKER_ZOOM
  const { data: postsGeoJson } = useMapPosts(isZoomedIn ? bounds : null, category)

  // 같은 장소의 글을 한 장소로 합치고, 가까운 장소끼리는 화면 거리로 묶는다 (아이폰 사진 앱 지도처럼)
  const clusterIndex = useMemo(() => createClusterIndex(groupPostsIntoPlaces(postsGeoJson?.features ?? [])), [postsGeoJson])
  const markerItems = useMemo(
    () => (isZoomedIn && bounds && zoom !== null ? getMarkerItems(clusterIndex, bounds, zoom) : []),
    [clusterIndex, isZoomedIn, bounds, zoom],
  )

  usePostMarkers(map, markerItems, onSpotClick)
  const { moveToMyLocation, locationError } = useCurrentLocation(map)

  return (
    <div className="relative flex flex-1 flex-col">
      {/* 파란 점·위치 추적은 Mapbox 컨트롤을 쓰고, 그 기본 버튼은 숨긴 뒤 아래의 디자인된 버튼을 쓴다.
          파란 점은 보여주기만 하고 터치는 통과시킨다. 내가 게시글 장소에 있으면 점이 사진 마커를 덮어 마커가 안 눌렸다.
          (mapbox가 마커에 pointer-events를 인라인 스타일로 넣어서 !important로 덮는다) */}
      <div
        ref={containerRef}
        className="flex-1 [&_.mapboxgl-ctrl-group:has(.mapboxgl-ctrl-geolocate)]:hidden [&_.mapboxgl-user-location]:pointer-events-none!"
      />
      {/* 현재 위치 버튼 (지우 디자인: 흰 원형 + 보라 아이콘). 하단 내비(bottom 35px + 높이 48px)에 가리지 않는 높이 */}
      <div className="absolute right-4 bottom-24 z-10 flex flex-col items-end gap-2">
        {locationError && (
          <span role="status" className="rounded-lg bg-white px-3 py-2 text-xs text-gray-700 shadow-md">
            {t('currentLocation.error')}
          </span>
        )}
        <button
          type="button"
          aria-label={t('currentLocation.button')}
          onClick={moveToMyLocation}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-purple-500 shadow-[0_2px_8px_rgba(70,40,100,0.18)] transition-colors hover:bg-purple-50 active:bg-purple-100"
        >
          <LocateFixedIcon />
        </button>
      </div>
      {isOutOfServiceArea(bounds) && (
        <div className="pointer-events-none absolute inset-x-4 top-[calc(var(--safe-top,0px)+59px)] z-10">
          <OutOfServiceNotice />
        </div>
      )}
    </div>
  )
}
