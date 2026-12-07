import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Camera } from '@capacitor/camera'
import { MyPageHeader, HeaderTextButton } from '../features/mypage/components/MyPageHeader'
import { ProfileAvatar } from '../features/mypage/components/ProfileAvatar'
import { ProfilePhotoCropScreen } from '../features/mypage/components/ProfilePhotoCropScreen'
import { useMyAccount } from '../features/mypage/hooks/useMyAccount'
import { useUpdateProfile } from '../features/mypage/hooks/useUpdateProfile'
import { ApiError } from '../shared/lib/api'
import { validateNickname, type NicknameError } from '../features/mypage/validateNickname'
import cameraIcon from '../assets/mypage/icon_camera.svg'
import xMarkIcon from '../assets/mypage/icon_x_mark_mini.svg'

const ERROR_KEYS: Record<NicknameError, string> = {
  tooShort: 'myPage.nicknameTooShort',
  tooLong: 'myPage.nicknameTooLong',
  invalidCharacter: 'myPage.nicknameInvalidCharacter',
  duplicated: 'myPage.nicknameDuplicated',
  forbidden: 'myPage.nicknameForbidden',
}

export default function MyProfileEditPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: account } = useMyAccount()
  const updateProfile = useUpdateProfile()

  // 입력 전에는 계정 닉네임을 그대로 보여준다.
  const [editedNickname, setEditedNickname] = useState<string | null>(null)
  const nickname = editedNickname ?? account?.nickname ?? ''
  // 새로 고른 사진: Blob / 기본 이미지로 되돌림: null / 아직 안 바꿈: undefined
  const [photo, setPhoto] = useState<Blob | null | undefined>(undefined)
  // 새로 고른 사진의 미리보기 주소
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null)
  const displayPhotoUrl = photo === undefined ? (account?.profileImageUrl ?? null) : photo === null ? null : photoPreviewUrl
  useEffect(() => () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl)
  }, [photoPreviewUrl])
  // 사진 보관함에서 고른 원본. 있으면 원형 자르기 화면을 띄운다.
  const [pickedSource, setPickedSource] = useState<string | null>(null)
  const [error, setError] = useState<NicknameError | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  const handlePickPhoto = async () => {
    try {
      const { results } = await Camera.chooseFromGallery({ quality: 90 })
      const source = results[0]?.webPath ?? results[0]?.uri
      if (source) setPickedSource(source)
    } catch {
      // 사용자가 선택을 취소한 경우
    }
  }

  const handleSave = () => {
    if (!account || updateProfile.isPending) return
    const nextError = validateNickname(nickname)
    setError(nextError)
    setSaveFailed(false)
    if (nextError) return
    updateProfile.mutate(
      { nickname, photo, currentImageKey: account.profileImageKey },
      {
        onSuccess: () => navigate(-1),
        onError: (e) => {
          // 다른 사용자가 쓰는 닉네임이면 409(USER-001)
          if (e instanceof ApiError && e.status === 409) setError('duplicated')
          else setSaveFailed(true)
        },
      },
    )
  }

  if (pickedSource) {
    return (
      <ProfilePhotoCropScreen
        source={pickedSource}
        onCancel={() => setPickedSource(null)}
        onConfirm={(cropped) => {
          // 업로드는 저장을 누를 때 한다
          setPhoto(cropped)
          setPhotoPreviewUrl(URL.createObjectURL(cropped))
          setPickedSource(null)
        }}
      />
    )
  }

  return (
    <div className="flex flex-1 flex-col pt-[var(--safe-top,0px)]">
      <MyPageHeader title={t('myPage.editProfile')} action={
          <HeaderTextButton onClick={handleSave} disabled={!account || updateProfile.isPending}>
            {t('myPage.save')}
          </HeaderTextButton>
        } />

      <section className="flex flex-col items-center gap-3 pt-8 pb-[34px]">
        <div className="relative size-[88px]">
          <ProfileAvatar size={88} src={displayPhotoUrl} />
          <button
            type="button"
            onClick={handlePickPhoto}
            aria-label={t('myPage.changePhoto')}
            className="absolute top-[58px] left-[58px] flex size-8 items-center justify-center rounded-full border-2 border-white bg-gray-50"
          >
            <img src={cameraIcon} alt="" className="size-4 shrink-0" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPhoto(null)}
          className="typo-body-m text-gray-400 underline underline-offset-4"
        >
          {t('myPage.resetPhoto')}
        </button>
      </section>

      <section className="flex flex-col gap-3 py-[18px]">
        <label htmlFor="nickname" className="px-4 typo-body-m text-gray-500">
          {t('myPage.nickname')}
        </label>
        <div className="px-4">
          <div className="flex items-center gap-2 h-10 rounded-lg bg-gray-100 px-[10px]">
            <input
              id="nickname"
              value={nickname}
              onChange={(e) => {
                setEditedNickname(e.target.value)
                setError(null)
              }}
              className="min-w-0 flex-1 bg-transparent typo-body-m text-gray-700 caret-purple-400 outline-none"
            />
            {nickname && (
              <button type="button" onClick={() => setEditedNickname('')} aria-label={t('myPage.clearNickname')}>
                <img src={xMarkIcon} alt="" className="size-4" />
              </button>
            )}
          </div>
          {error && (
            <p className="mt-[6px] pl-[2px] typo-body-s text-error">{t(ERROR_KEYS[error])}</p>
          )}
          {saveFailed && <p className="mt-[6px] pl-[2px] typo-body-s text-error">{t('myPage.profileSaveFailed')}</p>}
        </div>
      </section>
    </div>
  )
}
