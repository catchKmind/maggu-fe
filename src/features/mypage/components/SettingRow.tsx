import chevronIcon from '../../../assets/mypage/icon_chevron_left.svg'

interface SettingRowProps {
  label: string
  /** 오른쪽에 회색으로 표시할 값 (예: 연동된 계정 이메일). 값이 있으면 화살표 대신 값을 보여준다 */
  value?: string
  /** 값과 화살표를 함께 보여줄지 (예: 언어 변경 "한국어 >") */
  showChevron?: boolean
  onClick?: () => void
  /** 행 모서리 클래스. Figma에서 계정 정보 행만 18이라 따로 받는다 */
  radiusClassName?: string
}

/** 마이페이지 설정 리스트 행 (Figma: mypage/setting row) */
export function SettingRow({ label, value, showChevron = value === undefined, onClick, radiusClassName = 'rounded-[14px]' }: SettingRowProps) {
  const className = `flex w-full items-center justify-between ${radiusClassName} bg-gray-50 px-4 pt-[14px] pb-[13px] text-left`
  const content = (
    <>
      <span className="typo-body-m text-gray-800">{label}</span>
      <span className="flex items-center gap-1">
        {value !== undefined && (
          <span className="text-14 leading-[19px] tracking-[-0.48px] text-gray-400">{value}</span>
        )}
        {showChevron && <img src={chevronIcon} alt="" className="size-5 rotate-180" />}
      </span>
    </>
  )

  if (!onClick) return <div className={className}>{content}</div>

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  )
}
