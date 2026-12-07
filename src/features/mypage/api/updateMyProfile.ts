import { api, type ApiResponse } from '../../../shared/lib/api'
import type { MyAccountResponse, ProfileUpdateRequest } from './myAccount.types'

const MY_PROFILE_PATH = '/api/v1/users/me/profile'

/** 프로필 수정(닉네임 + 프로필 사진을 한 번에 저장). 하나라도 검증에 실패하면 둘 다 바뀌지 않는다 */
export function updateMyProfile(body: ProfileUpdateRequest) {
  return api.put<ApiResponse<MyAccountResponse>>(MY_PROFILE_PATH, body).then((res) => res.data)
}
