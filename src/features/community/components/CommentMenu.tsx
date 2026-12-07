import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSlideSheet } from '../../../shared/hooks/useSlideSheet'
import { reportContent } from '../api/reports'
import type { ReportReason } from '../api/reports.types'
import { useDeleteComment } from '../hooks/useDeleteComment'
import { ConfirmDialog } from '../../mypage/components/ConfirmDialog'
import { REPORT_REASONS, ROW_CLASS } from './menuSheetParts'
import { TrashIcon, WarningIcon } from './MenuSheetIcons'

function MoreIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="4" cy="9" r="1.2" fill="var(--color-icon-muted)" />
      <circle cx="9" cy="9" r="1.2" fill="var(--color-icon-muted)" />
      <circle cx="14" cy="9" r="1.2" fill="var(--color-icon-muted)" />
    </svg>
  )
}

type MenuStep = 'menu' | 'report'

interface CommentMenuProps {
  postId: number
  commentId: number
  /** 내가 쓴 댓글이면 신고 대신 삭제를 보여준다 */
  isMine: boolean
  /** 내 게시글에 달린 남의 댓글이면 숨기기를 함께 보여준다 */
  canHide: boolean
  onHide?: () => void
}

/**
 * 댓글 더보기(…) 바텀시트 (Figma: 댓글 더보기).
 * - 내 댓글: 삭제
 * - 내 게시글에 달린 남의 댓글: 숨기기 + 신고
 * - 그 외 남의 댓글: 신고
 */
export function CommentMenu({ postId, commentId, isMine, canHide, onHide }: CommentMenuProps) {
  const { t } = useTranslation('community')
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<MenuStep>('menu')
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const { shouldRender, isVisible } = useSlideSheet(isOpen)
  const deleteComment = useDeleteComment(postId)

  const close = () => {
    setIsOpen(false)
    setStep('menu')
  }

  const handleReport = (reason: ReportReason) => {
    reportContent({ commentId, reason })
    close()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t('postMenu')}
        className="flex h-6 w-6 items-center justify-center"
      >
        <MoreIcon />
      </button>

      {shouldRender && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label={t('postMenu')}
            onClick={close}
            className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            className={`absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[430px] flex-col rounded-t-[24px] bg-white pb-[calc(var(--safe-bottom)+16px)] transition-transform duration-300 ease-out ${
              isVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            <div className="flex justify-center pt-3 pb-3">
              <div className="h-1 w-10 rounded-full bg-gray-200" />
            </div>

            <div className="flex flex-col gap-2 px-4 pt-2">
              {step === 'report' ? (
                REPORT_REASONS.map((reason) => (
                  <button
                    key={reason.key}
                    type="button"
                    onClick={() => handleReport(reason.key)}
                    className={`${ROW_CLASS} text-gray-900`}
                  >
                    {t(reason.labelKey)}
                  </button>
                ))
              ) : isMine ? (
                <button
                  type="button"
                  onClick={() => {
                    close()
                    setIsDeleteConfirmOpen(true)
                  }}
                  className={`${ROW_CLASS} text-error`}
                >
                  {t('postDelete.label')}
                  <TrashIcon />
                </button>
              ) : (
                <>
                  {canHide && (
                    <button
                      type="button"
                      onClick={() => {
                        onHide?.()
                        close()
                      }}
                      className={`${ROW_CLASS} text-gray-900`}
                    >
                      {t('postDetail.hideComment')}
                      <TrashIcon />
                    </button>
                  )}
                  <button type="button" onClick={() => setStep('report')} className={`${ROW_CLASS} text-error`}>
                    {t('report.label')}
                    <WarningIcon />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title={t('commentDelete.title')}
        description={t('commentDelete.description')}
        cancelLabel={t('postDelete.cancel')}
        confirmLabel={t('postDelete.confirm')}
        onCancel={() => setIsDeleteConfirmOpen(false)}
        onConfirm={() => deleteComment.mutate(commentId, { onSuccess: () => setIsDeleteConfirmOpen(false) })}
        isPending={deleteComment.isPending}
      />
    </>
  )
}
