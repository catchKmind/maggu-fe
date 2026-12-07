const MAX_VISIBLE = 4

interface PhotoGridProps {
  photos: string[]
  className?: string
  /** 바깥 모서리 둥글기 (기본 rounded-2xl) */
  radiusClassName?: string
  /** 사진 사이 간격 (기본 gap-1) */
  gapClassName?: string
  /** 사진을 눌렀을 때 (예: 크게 보기). 없으면 누를 수 없다 */
  onPhotoClick?: (index: number) => void
}

/**
 * 사진 개수(1~4장)에 따라 레이아웃이 달라지는 그리드.
 * 1장: 전체 채움 / 2장: 좌우 반반 / 3장: 좌측 1장 + 우측 2단 / 4장: 2x2.
 * 5장 이상이면 마지막 칸에 "+N" 오버레이를 보여줌.
 */
export function PhotoGrid({
  photos,
  className = '',
  radiusClassName = 'rounded-xl',
  gapClassName = 'gap-1',
  onPhotoClick,
}: PhotoGridProps) {
  const visible = photos.slice(0, MAX_VISIBLE)
  const remaining = photos.length - MAX_VISIBLE

  const layoutClassName = visible.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
  const rowsClassName = visible.length >= 3 ? 'grid-rows-2' : ''

  return (
    <div className={`grid ${gapClassName} overflow-hidden ${radiusClassName} ${layoutClassName} ${rowsClassName} ${className}`}>
      {visible.map((photo, index) => {
        const isLast = index === visible.length - 1
        const spansFullHeight = visible.length === 3 && index === 0

        const content = (
          <>
            <img src={photo} alt="" className="h-full w-full object-cover" />
            {isLast && remaining > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-16 font-semibold text-white">
                +{remaining}
              </div>
            )}
          </>
        )
        const cellClassName = `relative ${spansFullHeight ? 'row-span-2' : ''}`

        return onPhotoClick ? (
          <button key={photo} type="button" onClick={() => onPhotoClick(index)} className={`${cellClassName} block`}>
            {content}
          </button>
        ) : (
          <div key={photo} className={cellClassName}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
