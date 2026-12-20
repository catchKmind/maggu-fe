import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Camera } from '@capacitor/camera'
import { usePlaceFolders } from '../hooks/usePlaceFolders'
import { useCreatePlaceFolder } from '../hooks/useCreatePlaceFolder'
import { useCreatePlaceScrap } from '../hooks/useCreatePlaceScrap'
import { useMyStickers } from '../../sticker/hooks/useMyStickers'
import { useCreateSticker } from '../../sticker/hooks/useCreateSticker'
import { StickerCreateScreen } from '../../../shared/sticker/StickerCreateScreen'
import { DEFAULT_FOLDER_ICON, FOLDER_ICON_OPTIONS } from '../folderIcons'
import { PlaceMapBackdrop } from './PlaceMapBackdrop'
import { getApiErrorCode } from '../../../shared/lib/api'
import { ConfirmDialog } from '../../mypage/components/ConfirmDialog'

type ScrapStep = 'folder' | 'newFolder' | 'sticker' | 'confirm'

/**
 * 스크랩 실패 사유별 안내 문구와, 팝업을 닫은 뒤 돌아갈 단계 (서버 에러 코드 기준).
 * 이미 저장한 리스트·없는 리스트면 리스트 고르기로, 쓸 수 없는 스티커면 스티커 고르기로 돌려보낸다.
 */
function scrapErrorInfo(error: unknown): { messageKey: string; backTo: ScrapStep | null } {
  switch (getApiErrorCode(error)) {
    case 'PLACE-004':
      return { messageKey: 'placeScrap.errorDuplicate', backTo: 'folder' }
    case 'STICKER-001':
    case 'STICKER-002':
      return { messageKey: 'placeScrap.errorSticker', backTo: 'sticker' }
    case 'PLACE-002':
    case 'PLACE-003':
      return { messageKey: 'placeScrap.errorFolder', backTo: 'folder' }
    default:
      return { messageKey: 'placeScrap.error', backTo: null }
  }
}

const ICON_OPTIONS = FOLDER_ICON_OPTIONS

function BackIcon({ color = 'var(--color-icon-strong)' }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M11.5 4.5 6 10l5.5 5.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CloseIcon({ color = 'var(--color-icon-default)' }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 3v12M3 9h12" stroke="var(--color-icon-muted)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2.5 7.2 5.5 10.2 11.5 3.8" stroke="var(--color-icon-inverse)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface PlaceScrapSheetProps {
  tourismContentId: string
  placeName: string
  placeCategory?: string
  placeImageUrl?: string
  /** 장소 좌표. 있으면 스티커 고르기·확인 화면 배경에 그 장소 지도를 깐다 (없으면 검은 배경) */
  placeLng?: number
  placeLat?: number
  onClose: () => void
  onScrapped?: () => void
}

export function PlaceScrapSheet({
  tourismContentId,
  placeName,
  placeCategory,
  placeImageUrl,
  placeLng,
  placeLat,
  onClose,
  onScrapped,
}: PlaceScrapSheetProps) {
  const { t } = useTranslation('map')
  const { data: folders } = usePlaceFolders()
  const { data: stickers } = useMyStickers()
  const createFolder = useCreatePlaceFolder()
  const createScrap = useCreatePlaceScrap()
  const createSticker = useCreateSticker()

  const [step, setStep] = useState<ScrapStep>('folder')
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null)
  const [selectedStickerId, setSelectedStickerId] = useState<number | null>(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [newFolderIcon, setNewFolderIcon] = useState(DEFAULT_FOLDER_ICON)
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false)
  const [pendingStickerSource, setPendingStickerSource] = useState<string | null>(null)

  const selectedSticker = stickers?.find((sticker) => sticker.stickerId === selectedStickerId) ?? null

  const handleCreateFolder = () => {
    const name = newFolderName.trim()
    if (!name) return

    createFolder.mutate(
      { name, icon: newFolderIcon },
      {
        onSuccess: (folder) => {
          setSelectedFolderId(folder.placeFolderId)
          setNewFolderName('')
          setNewFolderIcon(DEFAULT_FOLDER_ICON)
          setStep('folder')
        },
      },
    )
  }

  const handlePickStickerPhoto = async () => {
    try {
      const { results } = await Camera.chooseFromGallery({ quality: 90 })
      const photo = results[0]
      const source = photo?.webPath ?? photo?.uri
      if (source) setPendingStickerSource(source)
    } catch {
      // 취소 - 별도 처리 없음
    }
  }

  const handleSubmit = () => {
    if (selectedFolderId === null || selectedStickerId === null) return

    createScrap.mutate(
      { tourismContentId, placeFolderId: selectedFolderId, stickerId: selectedStickerId },
      {
        onSuccess: () => {
          onScrapped?.()
          onClose()
        },
      },
    )
  }

  // 스티커 고르기 → 확인으로 넘어가도 지도를 새로 그리지 않도록 두 화면 모두 같은 자리(첫 번째 자식)에 둔다
  const mapBackdrop =
    placeLng !== undefined && placeLat !== undefined ? <PlaceMapBackdrop lng={placeLng} lat={placeLat} /> : null

  const scrapError = createScrap.isError ? scrapErrorInfo(createScrap.error) : null
  const closeScrapError = () => {
    if (scrapError?.backTo) setStep(scrapError.backTo)
    createScrap.reset()
  }

  if (step === 'folder') {
    return (
      <div className="fixed inset-0 z-[70] flex items-end justify-center">
        <button type="button" aria-label={t('placeDetail.close')} onClick={onClose} className="absolute inset-0 bg-black/40" />

        <div className="relative flex max-h-[85vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[24px] bg-white">
          <div className="flex justify-center pt-3 pb-3">
            <div className="h-1 w-10 rounded-full bg-gray-200" />
          </div>

          <div className="flex items-center justify-between px-5 pb-4">
            <div>
              <h2 className="text-20 font-bold text-gray-900">{placeName}</h2>
              {placeCategory && <p className="text-14 text-gray-400">{placeCategory}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('placeDetail.close')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto border-t border-gray-100 px-5">
            <button
              type="button"
              onClick={() => setStep('newFolder')}
              className="flex w-full items-center gap-3 border-b border-gray-50 py-3.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50">
                <PlusIcon />
              </span>
              <span className="text-16 text-gray-700">{t('placeScrap.newFolder')}</span>
            </button>

            {folders?.map((folder) => (
              <button
                key={folder.placeFolderId}
                type="button"
                onClick={() => setSelectedFolderId(folder.placeFolderId)}
                className="flex w-full items-center justify-between border-b border-gray-50 py-3.5"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 text-18">
                    {folder.icon}
                  </span>
                  <span className="text-16 text-gray-900">{folder.name}</span>
                </span>
                {selectedFolderId === folder.placeFolderId && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-500">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="px-5 py-4">
            <button
              type="button"
              disabled={selectedFolderId === null}
              onClick={() => setStep('sticker')}
              className="h-12 w-full rounded-3xl bg-purple-500 text-16 leading-6 font-medium text-purple-50 disabled:opacity-40"
            >
              {t('placeScrap.next')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'newFolder') {
    return (
      <div className="fixed inset-0 z-[70] flex items-end justify-center">
        <button type="button" aria-label={t('placeDetail.close')} onClick={onClose} className="absolute inset-0 bg-black/40" />

        <div className="relative flex max-h-[85vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[24px] bg-white">
          <div className="flex justify-center pt-3 pb-3">
            <div className="h-1 w-10 rounded-full bg-gray-200" />
          </div>

          <div className="flex items-center justify-between border-b border-gray-100 px-5 pb-4">
            <span className="text-16 font-semibold text-gray-900">{t('placeScrap.newFolderTitle')}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('placeDetail.close')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <button
              type="button"
              onClick={() => setIsIconPickerOpen(true)}
              className="relative mx-auto flex size-[76px] items-center justify-center rounded-[22px] bg-gray-100 text-40"
            >
              {newFolderIcon}
              <span className="absolute top-[54px] left-[54px] flex size-8 items-center justify-center rounded-2xl border-2 border-gray-100 bg-white text-14">
                ✎
              </span>
            </button>

            {isIconPickerOpen && (
              <div className="mt-4">
                <p className="mb-2 text-13 font-semibold text-gray-500">{t('placeScrap.iconPickerTitle')}</p>
                <div className="grid grid-cols-6 gap-2">
                  {ICON_OPTIONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => {
                        setNewFolderIcon(icon)
                        setIsIconPickerOpen(false)
                      }}
                      className={`flex aspect-square items-center justify-center rounded-xl text-20 ${
                        newFolderIcon === icon ? 'bg-purple-50 ring-2 ring-purple-500' : 'bg-gray-50'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-6 mb-3 typo-body-s text-gray-700">{t('placeScrap.folderNameLabel')}</p>
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={t('placeScrap.folderNamePlaceholder')}
              maxLength={50}
              autoFocus
              className="h-12 w-full rounded-lg bg-gray-100 px-2 typo-body-m text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>

          <div className="px-5 py-4">
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim() || createFolder.isPending}
              className="h-12 w-full rounded-3xl bg-purple-500 text-16 leading-6 font-medium text-purple-50 disabled:opacity-40"
            >
              {t('placeScrap.save')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'sticker') {
    return (
      <div className="fixed inset-0 z-[70] flex flex-col bg-black">
        {mapBackdrop}
        <div className="relative flex items-center gap-3 px-4 pt-[calc(var(--safe-top)+12px)] pb-3">
          <button
            type="button"
            onClick={() => setStep('folder')}
            aria-label={t('stickerCreate.back')}
            className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-gray-100"
          >
            <BackIcon />
          </button>
          <span className="mx-auto rounded-lg bg-gray-50/80 p-3 text-center typo-body-s text-gray-800">
            {t('placeScrap.stickerPrompt')}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('placeDetail.close')}
            className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-gray-100"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="relative flex flex-1 flex-col items-center justify-center gap-2">
          {placeImageUrl && (
            <img src={placeImageUrl} alt="" className="h-16 w-16 rounded-full border-2 border-white object-cover" />
          )}
          <span className="rounded-lg bg-white/90 px-2 py-1 text-14 font-medium text-gray-900">{placeName}</span>
        </div>

        <div className="relative flex flex-col rounded-t-[24px] bg-white">
          <div className="flex justify-center pt-3 pb-3">
            <div className="h-1 w-10 rounded-full bg-gray-200" />
          </div>

          <div className="grid grid-cols-4 gap-3 px-5 py-4">
            <button
              type="button"
              onClick={handlePickStickerPhoto}
              aria-label={t('bottomSheet.addSticker')}
              className="flex aspect-square items-center justify-center rounded-2xl bg-gray-50"
            >
              <PlusIcon />
            </button>
            {stickers?.map((sticker) => (
              <button
                key={sticker.stickerId}
                type="button"
                onClick={() => {
                  setSelectedStickerId(sticker.stickerId)
                  setStep('confirm')
                }}
                className="aspect-square overflow-hidden rounded-2xl bg-gray-50"
              >
                <img src={sticker.imageUrl} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>

          <div className="flex border-t border-gray-100 pb-[calc(var(--safe-bottom)+8px)]">
            <span className="flex-1 border-b-2 border-gray-900 py-3 text-center text-14 font-semibold text-gray-900">
              {t('bottomSheet.mySticker')}
            </span>
            <span className="flex-1 py-3 text-center text-14 text-gray-400">{t('bottomSheet.giphy')}</span>
          </div>
        </div>

        {pendingStickerSource && (
          <StickerCreateScreen
            source={pendingStickerSource}
            onCancel={() => setPendingStickerSource(null)}
            onConfirm={(sticker) => {
              createSticker.mutate(sticker, {
                onSuccess: (created) => {
                  setSelectedStickerId(created.stickerId)
                  setStep('confirm')
                },
              })
              setPendingStickerSource(null)
            }}
          />
        )}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black">
      {mapBackdrop}
      <div className="relative flex items-center gap-3 px-4 pt-[calc(var(--safe-top)+12px)] pb-3">
        <button
          type="button"
          onClick={() => setStep('sticker')}
          aria-label={t('stickerCreate.back')}
          className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-gray-100"
        >
          <BackIcon />
        </button>
        <span className="mx-auto rounded-lg bg-gray-50/80 p-3 text-center typo-body-s text-gray-800">
          {t('placeScrap.confirmPrompt')}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('placeDetail.close')}
          className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-gray-100"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-2">
        <div className="relative">
          {placeImageUrl && (
            <img src={placeImageUrl} alt="" className="h-20 w-20 rounded-full border-2 border-white object-cover" />
          )}
          {selectedSticker && (
            <img
              src={selectedSticker.imageUrl}
              alt=""
              className="absolute -right-2 -bottom-2 h-10 w-10 object-contain"
            />
          )}
        </div>
        <span className="rounded-lg bg-white/90 px-2 py-1 text-14 font-medium text-gray-900">{placeName}</span>
      </div>

      <div className="relative px-4 pb-[calc(var(--safe-bottom)+16px)]">
        <div className="flex h-[76px] items-center gap-2 rounded-xl bg-gray-50 px-4 py-2">
          {placeImageUrl && <img src={placeImageUrl} alt="" className="size-[60px] shrink-0 rounded-full object-cover" />}
          <div className="min-w-0 flex-1">
            <p className="truncate typo-body-m text-gray-800">{placeName}</p>
            {placeCategory && <p className="truncate typo-body-m text-gray-800">{placeCategory}</p>}
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={createScrap.isPending}
            className="shrink-0 rounded-xl bg-gray-900 px-3 py-2 typo-body-m text-gray-50 disabled:opacity-50"
          >
            {t('placeScrap.save')}
          </button>
        </div>
      </div>

      {/* 저장 실패는 공통 확인 팝업으로 알린다. 이 화면(z-[70]) 위에 떠야 해서 z-index를 올린다 */}
      <ConfirmDialog
        isOpen={scrapError !== null}
        title={t(scrapError?.messageKey ?? 'placeScrap.error')}
        confirmLabel={t('placeScrap.errorConfirm')}
        onCancel={closeScrapError}
        onConfirm={closeScrapError}
        zIndexClassName="z-[80]"
      />
    </div>
  )
}
