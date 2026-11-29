import { useEffect, useRef, useState } from 'react'
import { buildSticker, type Sticker } from '../../../shared/holoSticker/sticker'
import { FRAG, VERT } from '../../../shared/holoSticker/shaders'

/**
 * 로그인 로고를 홀로그램 스티커로 그린다. 위에서 크게 기운 채 날아와 찰싹 붙고,
 * 붙은 뒤에는 홀로그램 빛만 천천히 흐른다.
 * 스티커 렌더링은 sticker-maker(github.com/cait2yn/sticker-maker)의 WebGL 셰이더를 쓴다.
 * WebGL2가 없거나 '동작 줄이기' 설정이면 일반 텍스트 로고로 보인다.
 */

type V = [number, number]

const FONT_PX = 45 // 화면에서 로고 글자 크기
const TEX_SCALE = 4 // 텍스처는 4배로 그려서 선명하게
const BORDER = 0.06 // 스티커 테두리 두께 (긴 변 대비)
const PAD = 28 // 캔버스 여백(css px): 말린 부분과 그림자가 잘리지 않게
const FLY_IN_MS = 620 // 날아와서 닿기까지
const STICK_DELAY_MS = 250

/** 화면 밖 위쪽에서 크게 기운 채 날아와, 살짝 눌렸다가 제자리에 붙는다. */
const FLY_IN: Keyframe[] = [
  // 공중에 있을 땐 그림자가 크고 흐리다가, 닿는 순간 바짝 붙는다
  { transform: 'translateY(-180px) scale(1.7) rotate(-14deg)', filter: 'drop-shadow(0 40px 24px rgb(0 0 0 / 0.18))', opacity: 0, offset: 0 },
  { opacity: 1, offset: 0.25 },
  { transform: 'translateY(0) scale(0.94) rotate(1.5deg)', filter: 'drop-shadow(0 1px 1px rgb(0 0 0 / 0.25))', offset: 0.78, easing: 'ease-out' },
  { transform: 'translateY(0) scale(1.03) rotate(-0.5deg)', offset: 0.9 },
  { transform: 'translateY(0) scale(1) rotate(0deg)', filter: 'drop-shadow(0 0 0 rgb(0 0 0 / 0))', opacity: 1, offset: 1 },
]

interface Props {
  text: string
  className?: string
  /** 날아오기 시작할 때까지 기다리는 시간(ms) */
  delay?: number
}

/** 로고 글자를 투명 배경 캔버스에 그린다. 앞 3글자(Map)만 자간 -2%, 나머지(ggu)는 0. */
function drawLogo(text: string): HTMLCanvasElement {
  const size = FONT_PX * TEX_SCALE
  const font = `700 ${size}px 'IBM Plex Sans', 'IBM Plex Sans KR', sans-serif`
  const head = text.slice(0, 3)
  const tail = text.slice(3)
  const tracking = `${-0.02 * size}px`
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const setup = (spacing: string) => {
    ctx.font = font
    // canvas letterSpacing은 CSS letter-spacing과 같아서 글자 사이 커닝도 유지된다
    if ('letterSpacing' in ctx) ctx.letterSpacing = spacing
  }
  setup(tracking)
  const headW = ctx.measureText(head).width
  setup('0px')
  const tailW = ctx.measureText(tail).width
  c.width = Math.ceil(headW + tailW + size * 0.2)
  c.height = Math.ceil(size * 1.5)
  ctx.fillStyle = '#1f2937' // gray-800
  ctx.textBaseline = 'middle'
  const x = size * 0.1
  setup(tracking)
  ctx.fillStyle = '#1f2937'
  ctx.textBaseline = 'middle'
  ctx.fillText(head, x, c.height / 2)
  setup('0px')
  ctx.fillText(tail, x + headW, c.height / 2)
  return c
}

export function StickerLogo({ text, className, delay = STICK_DELAY_MS }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFailed(true)
      return
    }
    const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
    if (!gl) {
      setFailed(true)
      return
    }

    let disposed = false
    let raf = 0

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }

    const start = async () => {
      // 텍스처에 그리기 전에 로고 폰트가 로드돼 있어야 한다
      await document.fonts.load(`700 ${FONT_PX * TEX_SCALE}px 'IBM Plex Sans'`)
      if (disposed) return

      const prog = gl.createProgram()!
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
      gl.useProgram(prog)
      gl.bindVertexArray(gl.createVertexArray())

      const names = ['uArt', 'uShape', 'uRes', 'uRect', 'uFoldP', 'uFoldN', 'uR', 'uLight', 'uTime', 'uHolo', 'uFade', 'uWhite', 'uMono', 'uShards', 'uExport', 'uDpr'] as const
      const U = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>
      gl.uniform1i(U.uArt, 0)
      gl.uniform1i(U.uShape, 1)

      const makeTex = (unit: number) => {
        const t = gl.createTexture()!
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, t)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        return t
      }
      makeTex(0)
      makeTex(1)

      const sticker: Sticker = buildSticker(drawLogo(text), BORDER, 'smooth')
      gl.activeTexture(gl.TEXTURE0)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sticker.art)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.activeTexture(gl.TEXTURE1)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sticker.w, sticker.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, sticker.shape)
      gl.generateMipmap(gl.TEXTURE_2D)

      // 캔버스 크기: 스티커 실제 크기(css px) + 여백
      const cssW = sticker.w / TEX_SCALE
      const cssH = sticker.h / TEX_SCALE
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.style.width = `${cssW + PAD * 2}px`
      cv.style.height = `${cssH + PAD * 2}px`
      cv.width = Math.round((cssW + PAD * 2) * dpr)
      cv.height = Math.round((cssH + PAD * 2) * dpr)
      const rect = { x: PAD * dpr, y: PAD * dpr, w: cssW * dpr, h: cssH * dpr }

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

      // 스티커는 평평한 채로 날아와 찰싹 붙고, 손으로 뗄 수는 없다. 빛만 천천히 흘러 홀로그램이 반짝인다
      let light: V = [0, 0]
      cv.style.opacity = '1'
      cv.animate(FLY_IN, { duration: FLY_IN_MS, delay, easing: 'cubic-bezier(0.3, 0, 0.6, 1)', fill: 'backwards' })

      const frame = (now: number) => {
        if (disposed) return
        const target: V = [Math.sin(now / 2300) * 0.6, Math.cos(now / 3100) * 0.35]
        light = [light[0] + (target[0] - light[0]) * 0.06, light[1] + (target[1] - light[1]) * 0.06]

        gl.viewport(0, 0, cv.width, cv.height)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform2f(U.uRes, cv.width, cv.height)
        gl.uniform4f(U.uRect, rect.x, rect.y, rect.w, rect.h)
        gl.uniform2f(U.uFoldP, 0, 0)
        gl.uniform2f(U.uFoldN, 1, 0)
        gl.uniform1f(U.uR, 0)
        gl.uniform2f(U.uLight, ...light)
        gl.uniform1f(U.uTime, now / 1000)
        gl.uniform1f(U.uHolo, 0.3)
        gl.uniform1f(U.uFade, 1)
        gl.uniform1f(U.uWhite, 0)
        gl.uniform1f(U.uMono, 0)
        gl.uniform1f(U.uShards, 0)
        gl.uniform1f(U.uExport, 0)
        gl.uniform1f(U.uDpr, dpr)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    }

    start().catch(() => !disposed && setFailed(true))

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
    }
  }, [text, delay])

  if (failed) {
    return (
      <h1 className={`text-[45px] leading-[150%] font-bold text-gray-800 ${className ?? ''}`}>
        <span className="tracking-[-0.02em]">{text.slice(0, 3)}</span>
        {text.slice(3)}
      </h1>
    )
  }

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <canvas ref={canvasRef} aria-hidden="true" className="block opacity-0" />
    </h1>
  )
}
