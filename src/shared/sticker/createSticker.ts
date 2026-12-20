import { preload, removeBackground, type Config, type ImageSource } from '@imgly/background-removal'
import { createStickerBorder } from './createStickerBorder'
import { resizeImage } from './resizeImage'
import { reloadIfStaleChunk } from '../lib/reloadOnStaleChunk'

export interface CreateStickerOptions {
  borderWidth?: number
  borderColor?: string
}

/** 누끼를 따기 전에 사진을 이 크기(긴 변, px)까지 줄인다 */
const REMOVE_INPUT_MAX_SIDE = 1024
/** 스티커 결과의 크기(긴 변, px). 화면에는 80px 안팎으로 보여서 이 정도면 충분하다 */
const STICKER_MAX_SIDE = 768

/**
 * 누끼 설정은 페이지에서 딱 한 번 정하고 계속 같은 설정만 쓴다.
 * - 누끼 엔진(onnxruntime)은 페이지당 한 번만 초기화할 수 있다. 예전처럼 GPU로 해 보다 실패하면 CPU로 다시 부르면,
 *   두 번째 호출이 "multiple calls to 'initWasm()' detected"로 같이 실패해서 스티커가 아예 안 만들어졌다.
 * - 라이브러리가 같은 설정의 초기화 결과를 기억하므로, 설정을 하나로 고정하면 미리 불러오기(preload)와 실제 처리가 같은 엔진을 쓴다.
 * - WebGPU를 쓸 수 있는 기기는 GPU, 아니면 CPU. GPU를 웹 워커로 돌리는 proxyToWorker는 초기화 실패 원인으로 의심돼서 쓰지 않는다.
 */
let configPromise: Promise<Config> | null = null

function getRemovalConfig(): Promise<Config> {
  configPromise ??= (async (): Promise<Config> => {
    try {
      const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
      if (gpu && (await gpu.requestAdapter())) return { device: 'gpu' }
    } catch {
      // WebGPU 확인 중 오류가 나면 CPU로 간다
    }
    return { device: 'cpu' }
  })()
  return configPromise
}

async function removeImageBackground(input: ImageSource): Promise<Blob> {
  try {
    return await removeBackground(input, await getRemovalConfig())
  } catch (error) {
    // 배포 전에 열어 둔 탭이면 누끼 엔진 파일이 서버에서 사라져 못 불러온다 → 새로고침해서 새 배포를 받는다
    reloadIfStaleChunk(error)
    throw error
  }
}

/**
 * 스티커 만들기 화면에 들어올 때 불러 두면, 사용자가 "길게 눌러 배경 지우기"를 하기 전에
 * 누끼 모델(수십 MB)을 미리 내려받아 첫 스티커가 덜 기다린다. 실패해도 여기서는 무시한다.
 */
export function preloadStickerModel() {
  void getRemovalConfig()
    .then((config) => preload(config))
    .catch(() => {})
}

/**
 * 사진에서 배경을 지우고(누끼) 다이컷 스티커 테두리를 입힌 PNG(Blob)를 만든다.
 * 배경 제거는 전부 브라우저 안에서 처리됨(@imgly/background-removal, 서버 전송 없음).
 * 첫 실행 시 세그멘테이션 모델(수십 MB)을 내려받아 캐시하므로 몇 초 걸릴 수 있음.
 *
 * 속도: 사진을 먼저 줄이고(1024px) → 누끼(WebGPU 지원 기기는 GPU, 아니면 CPU) → 결과를 768px로 줄여서 → 테두리를 그린다.
 */
export async function createSticker(source: ImageSource, options: CreateStickerOptions = {}): Promise<Blob> {
  const input =
    typeof source === 'string' || source instanceof Blob
      ? await resizeImage(source, REMOVE_INPUT_MAX_SIDE, 'image/jpeg')
      : source
  const cutout = await removeImageBackground(input)
  const smallCutout = await resizeImage(cutout, STICKER_MAX_SIDE, 'image/png')
  return createStickerBorder(smallCutout, options)
}
