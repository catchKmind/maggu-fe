interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  description?: string
  /** 없으면 확인 버튼 하나만 있는 안내 팝업이 된다 */
  cancelLabel?: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  isPending?: boolean
  /** 다른 전체 화면(예: 장소 스크랩 z-[70]) 위에 띄워야 할 때 더 높은 z-index를 넘긴다 */
  zIndexClassName?: string
}

/** 확인 팝업 (Figma: mypage/confirm dialog) - 로그아웃 / 회원 탈퇴 / 삭제 확인 / 실패 안내 */
export function ConfirmDialog({
  isOpen,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  isPending,
  zIndexClassName = 'z-50',
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <div className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center bg-black/45 px-8`} onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        className="flex w-full max-w-[311px] flex-col gap-7 rounded-[14px] bg-white px-5 pt-7 pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="typo-body-l font-medium text-gray-700">{title}</p>
          {description && (
            <p className="typo-body-m whitespace-pre-line text-gray-500">{description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {cancelLabel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-[10px] bg-gray-100 pt-[14px] pb-[13px] typo-body-m text-gray-700"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 rounded-[10px] bg-gray-700 pt-[14px] pb-[13px] typo-body-m text-white disabled:opacity-60"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
