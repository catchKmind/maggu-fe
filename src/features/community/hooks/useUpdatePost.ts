import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePost } from '../api/posts'
import type { PostCreateRequest } from '../api/posts.types'

/** 게시글 수정. 수정 화면(UI)은 아직 없고 API만 연결해 둔다 */
export function useUpdatePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ postId, body }: { postId: number; body: PostCreateRequest }) => updatePost(postId, body),
    onSuccess: (_data, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['postDetail', postId] })
      queryClient.invalidateQueries({ queryKey: ['communityFeed'] })
      queryClient.invalidateQueries({ queryKey: ['myPosts'] })
      queryClient.invalidateQueries({ queryKey: ['myScraps'] })
    },
  })
}
