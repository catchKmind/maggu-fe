import type { MapSpotDetail } from '../api/mapSpots.types'
import type { PhotoSpot } from '../types'

/** 장소 상세(검색 결과·내 리스트 장소)를 장소 시트(PlaceDetailSheet)가 받는 형태로 바꾼다 */
export function toPhotoSpotFromDetail(place: MapSpotDetail, categoryLabel: string): PhotoSpot {
  return {
    id: place.contentId,
    lng: place.lng,
    lat: place.lat,
    name: place.title,
    photos: place.images,
    category: categoryLabel,
    address: place.addr ?? undefined,
    hours: place.businessHours ?? undefined,
    phone: place.tel ?? undefined,
    tourismContentId: place.contentId,
  }
}
