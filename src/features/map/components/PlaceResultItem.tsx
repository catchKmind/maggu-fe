import { useTranslation } from 'react-i18next'
import { parseOpeningStatus } from '../businessHours'
import type { MapSpotDetail } from '../api/mapSpots.types'

interface PlaceResultItemProps {
  place: MapSpotDetail
  /** 값이 있으면 항목 전체가 눌리는 버튼이 된다 */
  onClick?: () => void
}

export function PlaceResultItem({ place, onClick }: PlaceResultItemProps) {
  const { t } = useTranslation('map')
  const status = parseOpeningStatus(place.businessHours)

  const className = 'flex w-full flex-col gap-2 px-5 py-4 text-left'
  const content = (
    <>
      {/* 이름이 길면 이름만 줄바꿈되고, 분류·스크랩 수는 글자 단위로 쪼개지지 않게 한 덩어리로 둔다 */}
      <div className="flex items-baseline gap-2">
        <span className="min-w-0 text-18 font-bold text-gray-900">{place.title}</span>
        <span className="shrink-0 text-14 whitespace-nowrap text-gray-500">{t(`placeDetail.contentType.${place.contentType}`)}</span>
        {place.placeScrapCount !== null && place.placeScrapCount > 0 && (
          <span className="shrink-0 text-14 whitespace-nowrap text-gray-500">🔥 x {place.placeScrapCount}</span>
        )}
      </div>

      {place.addr && <p className="text-14 text-gray-600">{place.addr}</p>}

      {status && (
        <p className="text-14 text-gray-600">
          {status.isOpen
            ? `${t('searchPage.open')} · ${t('searchPage.closesAt', { time: status.time })}`
            : `${t('searchPage.closed')} · ${t('searchPage.opensAt', { time: status.time })}`}
        </p>
      )}

      {place.images.length > 0 && (
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {place.images.map((image) => (
            <img
              key={image}
              src={image}
              alt=""
              className="h-[120px] w-[120px] shrink-0 rounded-xl object-cover"
            />
          ))}
        </div>
      )}
    </>
  )

  return onClick ? (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  )
}
