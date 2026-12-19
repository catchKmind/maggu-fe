import 'mapbox-gl/dist/mapbox-gl.css'
import { useMemo, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { useMapboxMap } from '../hooks/useMapboxMap'
import { useMapViewport } from '../hooks/useMapViewport'
import { useMapPosts } from '../hooks/useMapPosts'
import { usePostMarkers } from '../hooks/usePostMarkers'
import { createClusterIndex, getMarkerItems, groupPostsIntoPlaces } from '../mappers/toMapMarkers'
import { isOutOfServiceArea } from '../serviceArea'
import { OutOfServiceNotice } from './OutOfServiceNotice'
import type { MapPostCategory } from '../api/mapPosts.types'
import type { PhotoSpot } from '../types'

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
  const { containerRef, map, mapRef } = useMapboxMap()
  const [locationError, setLocationError] = useState(false)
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

  const returnToCurrentLocation = () => {
    if (!navigator.geolocation || !mapRef.current) {
      setLocationError(true)
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocationError(false)
        mapRef.current?.flyTo({
          center: [coords.longitude, coords.latitude],
          zoom: Math.max(mapRef.current.getZoom(), 15),
          essential: true,
        })
      },
      () => setLocationError(true),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    )
  }

  return (
    <div className="relative flex flex-1 flex-col">
      <div ref={containerRef} className="flex-1" />
      <div className="absolute right-4 bottom-24 z-10 flex flex-col items-end gap-2">
        {locationError && (
          <span role="status" className="rounded-lg bg-white px-3 py-2 text-xs text-gray-700 shadow-md">
            현재 위치를 확인할 수 없어요
          </span>
        )}
        <button
          type="button"
          aria-label="현재 위치로 이동"
          onClick={returnToCurrentLocation}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-purple-500 shadow-[0_2px_8px_rgba(70,40,100,0.18)] transition-colors hover:bg-purple-50 active:bg-purple-100"
        >
          <LocateFixed size={21} strokeWidth={2} aria-hidden="true" />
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
