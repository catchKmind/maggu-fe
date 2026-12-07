import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMyProfile } from '../api/updateMyProfile'
import { uploadFile } from '../../uploads/uploadFile'

interface UpdateProfileInput {
  nickname: string
  /** 새로 고른 사진: Blob / 기본 이미지로 되돌림: null / 그대로: undefined */
  photo: Blob | null | undefined
  /** 지금 저장된 이미지 키 (사진을 안 바꿨을 때 그대로 보낸다) */
  currentImageKey: string | null
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ nickname, photo, currentImageKey }: UpdateProfileInput) => {
      const imageKey =
        photo === undefined ? currentImageKey : photo === null ? null : await uploadFile(photo, 'PROFILE')
      return updateMyProfile({ nickname: nickname.trim(), imageKey })
    },
    onSuccess: (account) => {
      queryClient.setQueryData(['myAccount'], account)
      // 닉네임이 바뀌면 글·댓글 작성자 표시도 바뀐다
      queryClient.invalidateQueries({ queryKey: ['communityFeed'] })
      queryClient.invalidateQueries({ queryKey: ['postDetail'] })
      queryClient.invalidateQueries({ queryKey: ['comments'] })
    },
  })
}
