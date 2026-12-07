interface BottomActionButtonProps {
  label: string
  onClick: () => void
  disabled?: boolean
}

/**
 * 편집 모드 하단 고정 버튼 (Figma: btn - 선택한 스티커/리스트 삭제)
 * 데스크톱(500px 이상)에서는 Layout이 앱을 375×812 프레임으로 화면 가운데에 띄우므로,
 * 브라우저 창 바닥이 아니라 프레임 바닥(창 가운데 + 406px)과 프레임 폭(375px)에 맞춘다.
 */
export function BottomActionButton({ label, onClick, disabled }: BottomActionButtonProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-[430px] px-4 pb-[calc(var(--safe-bottom)+34px)] min-[500px]:bottom-[max(0px,calc(50dvh-406px))] min-[500px]:max-w-[375px] min-[500px]:pb-[34px]">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="h-12 w-full rounded-xl bg-gray-700 typo-title-m font-medium text-white disabled:bg-gray-200 disabled:text-gray-400"
      >
        {label}
      </button>
    </div>
  )
}
