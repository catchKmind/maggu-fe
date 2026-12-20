import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect } from 'react'
import mapboxgl from 'mapbox-gl'
import { useMapboxMap } from '../hooks/useMapboxMap'
import type { MapSpotDetail } from '../api/mapSpots.types'

/** 핀 색. mapbox 핀은 SVG fill 속성이라 CSS 변수를 못 써서 --color-purple-500 값을 그대로 쓴다 */
const PIN_COLOR = '#5b6cff'
/** 결과가 한 곳뿐일 때 확대 정도 */
const SINGLE_ZOOM = 16

interface SearchResultsMapProps {
  places: MapSpotDetail[]
  onSelect: (place: MapSpotDetail) => void
}

/**
 * 장소 검색 결과 목록 아래 빈 공간에 까는 지도 (레퍼런스는 지도가 위지만 우리는 목록 아래).
 * 검색된 장소마다 핀을 꽂고, 핀을 누르면 그 장소 상세 시트를 연다. 결과가 바뀌면 모든 핀이 보이게 화면을 맞춘다.
 * places가 하나 이상일 때만 렌더링한다 (첫 장소를 지도 시작 위치로 쓴다).
 */
export function SearchResultsMap({ places, onSelect }: SearchResultsMapProps) {
  const first = places[0]
  const { containerRef, map } = useMapboxMap({ center: [first.lng, first.lat], zoom: SINGLE_ZOOM })

  useEffect(() => {
    if (!map) return

    const markers = places.map((place) => {
      const marker = new mapboxgl.Marker({ color: PIN_COLOR }).setLngLat([place.lng, place.lat]).addTo(map)
      const element = marker.getElement()
      element.style.cursor = 'pointer'
      element.setAttribute('aria-label', place.title)
      element.addEventListener('click', (e) => {
        e.stopPropagation()
        onSelect(place)
      })
      return marker
    })

    if (places.length === 1) {
      map.jumpTo({ center: [places[0].lng, places[0].lat], zoom: SINGLE_ZOOM })
    } else {
      const bounds = new mapboxgl.LngLatBounds()
      places.forEach((place) => bounds.extend([place.lng, place.lat]))
      map.fitBounds(bounds, { padding: 48, maxZoom: SINGLE_ZOOM, duration: 0 })
    }

    return () => markers.forEach((marker) => marker.remove())
  }, [map, places, onSelect])

  // 지도 컨테이너에 바로 absolute를 주면 mapbox CSS(.mapboxgl-map { position: relative })가 덮어써서 높이가 0이 된다.
  // 그래서 바깥 div로 자리를 잡고, 지도는 그 안을 꽉 채운다.
  return (
    <div className="relative min-h-[280px] flex-1">
      <div className="absolute inset-0">
        <div ref={containerRef} className="size-full" />
      </div>
    </div>
  )
}
