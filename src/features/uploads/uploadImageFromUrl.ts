import { uploadFile } from './uploadFile'
import type { UploadDomain } from './api/uploads.types'

/** 서버(PresignedUrlService)가 업로드를 허용하는 이미지 형식 */
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/webp']

/** 허용되지 않는 형식(GIPHY 스티커의 gif 등)은 PNG 한 장으로 바꾼다. 움직이는 이미지는 첫 프레임만 남는다 */
async function toPng(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('2d canvas context를 가져오지 못했습니다')
  }
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  return new Promise((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('이미지를 변환하지 못했습니다'))), 'image/png')
  })
}

/**
 * 이미 어딘가에 올라가 있는 이미지(스티커 등)를 내려받아 지정한 도메인으로 다시 업로드한다.
 * 게시글 생성 API는 imageUrls로 `POST/{userId}/{uuid}.{ext}` 형식의 objectKey만 받기 때문에,
 * 스티커 URL을 그대로 보내면 400(UPLOAD-002)이 난다.
 */
export async function uploadImageFromUrl(url: string, domain: UploadDomain): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error('이미지를 내려받지 못했습니다')
  const blob = await res.blob()
  const uploadable = ALLOWED_TYPES.includes(blob.type) ? blob : await toPng(blob)
  return uploadFile(uploadable, domain)
}
