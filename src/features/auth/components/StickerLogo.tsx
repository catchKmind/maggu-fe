import { useLayoutEffect, useRef, useState } from 'react'

/**
 * 로그인 로고를 투명한 유리 스티커처럼 그린다. SVG + CSS만 쓴다.
 * - 글자 둘레를 따라 잘린 반투명 유리 필름 + 얇은 하이라이트 테두리
 * - 글자는 불투명하게 또렷이
 * - 빛 한 줄이 유리 위를 천천히 지나가고, 무지개 빛은 아주 은은하게 흐른다
 * 위에서 크게 기운 채 날아와 찰싹 붙는다. '동작 줄이기' 설정이면 바로 붙어 있고 빛도 멈춘다.
 */

const FONT_PX = 45
const CUT = 18 // 글자 둘레 유리 필름 두께(stroke 너비, 실제 여백은 절반)
const PAD = 28 // 날아올 때 그림자가 잘리지 않게 두는 여백. LoginPage에서 -m-[28px]로 상쇄
const FLY_IN_MS = 620
const STICK_DELAY_MS = 250

const FLY_IN: Keyframe[] = [
  { transform: 'translateY(-180px) scale(1.7) rotate(-14deg)', opacity: 0, offset: 0 },
  { opacity: 1, offset: 0.25 },
  { transform: 'translateY(0) scale(0.94) rotate(1.5deg)', offset: 0.78, easing: 'ease-out' },
  { transform: 'translateY(0) scale(1.03) rotate(-0.5deg)', offset: 0.9 },
  { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1, offset: 1 },
]

interface Props {
  text: string
  className?: string
  /** 날아오기 시작할 때까지 기다리는 시간(ms) */
  delay?: number
}

export function StickerLogo({ text, className, delay = STICK_DELAY_MS }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const textRef = useRef<SVGTextElement>(null)
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  // 폰트가 로드된 뒤 글자 크기를 재서 viewBox를 맞춘다
  useLayoutEffect(() => {
    let cancelled = false
    document.fonts.load(`700 ${FONT_PX}px 'IBM Plex Sans'`).finally(() => {
      if (cancelled || !textRef.current) return
      const b = textRef.current.getBBox()
      setBox({ x: b.x, y: b.y, w: b.width, h: b.height })
    })
    return () => {
      cancelled = true
    }
  }, [text])

  // 크기가 정해지면 날아와 붙는다
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!box || !svg) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const anim = svg.animate(FLY_IN, { duration: FLY_IN_MS, delay, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'backwards' })
    return () => anim.cancel()
  }, [box, delay])

  const m = CUT / 2 + PAD
  const vb = box ? { x: box.x - m, y: box.y - m, w: box.w + m * 2, h: box.h + m * 2 } : { x: 0, y: 0, w: 1, h: 1 }
  const sx = box ? box.x - CUT / 2 : 0
  const sw = box ? box.w + CUT : 0
  const id = 'mapggu-sticker'
  const text3 = `#${id}-text`

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="glass-sticker block overflow-visible"
        style={{ visibility: box ? 'visible' : 'hidden', ['--sticker-w' as string]: `${sw}px` }}
        width={vb.w}
        height={vb.h}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      >
        <defs>
          <text
            id={`${id}-text`}
            ref={textRef}
            x="0"
            y="0"
            fontFamily="'IBM Plex Sans', 'IBM Plex Sans KR', sans-serif"
            fontWeight="700"
            fontSize={FONT_PX}
          >
            <tspan letterSpacing={-0.02 * FONT_PX}>{text.slice(0, 3)}</tspan>
            <tspan>{text.slice(3)}</tspan>
          </text>
          {/* 스티커 모양: 글자 + 둥근 칼선 */}
          <mask id={`${id}-shape`} maskUnits="userSpaceOnUse" x={vb.x} y={vb.y} width={vb.w} height={vb.h}>
            <use href={text3} fill="white" stroke="white" strokeWidth={CUT} strokeLinejoin="round" />
          </mask>
          {/* 칼선 바로 안쪽의 얇은 테두리 */}
          <mask id={`${id}-rim`} maskUnits="userSpaceOnUse" x={vb.x} y={vb.y} width={vb.w} height={vb.h}>
            <use href={text3} fill="white" stroke="white" strokeWidth={CUT} strokeLinejoin="round" />
            <use href={text3} fill="black" stroke="black" strokeWidth={CUT - 2.5} strokeLinejoin="round" />
          </mask>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0.62" />
            <stop offset="1" stopColor="white" stopOpacity="0.3" />
          </linearGradient>
          {/* 홀로그램 무지개: 대각선 띠가 반복되며 흐른다 */}
          <linearGradient id={`${id}-iris`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="70" y2="28" spreadMethod="repeat">
            <stop offset="0" stopColor="#67e8f9" />
            <stop offset="0.2" stopColor="#a78bfa" />
            <stop offset="0.4" stopColor="#f9a8d4" />
            <stop offset="0.6" stopColor="#fde68a" />
            <stop offset="0.8" stopColor="#86efac" />
            <stop offset="1" stopColor="#67e8f9" />
          </linearGradient>
          <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.75" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {box && (
          <>
            {/* 유리 필름 */}
            <g mask={`url(#${id}-shape)`}>
              <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={`url(#${id}-glass)`} />
              <rect className="glass-sticker-iris" x={sx - sw} y={vb.y} width={sw * 3} height={vb.h} fill={`url(#${id}-iris)`} opacity="0.5" />
              <rect className="glass-sticker-shine" x={sx - sw * 0.3} y={vb.y} width={sw * 0.3} height={vb.h} fill={`url(#${id}-shine)`} />
            </g>
            {/* 유리 가장자리 하이라이트 */}
            <g mask={`url(#${id}-rim)`}>
              <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="white" opacity="0.9" />
              <rect className="glass-sticker-iris" x={sx - sw} y={vb.y} width={sw * 3} height={vb.h} fill={`url(#${id}-iris)`} opacity="0.6" />
            </g>
            {/* 로고 글자 */}
            <use href={text3} fill="#1f2937" />
          </>
        )}
      </svg>
    </h1>
  )
}
