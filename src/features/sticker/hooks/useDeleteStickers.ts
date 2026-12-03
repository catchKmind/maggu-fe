import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteMyStickers } from '../api/stickers'

export function useDeleteStickers() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteMyStickers,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['myStickers'] })
    },
  })
}
