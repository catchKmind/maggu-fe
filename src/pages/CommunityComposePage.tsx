import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { selectIsGuest, useAppStore } from '../stores/useAppStore'
import { createPost } from '../features/community/api/posts'
import { pickPhotoFromGallery, takePostPhoto } from '../features/community/hooks/usePickPostPhoto'
import { uploadFile } from '../features/uploads/uploadFile'
import { uploadImageFromUrl } from '../features/uploads/uploadImageFromUrl'
import { LocationPickerSheet } from '../features/community/components/LocationPickerSheet'
import { GifPickerSheet } from '../features/community/components/GifPickerSheet'
import { StickerPickerSheet } from '../features/community/components/StickerPickerSheet'
import { ConfirmDialog } from '../features/mypage/components/ConfirmDialog'
import type { PostCategory } from '../features/community/api/posts.types'
import type { PostLocation } from '../features/community/types'
import galleryIcon from '../assets/community/icon_community_gallery.svg'
import cameraIcon from '../assets/community/icon_community_camera.svg'
import gifIcon from '../assets/community/icon_community_gif.svg'
import stickerIcon from '../assets/community/icon_community_compose_sticker.svg'

const CONTENT_MAX_LENGTH = 500
const MAX_PHOTOS = 4

/** 글쓰기에서 고를 수 있는 게시판 (Figma: 게시판 선택 드롭다운) */
const BOARD_OPTIONS: { category: PostCategory; labelKey: string }[] = [
  { category: 'RECOMMEND', labelKey: 'compose.recommend' },
  { category: 'QUESTION', labelKey: 'compose.question' },
]

function ChevronDownIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 8l4.5 4.5L14.5 8" stroke="var(--color-icon-strong)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7" stroke="var(--color-icon-strong)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface ComposedPhoto {
  id: string
  previewUrl: string
  /** 갤러리/카메라로 고른 사진 — 완료를 누를 때 업로드할 원본 파일 (스티커/GIF는 없음) */
  blob?: Blob
  /**
   * 스티커/GIF 이미지 URL — 완료를 누를 때 내려받아 게시글용(POST)으로 다시 업로드한다.
   * 서버가 게시글 이미지로 POST 도메인 objectKey만 받아서, URL을 그대로 보내면 400(UPLOAD-002)이 난다.
   */
  remoteUrl?: string
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="var(--color-icon-strong)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function RemovePhotoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="var(--color-icon-strong)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 14.5s5-4.2 5-8.2a5 5 0 1 0-10 0c0 4 5 8.2 5 8.2Z"
        stroke="var(--color-icon-muted)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="6.3" r="1.8" stroke="var(--color-icon-muted)" strokeWidth="1.3" />
    </svg>
  )
}

export default function CommunityComposePage() {
  const { t } = useTranslation('community')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // 게스트는 글을 쓸 수 없다. 주소로 직접 들어와도 안내만 띄우고 커뮤니티로 돌려보낸다.
  const isGuest = useAppStore(selectIsGuest)
  useEffect(() => {
    if (!isGuest) return
    useAppStore.getState().openGuestNotice()
    navigate('/community', { replace: true })
  }, [isGuest, navigate])
  const [category, setCategory] = useState<PostCategory | null>(null)
  const [isBoardMenuOpen, setIsBoardMenuOpen] = useState(false)
  const [content, setContent] = useState('')
  const [photos, setPhotos] = useState<ComposedPhoto[]>([])
  const [location, setLocation] = useState<PostLocation | null>(null)
  const [isPickingPhoto, setIsPickingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const [isLocationSheetOpen, setIsLocationSheetOpen] = useState(false)
  const [isLocationRequiredOpen, setIsLocationRequiredOpen] = useState(false)
  const [isGifSheetOpen, setIsGifSheetOpen] = useState(false)
  const [isStickerSheetOpen, setIsStickerSheetOpen] = useState(false)

  const canAddPhoto = photos.length < MAX_PHOTOS && !isPickingPhoto

  const addPhoto = (photo: ComposedPhoto, resolvedLocation?: PostLocation | null) => {
    setPhotos((prev) => (prev.length >= MAX_PHOTOS ? prev : [...prev, photo]))
    if (resolvedLocation && !location) setLocation(resolvedLocation)
  }

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const next = prev.filter((p) => p.id !== id)
      if (next.length === 0) setLocation(null)
      return next
    })
  }

  const handlePickFromGallery = async () => {
    if (!canAddPhoto) return
    setIsPickingPhoto(true)
    setPhotoError(false)
    try {
      const result = await pickPhotoFromGallery()
      addPhoto({ id: crypto.randomUUID(), previewUrl: result.previewUrl, blob: result.blob }, result.location)
    } catch (e) {
      // 사진 업로드시 사용자가 선택을 취소한 경우 제외 그 에러 메세지 하단에 표시
      if (!(e instanceof Error && /cancel/i.test(e.message))) setPhotoError(true)
    } finally {
      setIsPickingPhoto(false)
    }
  }

  const handleTakePhoto = async () => {
    if (!canAddPhoto) return
    setIsPickingPhoto(true)
    setPhotoError(false)
    try {
      const result = await takePostPhoto()
      addPhoto({ id: crypto.randomUUID(), previewUrl: result.previewUrl, blob: result.blob }, result.location)
    } catch (e) {
      if (!(e instanceof Error && /cancel/i.test(e.message))) setPhotoError(true)
    } finally {
      setIsPickingPhoto(false)
    }
  }

  const createMutation = useMutation({
    // 사진 실제 업로드는 여기(완료를 눌렀을 때)에서만 일어난다 — 고를 때는 화면에 미리보기만 채워둠
    mutationFn: async () => {
      const imageUrls = await Promise.all(
        photos.map((photo) =>
          photo.remoteUrl ? uploadImageFromUrl(photo.remoteUrl, 'POST') : uploadFile(photo.blob!, 'POST'),
        ),
      )
      return createPost({
        content,
        // canSubmit에서 게시판 선택을 강제하므로 여기서는 항상 값이 있다
        category: category!,
        imageUrls,
        ...(photos.length > 0 && location
          ? {
              placeName: location.placeName,
              tourismContentId: location.tourismContentId,
              latitude: location.lat,
              longitude: location.lng,
              locationSource: location.source,
            }
          : {}),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityFeed'] })
      // 내 활동의 글 목록과 개수도 바뀐다
      queryClient.invalidateQueries({ queryKey: ['myPosts'] })
      queryClient.invalidateQueries({ queryKey: ['myComments'] })
      // 장소 시트의 게시글 목록과 지도 마커에도 새 글이 보이도록
      queryClient.invalidateQueries({ queryKey: ['contentFeed'] })
      queryClient.invalidateQueries({ queryKey: ['mapPosts'] })
      queryClient.invalidateQueries({ queryKey: ['searchMapPosts'] })
      navigate('/community')
    },
  })

  const needsLocation = photos.length > 0 && location === null
  // 사진 위치가 없어도 완료는 누를 수 있게 두고, 누르면 위치를 추가하라는 팝업을 띄운다
  const canSubmit = category !== null && content.trim().length > 0 && !createMutation.isPending

  const handleSubmit = () => {
    if (needsLocation) {
      setIsLocationRequiredOpen(true)
      return
    }
    createMutation.mutate()
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-[#eeeeee] px-5 pt-[calc(var(--safe-top)+12px)] pb-[11px]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('compose.cancel')}
          className="flex size-6 shrink-0 items-center justify-center"
        >
          <CloseIcon />
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="typo-body-l-bold text-purple-500 disabled:text-gray-400"
        >
          {createMutation.isPending ? t('compose.posting') : t('compose.submit')}
        </button>
      </div>

      <div className="relative px-4">
        <button
          type="button"
          onClick={() => setIsBoardMenuOpen((prev) => !prev)}
          aria-expanded={isBoardMenuOpen}
          className="flex w-full items-center justify-between border-b border-gray-200 py-[14px]"
        >
          <span className={`typo-body-m ${category ? 'text-gray-900' : 'text-gray-400'}`}>
            {category
              ? t(BOARD_OPTIONS.find((option) => option.category === category)!.labelKey)
              : t('compose.boardPlaceholder')}
          </span>
          <ChevronDownIcon />
        </button>
        {isBoardMenuOpen && (
          <>
            {/* 메뉴 바깥을 누르면 닫는다 */}
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => setIsBoardMenuOpen(false)}
              className="fixed inset-0 z-10 cursor-default"
            />
            <ul className="absolute inset-x-4 top-full z-20 mt-1 rounded-2xl border border-gray-200 bg-white p-2 shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
              {BOARD_OPTIONS.map((option) => (
                <li key={option.category}>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory(option.category)
                      setIsBoardMenuOpen(false)
                    }}
                    className={`flex h-[50px] w-full items-center justify-between rounded-xl px-[18px] text-left typo-body-m ${
                      category === option.category ? 'bg-gray-50 font-semibold text-gray-900' : 'text-gray-800'
                    }`}
                  >
                    {t(option.labelKey)}
                    {category === option.category && <CheckIcon />}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={CONTENT_MAX_LENGTH}
        placeholder={t('compose.placeholder')}
        autoFocus
        className="flex-1 resize-none px-4 py-[14px] text-14 text-gray-900 outline-none placeholder:text-gray-400"
      />

      {photos.length > 0 && (
        <div className="flex gap-2 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {photos.map((photo) => (
            <div key={photo.id} className="relative h-[110px] w-[110px] shrink-0 overflow-hidden rounded-xl bg-gray-50">
              <img src={photo.previewUrl} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                aria-label={t('compose.removePhoto')}
                className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/90"
              >
                <RemovePhotoIcon />
              </button>
            </div>
          ))}
        </div>
      )}

      {photoError && <p className="px-5 pb-2 text-13 text-error">{t('compose.photoError')}</p>}

      <button
        type="button"
        onClick={() => setIsLocationSheetOpen(true)}
        className="flex h-[52px] items-center gap-1 border-t border-gray-200 px-4 typo-body-m text-gray-800"
      >
        <PinIcon />
        {location ? location.placeName : t('compose.location')}
      </button>

      <div className="flex items-center border-t border-gray-200 pb-[var(--safe-bottom)]">
        <button type="button" onClick={handlePickFromGallery} disabled={!canAddPhoto} aria-label={t('compose.gallery')} className="px-4 pt-[10px] pb-[11px] disabled:opacity-40">
          <img src={galleryIcon} alt="" className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => setIsStickerSheetOpen(true)} disabled={photos.length >= MAX_PHOTOS} aria-label={t('compose.sticker')} className="px-4 pt-[10px] pb-[11px] disabled:opacity-40">
          <img src={stickerIcon} alt="" className="h-6 w-6" />
        </button>
        <button type="button" onClick={handleTakePhoto} disabled={!canAddPhoto} aria-label={t('compose.camera')} className="px-4 pt-[10px] pb-[11px] disabled:opacity-40">
          <img src={cameraIcon} alt="" className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => setIsGifSheetOpen(true)} disabled={photos.length >= MAX_PHOTOS} aria-label={t('compose.gif')} className="px-4 pt-[10px] pb-[11px] disabled:opacity-40">
          <img src={gifIcon} alt="" className="h-6 w-6" />
        </button>
      </div>

      {createMutation.isError && <p className="px-5 pb-3 text-13 text-error">{t('compose.error')}</p>}

      <ConfirmDialog
        isOpen={isLocationRequiredOpen}
        title={t('compose.locationRequiredTitle')}
        description={t('compose.locationRequiredDescription')}
        cancelLabel={t('compose.cancel')}
        confirmLabel={t('compose.locationRequiredConfirm')}
        onCancel={() => setIsLocationRequiredOpen(false)}
        onConfirm={() => {
          setIsLocationRequiredOpen(false)
          setIsLocationSheetOpen(true)
        }}
      />
      <LocationPickerSheet
        isOpen={isLocationSheetOpen}
        onSelect={(loc) => {
          setLocation(loc)
          setIsLocationSheetOpen(false)
        }}
        onClose={() => setIsLocationSheetOpen(false)}
      />
      <GifPickerSheet
        isOpen={isGifSheetOpen}
        onSelect={(gif) =>
          addPhoto({ id: crypto.randomUUID(), previewUrl: gif.images.original.url, remoteUrl: gif.images.original.url })
        }
        onClose={() => setIsGifSheetOpen(false)}
      />
      <StickerPickerSheet
        isOpen={isStickerSheetOpen}
        onSelect={(sticker) =>
          addPhoto({ id: crypto.randomUUID(), previewUrl: sticker.imageUrl, remoteUrl: sticker.imageUrl })
        }
        onClose={() => setIsStickerSheetOpen(false)}
      />
    </div>
  )
}
