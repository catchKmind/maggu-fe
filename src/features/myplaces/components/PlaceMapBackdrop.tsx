import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapboxMap } from '../../map/hooks/useMapboxMap'

interface PlaceMapBackdropProps {
  lng: number
  lat: number
}

/** 장소 스크랩(스티커 고르기·확인) 화면 뒤에 까는 그 장소 지도. 보기 전용이라 끌거나 확대되지 않는다 */
export function PlaceMapBackdrop({ lng, lat }: PlaceMapBackdropProps) {
  const { containerRef } = useMapboxMap({ center: [lng, lat], zoom: 16, interactive: false })
  // 지도 컨테이너에 바로 absolute를 주면 mapbox CSS(.mapboxgl-map { position: relative })가 덮어써서 높이가 0이 되고 검은 화면만 보인다.
  // 그래서 바깥 div로 자리를 잡고, 지도는 그 안을 꽉 채운다.
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div ref={containerRef} className="size-full" />
    </div>
  )
}
