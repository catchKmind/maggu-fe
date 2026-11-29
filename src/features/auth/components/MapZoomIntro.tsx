import { useEffect, useRef } from 'react'
import mapZ10 from '../../../assets/main/img_login_map_z10.png'
import mapRoads from '../../../assets/main/img_login_map_roads.png'

/**
 * 로그인 인트로 배경: 수도권이 보이는 지도에서 서울 시청으로 빨려 들어가듯 줌인한다.
 * 같은 중심(서울 시청)으로 찍은 Mapbox 지도 2장을 겹쳐 둔다. 줌 10은 일반 지도, 줌 13은 상호명·아이콘 없이
 * 흰 도로선만 남긴 지도라서, 다 들어가고 나면 그라데이션 뒤로 도로선만 은은하게 비친다.
 * (도로선 지도는 Mapbox streets-v12에서 글자·건물 레이어를 끄고 도로를 흰색으로 바꿔 렌더링한 이미지)
 * 하나의 줌 값 z를 움직이면서 각 장을 2^(z - 그 장의 줌) 배로 키운다. 그러면 두 장이 같은 지점에 정렬된 채
 * 확대되고, 다음 장이 자연스럽게 위로 겹쳐 들어온다.
 */

export const MAP_ZOOM_MS = 1100

const LAYERS = [
  { src: mapZ10, zoom: 10 },
  { src: mapRoads, zoom: 13 },
]
const Z_FROM = 10
const Z_TO = 13

/** 천천히 출발해 점점 빨라지다가, 도착 직전에 짧게 멈춘다 (빨려 들어가는 느낌) */
function suck(t: number) {
  return t < 0.8 ? 0.85 * (t / 0.8) ** 3 : 0.85 + 0.15 * (1 - (1 - (t - 0.8) / 0.2) ** 3)
}

interface Props {
  /** true면 애니메이션 없이 마지막 장면(줌 13)만 보여 준다 */
  still?: boolean
}

export function MapZoomIntro({ still = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<(HTMLImageElement | null)[]>([])

  useEffect(() => {
    const apply = (z: number, blur: number) => {
      LAYERS.forEach((layer, i) => {
        const el = layerRefs.current[i]
        if (!el) return
        el.style.transform = `scale(${2 ** (z - layer.zoom)})`
        // 위 장은 자기 줌보다 1단계 앞에서부터 서서히 나타난다. 맨 아래 장은 항상 보인다
        el.style.opacity = i === 0 ? '1' : String(Math.min(1, Math.max(0, z - (layer.zoom - 1))))
      })
      if (rootRef.current) rootRef.current.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : ''
    }

    if (still) {
      apply(Z_TO, 0)
      return
    }

    let raf = 0
    let prevZ = Z_FROM
    let prevT = performance.now()
    const t0 = prevT
    const frame = (now: number) => {
      const t = Math.min((now - t0) / MAP_ZOOM_MS, 1)
      const z = Z_FROM + (Z_TO - Z_FROM) * suck(t)
      // 빠르게 확대될수록 살짝 흐려져 속도감이 난다
      const speed = (z - prevZ) / Math.max((now - prevT) / 1000, 1 / 120)
      prevZ = z
      prevT = now
      apply(z, Math.min(3, speed * 0.25))
      if (t < 1) raf = requestAnimationFrame(frame)
      else apply(Z_TO, 0)
    }
    apply(Z_FROM, 0)
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [still])

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {LAYERS.map((layer, i) => (
        <img
          key={layer.zoom}
          ref={(el) => {
            layerRefs.current[i] = el
          }}
          src={layer.src}
          alt=""
          className="absolute inset-0 size-full object-cover will-change-transform"
          style={{ transformOrigin: '50% 50%' }}
        />
      ))}
    </div>
  )
}
