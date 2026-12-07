import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapboxMap } from '../../map/hooks/useMapboxMap'

interface PlaceMapBackdropProps {
  lng: number
  lat: number
}

/** 장소 스크랩(스티커 고르기·확인) 화면 뒤에 까는 그 장소 지도. 보기 전용이라 끌거나 확대되지 않는다 */
export function PlaceMapBackdrop({ lng, lat }: PlaceMapBackdropProps) {
  const { containerRef } = useMapboxMap({ center: [lng, lat], zoom: 16, interactive: false })
  return <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />
}
