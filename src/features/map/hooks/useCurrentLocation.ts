import { useEffect } from 'react'
import mapboxgl from 'mapbox-gl'

/**
 * 지도에 내 위치(파란 점)를 표시하고, 내 위치로 지도를 이동시킨다.
 * Mapbox 기본 GeolocateControl을 쓰며, 지도가 열리면 바로 한 번 실행해 내 위치로 이동한다.
 * 위치 권한을 거부하거나 위치를 못 가져오면 기본 시작 위치에 그대로 머문다.
 * 앱(웹뷰)에서는 iOS Info.plist의 NSLocationWhenInUseUsageDescription,
 * Android Manifest의 ACCESS_FINE_LOCATION/ACCESS_COARSE_LOCATION 권한이 있어야 동작한다.
 */
export function useCurrentLocation(map: mapboxgl.Map | null) {
  useEffect(() => {
    if (!map) return

    const control = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      // 움직이면 점도 따라 움직인다. 사용자가 지도를 직접 움직이면 카메라 추적은 자동으로 풀린다
      trackUserLocation: true,
      showUserHeading: false,
    })
    map.addControl(control, 'bottom-right')

    // 지도에 들어오자마자 위치 권한을 요청하고 내 위치로 이동한다.
    // 컨트롤은 브라우저 권한 상태를 비동기로 확인한 뒤에야 준비되고, 그 전에 trigger()를 부르면
    // 아무것도 하지 않고 false를 돌려준다. 그래서 준비될 때까지 잠깐씩 다시 시도한다 (최대 약 5초).
    let attempts = 0
    let timer: number | undefined
    const tryTrigger = () => {
      if (control.trigger() || ++attempts >= 50) return
      timer = window.setTimeout(tryTrigger, 100)
    }
    timer = window.setTimeout(tryTrigger, 0)

    return () => {
      window.clearTimeout(timer)
      // 지도 화면을 떠날 때는 useMapboxMap의 map.remove()가 먼저 돌면서 컨트롤까지 정리한다.
      // 그 뒤에 또 removeControl을 부르면 GeolocateControl.onRemove에서 _map이 없어 터지므로, 아직 붙어 있을 때만 뗀다.
      if (map.hasControl(control)) map.removeControl(control)
    }
  }, [map])
}
