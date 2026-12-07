import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteComment } from '../api/comments'

/** 내 댓글 삭제. 성공하면 댓글 목록과 댓글 수가 보이는 곳을 다시 불러온다. */
export function useDeleteComment(postId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commentId: number) => deleteComment(postId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] })
      queryClient.invalidateQueries({ queryKey: ['postDetail', postId] })
      queryClient.invalidateQueries({ queryKey: ['communityFeed'] })
      queryClient.invalidateQueries({ queryKey: ['myComments'] })
    },
  })
}
